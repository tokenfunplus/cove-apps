import * as T from './three.js';
import { Batch } from './village.js';
import { cel } from './cel.js';
import { canopyView } from './canopy-view.js';
import { randomStream, smooth } from './valley.js';
import { isle, rim, turf, rockBase, ashTree, arch } from './isle.js';

const { sin, cos, PI, hypot, atan2, floor, max, min, abs } = Math;
const tau = PI * 2;
const gem = new T.OctahedronGeometry(1);
const pebble = new T.IcosahedronGeometry(1);
const shard = new T.CylinderGeometry(0.98, 0.41, 1, 6);
const disc = new T.CylinderGeometry(1, 1, 1, 9);
const gold = 0xffc457,
  bronze = 0xce7327,
  pale = 0xffec97;
const blue = 0x24455b,
  dark = 0x182e41,
  mint = 0x6dfff2;
const rocks = [0x506575, 0x3a5267, 0x425664, 0x5d7380, 0x849397];
const moss = [0x558449, 0x749442, 0x9fbd4b, 0xacce53];
const pick = (list, random) => list[floor(list.length * random())];
const ground = (x, z) => turf(x, z, hypot(x, z) / rim(atan2(z, x)));

function paint(mode) {
  return cel(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), mode);
}

function geometry(pos, color, index) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

// One continuous skin around the rim. The rock tapers into a fluted
// keel. Both ends use the same radial equations as the collision surface.
function bluff(group, b, rng) {
  const pos = [],
    color = [],
    index = [];
  const steps = 196,
    rings = 62;
  const tint = new T.Color(),
    leaf = new T.Color(0xbbcf55);
  for (let j = 0; j <= rings + 20; j++) {
    const grass = j <= rings;
    const r = grass ? j / rings : (rings + 20 - j) / 19;
    for (let i = 0; i < steps; i++) {
      const a = (tau * i) / steps,
        d = rim(a) * r;
      const x = d * cos(a),
        z = d * sin(a);
      const y = grass ? turf(x, z, r) : rockBase(a, r);
      pos.push(x, y, z);
      if (grass) {
        const light = 0.54 + 0.18 * sin(x * 0.4 + z * 0.1) + 0.16 * cos(z * 0.3 + x * 0.07) + rng() * 0.12;
        tint.setHex(0x3e944c).lerp(leaf, light);
        tint.multiplyScalar(0.63 + 0.37 * smooth(2, 15, hypot(x - ashTree.x, z - ashTree.z)));
      } else {
        tint.setHex(pick(rocks, rng)).multiplyScalar(0.47 + r * 0.32);
      }
      color.push(tint.r, tint.g, tint.b);
      if (j) {
        const k = j * steps + i,
          n = i === steps - 1 ? k + 1 - steps : k + 1;
        index.push(k - steps, n - steps, k, n - steps, n, k);
      }
    }
  }
  const skin = new T.Mesh(geometry(pos, color, index), paint('field'));
  const fragments = randomStream(133);
  for (let i = 0; i < 194; i++) {
    const a = i * 2.4,
      v = 0.012 + 0.68 * fragments(),
      r = rim(a) * v;
    const h = rockBase(a, v);
    const w = 0.69 + fragments() * 1.9;
    b.add(
      shard,
      r * cos(a),
      h + 1.03,
      r * sin(a),
      w,
      5 + fragments() * 11,
      w * 0.93,
      pick(rocks, fragments),
      0,
      -cos(a) * 0.35,
      a,
      sin(a) * 0.35,
    );
    if (i % 3 === 0)
      b.add(
        pebble,
        r * cos(a),
        h - 1.3,
        r * sin(a),
        w * 0.93,
        w * 1.85,
        w,
        0x1b878c,
        0,
        -cos(a) * 0.35,
        a,
        sin(a) * 0.35,
      );
  }
  skin.receiveShadow = skin.castShadow = true;
  group.add(skin);
  for (let i = 0; i < 175; i++) {
    const a = i * 2.4,
      s = cos(a),
      t = sin(a);
    const d = rim(a) - rng() * 4;
    const y = ground(s * d, t * d);
    const w = 0.9 + rng() * 2.7,
      h = 3 + rng() * 10;
    b.add(shard, s * d, y - h * 0.53 - 0.35, t * d, w, h, w, pick(rocks, rng), 0, -0.16 * s, a, 0.16 * t);
    b.add(pebble, s * d, y - 1.04, t * d, w * 1.1, 1.08, w * 1.24, pick(moss, rng), 0, 0.1, a);
    const v = 0.04 + 0.7 * Math.sqrt(rng());
    const l = 7 + 17 * rng();
    const base = rockBase(a, v);
    b.add(
      shard,
      s * d * v,
      base + 0.15 * l,
      t * d * v,
      w * 1.4,
      l,
      w * 1.1,
      pick(rocks, rng),
      0,
      -s * 0.26,
      a,
      t * 0.26,
    );
    if (i % 4 === 0) {
      b.add(
        gem,
        s * d * v,
        base - 0.2 * l,
        t * d * v,
        w * 0.78,
        l * 0.53,
        w * 0.97,
        i % 3 ? 0x2aa5a9 : 0x5fdbcd,
        0,
        -s * 0.36,
        a,
        0.36 * t,
      );
      for (let j = 0; j < 6; j++) {
        b.add(
          pebble,
          s * (d + w * 0.64),
          y - 1.34 - j * 0.91,
          t * (d + w * 0.64),
          1.8 - j * 0.27,
          1.1,
          1.8 - j * 0.27,
          pick(moss, rng),
          0,
          0,
          a,
        );
      }
    }
  }
}

function markAsh(geometry, start = 0, end = geometry.attributes.position.count) {
  const mask = new Uint8Array(geometry.attributes.position.count);
  mask.fill(1, start, end);
  geometry.setAttribute('treePart', new T.BufferAttribute(mask, 1));
}

// Curved, fluted timber. The cross section twists along a bough, so the
// dark ridges follow the direction of growth all the way to the crown.
function ash(group, b, rng, lit, shared) {
  const origin = new T.Vector3(ashTree.x, ground(ashTree.x, ashTree.z), ashTree.z);
  const pos = [],
    color = [],
    index = [],
    sprays = [];
  function limb(points, widths, n) {
    const line = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
    const steps = 3 * (points.length - 1);
    const frames = line.computeFrenetFrames(steps, false);
    const start = pos.length / 3;
    const bark = Array.from(
      { length: n },
      () => new T.Color(pick([0x554041, 0x754835, 0x95634a, 0x5b3842, 0x48303a, 0x865541], rng)),
    );
    for (let i = 0; i <= steps; i++) {
      const f = i / steps,
        k = min(widths.length - 2, floor(i / 3)),
        w = widths[k] + (widths[k + 1] - widths[k]) * (i / 3 - k);
      const p = line.getPointAt(f).add(origin);
      for (let j = 0; j < n; j++) {
        const alpha = (j * tau) / n + f;
        const r = w * (1 + 0.093 * sin(8 * alpha + f * 3) + 0.04 * cos(17 * alpha));
        const v = p
          .clone()
          .addScaledVector(frames.normals[i], r * cos(alpha))
          .addScaledVector(frames.binormals[i], r * sin(alpha));
        pos.push(v.x, v.y, v.z);
        const t = bark[j];
        color.push(t.r, t.g, t.b);
        if (i) {
          const a = start + i * n + j,
            d = j === n - 1 ? a + 1 - n : a + 1;
          index.push(a - n, d - n, a, d - n, d, a);
        }
      }
    }
  }
  limb(
    [
      [0, -0.8, 0],
      [0, 2, 0],
      [-0.5, 5, 0.2],
      [1.4, 8, 1],
      [2, 12, 1.4],
      [1, 16, 1],
      [3, 20, 0],
      [9, 24, 1],
      [10, 26, 1],
    ],
    [3.45, 2.5, 2.24, 1.92, 1.45, 1.3, 0.89, 0.51, 0.16],
    48,
  );
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4,
      s = cos(a),
      t = sin(a);
    const u = 4 + 5 * rng();
    const p = (d, twist, h) => [
      s * d + t * twist,
      ground(ashTree.x + s * d + t * twist, ashTree.z + t * d - s * twist) - origin.y + h,
      t * d - s * twist,
    ];
    limb(
      [p(1, 0, 3.1), p(2.5, 0.4, 0.74), p(u * 0.65, 0.9, 0.05), p(u, 0, -0.24)],
      [1.18, 0.85, 0.33, 0.07],
      8,
    );
  }
  const canopy = [0xa83429, 0xd3521f, 0xff8526, 0xffb61c, 0xffd849, 0xffec8f];
  function fan(x, y, z, w) {
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4,
        u = rng(),
        d = u * w,
        r = w * (0.44 + rng() * 0.39);
      const px = x + cos(a) * d,
        pz = z + sin(a) * d,
        py = y + (0.3 - u * u) * w * 0.51 + rng();
      const level = max(0, min(3, floor((py - 8) * 0.095 + rng())));
      b.add(pebble, px, py, pz, r * 0.89, r * 0.39, r * 0.79, canopy[level], 0, 0.21 * rng() - 0.105, a);
      for (let j = 0; j < 22; j++) {
        const theta = j * 2.4;
        const h = rng() * 1.88 - 0.89,
          spread = r * Math.sqrt(1 - h * h);
        sprays.push([
          px + spread * cos(theta),
          py + r * h * 0.51,
          pz + spread * sin(theta) * 0.87,
          1.64 + rng() * 1.66,
          canopy[level + 1 + (h > 0.51 ? 1 : 0)],
        ]);
      }
    }
  }
  fan(-5, 30, -14, 5.4);
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4 + 0.13,
      h = 8 + i * 0.81,
      d = 13 + rng() * 5 - Math.abs(i - 6) * 0.36;
    const s = cos(a),
      t = sin(a);
    const root = h > 18 ? h * 0.66 - 9 : 1.5;
    const x = root + d * s + 3,
      z = d * t * 0.75;
    const over = 2 + 4 * rng();
    limb(
      [
        [root, h, 0.75],
        [root + 0.33 * d * s, h + 1, d * t * 0.27],
        [root + 0.63 * d * s + 2, h + 1.49, d * t * 0.47],
        [x, h + over, z],
      ],
      [0.93, 0.71, 0.36, 0.04],
      10,
    );
    fan(origin.x + x, origin.y + h + over, origin.z + z, 3.42 + 1.74 * rng());
    const u = root + 0.75 * d * s - 3 * t,
      v = d * t * 0.59 + 4 * s;
    limb(
      [
        [root + 0.34 * d * s, h + 1, d * t * 0.26],
        [u, h + 2.7, v],
        [u + 1, h + 5, v + 1],
      ],
      [0.45, 0.245, 0.05],
      7,
    );
    fan(origin.x + u + 1, origin.y + h + 5.2, origin.z + v + 1, 3.36);
  }
  // Little hammered-brass votives hang from the low boughs.
  const loop = new T.TorusGeometry(0.295, 0.029, 5, 17);
  for (let i = 0; i < 28; i++) {
    const a = i * 2.41,
      d = 7.8 + rng() * 6.3,
      x = origin.x + 3 + cos(a) * d,
      z = origin.z + sin(a) * d;
    const h = origin.y + 5 + rng() * 7.4;
    const top = origin.y + 16;
    const v = sin(a) * 0.69;
    b.box(x, (h + top) / 2, z, 0.035, top - h, 0.035, bronze);
    b.add(loop, x, h, z, 1, 1, 1, gold, 0, 0, v);
    for (let j = 0; j < 3; j++) {
      const y = h - j * 0.71;
      b.add(gem, x, y - 0.38, z, 0.089, 0.18, 0.089, pale);
      if (j === 1) b.add(loop, x, y, z, 0.81, 0.88, 0.81, gold, 0, 0, v);
    }
    lit.add(gem, x, h - 0.71, z, 0.14, 0.206, 0.14, 0xffffac);
    lit.add(gem, x, h - 1.52, z, 0.12, 0.34, 0.12, 0x68fbea);
  }
  const trunk = new T.Mesh(geometry(pos, color, index), canopyView(paint(), shared));
  markAsh(trunk.geometry);
  trunk.castShadow = trunk.receiveShadow = true;
  group.add(trunk);
  return sprays;
}

// Cut leaves, grasses and flower heads share one small alpha atlas. Each
// spray receives its own hue from its location within the tree or meadow.
function foliageMap() {
  const atlas = document.createElement('canvas');
  atlas.width = 1024;
  atlas.height = 256;
  const c = atlas.getContext('2d'),
    rng = randomStream(654);
  function leaf(x, y, w, h, angle, fill) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.fillStyle = fill;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(-w * 0.8, -h * 0.45, 0, -h);
    c.quadraticCurveTo(w * 1.15, -h * 0.6, 0, 0);
    c.fill();
    c.restore();
  }
  for (let i = 0; i < 36; i++) {
    const a = i * 2.4,
      d = 81 * Math.sqrt(rng());
    const x = 128 + d * cos(a),
      y = 129 + d * sin(a);
    for (let j = -1; j < 2; j++) {
      const tint = 152 + floor(rng() * 103);
      leaf(
        x,
        y,
        16 + rng() * 16,
        21 + rng() * 23,
        a + j * 0.81 + PI * 0.5,
        'rgb(' + tint + ' ' + tint + ' ' + tint + ')',
      );
    }
  }
  c.translate(256, 0);
  for (let i = 0; i < 29; i++) {
    const x = rng() * 215 + 16;
    const y = 9 + rng() * 134;
    const dx = (x - 127) * 0.19 + rng() * 33;
    const shade = c.createLinearGradient(x, y, x, 255);
    shade.addColorStop(0, '#fff');
    shade.addColorStop(1, '#afafaf');
    c.fillStyle = shade;
    c.beginPath();
    c.moveTo(x - 5, 256);
    c.quadraticCurveTo(x - 7, 180, x + dx, y);
    c.quadraticCurveTo(x + 4, 166, x + 6, 256);
    c.fill();
  }
  for (let k = 0; k < 2; k++) {
    c.translate(256, 0);
    for (let j = 0; j < 6; j++) {
      const a = (j * tau) / 6;
      leaf(128 + sin(a) * 9, 128 - cos(a) * 9, k ? 37 : 78, 105, a, '#fff');
    }
    c.fillStyle = '#e89315';
    c.beginPath();
    c.arc(128, 128, 34, 0, tau);
    c.fill();
    c.fillStyle = '#ffda5a';
    c.beginPath();
    c.arc(122, 122, 23, 0, tau);
    c.fill();
  }
  // Keep transparent texels bright when generating the mip chain. A
  // black gutter here reads as outlines on every far-away blade.
  const pixels = c.getImageData(0, 0, 1024, 256).data;
  for (let i = 0; i < pixels.length; i += 4) {
    if (!pixels[i + 3]) pixels[i] = pixels[i + 1] = pixels[i + 2] = 255;
  }
  const tex = new T.DataTexture(new Uint8Array(pixels.buffer), 1024, 256);
  tex.flipY = true;
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.generateMipmaps = tex.needsUpdate = true;
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function meadow(sprays, clock, gust, shared) {
  const rng = randomStream(1803);
  const pos = [],
    colors = [],
    uv = [],
    indices = [],
    offsets = [];
  const tint = new T.Color();
  function fan(x, y, z, w, h, tile, hue) {
    const start = pos.length / 3;
    tint.setHex(hue);
    for (const [u, v] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      pos.push(x, y, z);
      colors.push(tint.r, tint.g, tint.b);
      offsets.push((u - 0.5) * w, (tile === 1 ? v : v - 0.5) * h);
      uv.push((tile + u) / 4, v);
    }
    indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
  for (const [x, y, z, size, shade] of sprays) fan(x, y, z, size, size * 0.76, 0, shade);
  const hues = [0xb2cf47, 0xbace42, 0xd8dd74, 0x9ac342, 0xadd343, 0x91bd46];
  const petals = [0xfffcee, 0xfffcef, 0xffc227, 0xffa741, 0xfffdcf, 0x8cd0ff, 0xae9bff, 0xfdb89e];
  for (let i = 0; i < 23000; i++) {
    const a = i * 2.39996,
      r = Math.sqrt(rng()) * 0.994,
      d = rim(a) * r;
    const x = cos(a) * d,
      z = sin(a) * d,
      y = turf(x, z, r);
    const h = (0.33 + rng() * 0.37) * (1 + 0.24 * cos(x * 0.31 + z * 0.42));
    if (hypot(x - 26, z - 26) < 5) continue;
    const path = abs(x - arch.x - 0.32 * sin(0.25 * (z - arch.z + 5)));
    if (z >= arch.z - 6 && z <= arch.z + 24.8 && path < 1.53 + rng() * 0.63) continue;
    fan(x, y - 0.17, z, 1.2, h, 1, pick(hues, rng));
    if (rng() < 0.15 + 0.17 * sin(x * 0.47 + z * 0.58)) {
      const hue = pick(petals, rng);
      for (let j = 0; j < 3; j++) {
        const size = 0.111 + rng() * 0.124;
        fan(x + rng() * 0.3, y + h * (0.58 + rng() * 0.31), z, size, size, 2 + floor(rng() * 2), hue);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setAttribute('offset', new T.Float32BufferAttribute(offsets, 2));
  geo.setIndex(indices);
  const mat = new T.MeshBasicMaterial({ map: foliageMap(), vertexColors: true, alphaTest: 0.33 });
  // Only the first quads are leaves. Install the billboard projection
  // inside the view hook so it measures the animated corners, not the pivot.
  markAsh(geo, 0, sprays.length * 4);
  mat.customProgramCacheKey = () => 'vik:ash-billboards';
  canopyView(mat, shared);
  const view = mat.onBeforeCompile;
  mat.onBeforeCompile = function (shader, renderer) {
    view.call(this, shader, renderer);
    shader.uniforms.isleTime = clock;
    shader.uniforms.breeze = gust;
    shader.vertexShader =
      'uniform float isleTime,breeze; attribute vec2 offset;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
      vec4 mvPosition=modelViewMatrix*vec4(position,1.);
      float canopy=1.-step(.25,uv.x);
      float ripple=sin(isleTime*2.06+position.x*.82+position.z*.49);
      float sway=(.037+.082*breeze)*(.62*ripple+.72*breeze+.38);
      float bend=mix(uv.y*1.7+step(.5,uv.x)*.47,3.6,canopy);
      float grass=step(.25,uv.x)*(1.-step(.5,uv.x));
      float stripe=sin(position.x*.27+.13*position.z)+sin(position.x*.57-.31*position.z);
      float shade=smoothstep(1.,17.,length(position.xz-vec2(-10.,-14.)));
      vColor.rgb*=mix(vec3(.36,.53,.63),vec3(1.),max(shade,canopy));
      vColor.rgb*=mix(vec3(1.),vec3(.95+.11*stripe,1.+.06*stripe,.97-.09*stripe),grass);
      vec2 shift=offset+vec2(sway*bend,.17*sway*bend);
      mvPosition.xy+=shift;
      gl_Position=projectionMatrix*mvPosition;
    `,
      );
  };
  return new T.Mesh(geo, mat);
}

// The suspended vanes turn as the traveler passes under the lintel.
function gate(group, b, lit, rng) {
  const { x, z, span } = arch;
  const stone = [0x9bb6b1, 0xb4c9bb, 0x81a0aa, 0xc5ccc0];
  const hoop = new T.TorusGeometry(1, 0.045, 6, 48);
  const vanes = new Batch();
  const y = 0.6;
  b.at(x, y, z, 0, () => {
    for (const side of [-1, 1]) {
      b.at(side * span, 0, 0, 0, () => {
        for (const [h, w, d, c] of [
          [0, 2.58, 1.9, blue],
          [0.86, 2.72, 0.3, bronze],
          [1.1, 2.53, 0.27, gold],
          [1.45, 2.4, 0.46, dark],
          [1.77, 2.06, 0.18, bronze],
          [6.89, 2.02, 0.2, gold],
          [7.13, 2.32, 0.34, dark],
          [7.54, 2.57, 0.48, blue],
          [7.86, 2.39, 0.15, gold],
        ]) {
          b.box(0, h, 0, w, d, w, c);
        }
        for (let i = 0; i < 5; i++) {
          b.box(0, 2.338 + i * 1.01, 0, 1.88 - i * 0.053, 0.976, 1.86 - i * 0.052, pick(stone, rng));
        }
        for (const s of [-1, 1]) {
          b.box(0, 4.37, 0.96 * s, 0.74, 4.98, 0.15, blue);
          for (const f of [-1, 1]) {
            b.box(f * 0.37, 4.37, 0.96 * s, 0.065, 4.95, 0.2, gold);
            b.box(f * 0.14, 5.55, 1.06 * s, 0.073, 0.825, 0.07, pale, 0, 0.38 * f);
            b.box(f * 0.14, 3.22, 1.06 * s, 0.073, 0.825, 0.07, pale, 0, -0.38 * f);
          }
          b.add(gem, 0, 4.37, 1.08 * s, 0.46, 0.86, 0.21, gold);
          lit.add(gem, x + side * span, y + 4.37, z + 1.21 * s, 0.29, 0.65, 0.13, mint);
        }
        b.add(gem, 0.98 * side, 8.56, 0, 0.58, 1.68, 0.54, bronze, 0, -side * 0.45);
        b.add(gem, 0.97 * side, 8.71, 0, 0.43, 1.55, 0.45, gold, 0, -side * 0.45);
      });
    }
    const count = 19;
    for (let i = 0; i < count; i++) {
      const a = ((i + 0.5) * PI) / count;
      const u = span * cos(a),
        v = 7.92 + span * sin(a);
      b.box(u, v, 0, 1.91, 0.823, 1.87, pick(stone, rng), 0, a);
      for (const k of [-1, 1]) {
        b.box(u, v, 0.98 * k, 1.37, 0.775, 0.18, blue, 0, a);
        b.box(u, v, 1.08 * k, 0.43, 0.42, 0.12, gold, 0, a + PI * 0.25);
        b.box(u + 0.99 * cos(a), v + 0.99 * sin(a), 0, 0.21, 0.893, 2.09, gold, 0, a);
        b.box(u - 0.87 * cos(a), v - 0.87 * sin(a), 0, 0.12, 0.632, 1.97, bronze, 0, a);
      }
      if (i % 2 && i >= 3 && i <= 15) {
        const h = i === 9 ? 2.55 : 1.12;
        b.add(gem, u + (h + 0.8) * cos(a), v + (h + 0.8) * sin(a), 0, 0.42, h, 0.41, gold, 0, a - PI / 2);
      }
    }
    for (const k of [-1, 1]) {
      b.add(hoop, 0, 12.1, k * 1.062, 1.48, 1.48, 1.48, gold);
      b.add(gem, 0, 12.1, k * 1.1, 1.34, 1.78, 0.45, dark);
      lit.add(gem, x, y + 12.1, z + 1.43 * k, 0.77, 1.39, 0.47, mint);
    }
  });
  for (const s of [-1, 1]) {
    const a = x + s * span;
    for (let i = 0; i < 5; i++) {
      const u = a + s * (1.8 + i * 0.74),
        h = 8.5 - i * 0.57;
      b.add(gem, u, h - 0.66, z, 0.34, 1.68 - i * 0.245, 0.29, gold, 0, -s * 0.36);
      b.add(disc, u, h + 0.27, z, 0.32, 0.21, 0.325, blue);
      lit.add(gem, u, h + 0.48, z, 0.124, 0.28, 0.124, mint);
    }
    for (const q of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const h = 1.77 + i * 1.02;
        b.box(a + 0.68 * q, h, z + 0.94, 0.13, 0.13, 0.13, gold, 0, 0.785);
        b.box(a + 0.68 * q, h, z - 0.94, 0.13, 0.13, 0.13, gold, 0, 0.785);
      }
      b.box(a + 0.83 * q, 4.29, z, 0.104, 4.94, 1.911, bronze);
    }
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4,
      w = i % 2 ? 0.85 : 1.42;
    vanes.add(gem, cos(a) * w, sin(a) * w, 0, 0.28, w * 0.78, 0.24, gold, 0, a - PI / 2);
  }
  vanes.add(hoop, 0, 0, 0, 1.45, 1.45, 1.45, pale);
  vanes.add(gem, 0, 0, 0, 0.655, 0.655, 0.65, 0x17cab8);
  const star = vanes.mesh(paint());
  star.position.set(x, 8, z);
  group.add(star);
  for (let i = 0; i < 15; i++) {
    const v = z - 5 + i * 2.11;
    for (let j = -1; j <= 1; j++) {
      const u = x + j * 1.55 + sin(i * 0.53) * 0.32;
      b.add(disc, u, ground(u, v) - 0.12, v, 0.86, 0.36, 0.81, pick(stone, rng), 0, 0, rng() * tau);
    }
  }
  return star;
}

// A spring runs down the last few metres of turf and splits into ribbons.
// The strands become airborne spray long before reaching the lake below.
function falls(group, b, rng, clock) {
  const pos = [],
    uv = [],
    index = [];
  const a0 = PI / 4;
  for (const [a, w, l] of [
    [a0, 0.11, 97],
    [a0 + 0.12, 0.027, 72],
    [2.68, 0.044, 55],
  ]) {
    const start = pos.length / 3;
    for (let i = 0; i <= 48; i++) {
      const v = i / 48;
      for (let j = 0; j <= 24; j++) {
        const u = j / 24;
        const theta = a + (u - 0.5) * w * (1 + v * 1.8);
        const edge = rim(theta);
        const r = edge + min(0, (v - 0.14) * 67) + max(v - 0.14, 0) * 13;
        const d = min(r, edge);
        const y = ground(d * cos(theta), d * sin(theta)) + 0.04 - max(0, v - 0.14) ** 2 * l;
        pos.push(r * cos(theta) + v * v * 3, y, r * sin(theta));
        uv.push(u, v);
        if (i && j) {
          const k = start + i * 25 + j;
          index.push(k - 26, k - 1, k, k - 26, k, k - 25);
        }
      }
    }
  }
  const d = rim(a0) - 9;
  const x = d * cos(a0),
    z = d * sin(a0);
  for (let i = 0; i < 17; i++) {
    const a = a0 + 0.91 + i * 0.275,
      r = 2.35 + rng() * 0.45;
    const u = x + r * cos(a),
      v = z + r * sin(a);
    const h = 0.23 + rng() * 0.39;
    b.add(pebble, u, ground(u, v), v, 0.31 + rng() * 0.49, h, 0.59, pick(rocks, rng), 0, 0, a);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(index);
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { clock },
    vertexShader: `
      varying vec2 tex;
      uniform float clock;
      void main(){
        vec3 p=position;
        p.x+=sin(clock*.91+position.y*.14)*uv.y*uv.y*2.5;
        tex=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      varying vec2 tex;
      uniform float clock;
      void main(){
        float u=tex.x,v=tex.y;
        float t=v*58.-clock*8.2+sin(u*21.)*1.8;
        float f=.5+.2*sin(38.*u+v*6.)+.16*sin(89.*u+v*2.5)+.13*sin(t);
        float foam=smoothstep(.53,.69,f)+.35*smoothstep(.36,.5,abs(u-.5));
        float spray=smoothstep(.29,.82,v+.32*f);
        vec3 col=mix(vec3(.045,.51,.85),vec3(.83,.99,1.),foam*.65+.29*spray);
        float alpha=(.83+.15*foam)*(1.-smoothstep(.52,1.,v+.19*f));
        gl_FragColor=vec4(col,alpha*(1.-.7*spray));
        #include <colorspace_fragment>
      }`,
  });
  group.add(new T.Mesh(geo, mat));
}

function outcrops(group, rng) {
  const companions = [];
  const halo = new T.TorusGeometry(1, 0.032, 5, 23);
  for (const [x, y, z, r] of [
    [-68, 8, -4, 7],
    [61, 16, -22, 5],
    [83, -14, 12, 11],
    [-57, -15, 22, 3],
    [-87, 13, -32, 3],
    [51, -19, 30, 2.3],
  ]) {
    const b = new Batch();
    b.add(shard, 0, -r * 0.68, 0, r, r * 1.39, r, pick(rocks, rng));
    b.add(pebble, 0, 0, 0, r * 1.14, r * 0.21, r * 1.12, 0x95ca4d);
    for (let j = 0; j < 12; j++) {
      const a = j * 2.4,
        w = r * (0.17 + 0.18 * rng());
      b.add(
        shard,
        0.73 * r * cos(a),
        -r * 0.54,
        0.73 * r * sin(a),
        w,
        r * (0.92 + rng() * 0.37),
        w,
        pick(rocks, rng),
        0,
        -0.31 * cos(a),
        a,
        0.31 * sin(a),
      );
    }
    for (let j = 0; j < 7; j++) {
      const a = j * 2.41;
      b.add(pebble, r * 0.82 * cos(a), 0, r * 0.82 * sin(a), r * 0.45, r * 0.19, r * 0.45, pick(moss, rng));
    }
    // Small crowns of crystal distinguish the drifting fragments from
    // the broad, walkable grass of the central island.
    b.add(gem, 0, -r * 1.36, 0, r * 0.46, r * 0.8, r * 0.45, 0x49c1cd);
    b.add(gem, 0, r * 0.36, 0, r * 0.45, r * 1.17, r * 0.4, 0x54dcca);
    b.add(halo, 0, r * 0.61, 0, r * 0.59, r * 0.59, r * 0.59, gold, 0, 0.17, 0, 1.36);
    for (let j = 0; j < 4; j++) {
      const a = j * 1.7;
      b.add(
        gem,
        0.49 * r * cos(a),
        r * 0.14,
        0.49 * r * sin(a),
        r * 0.18,
        r * (0.52 + 0.17 * cos(a)),
        r * 0.2,
        0x2299a1,
        0,
        -0.37 * cos(a),
        a,
        0.37 * sin(a),
      );
    }
    const m = b.mesh(paint());
    m.position.set(x, y, z);
    group.add(m);
    companions.push({ m, y });
  }
  return companions;
}

function sparks(rng) {
  const mesh = new T.InstancedMesh(gem, new T.MeshBasicMaterial({ color: 0xffe47c }), 256);
  const data = Array.from({ length: mesh.count }, () => [rng(), rng(), rng(), rng()]);
  const matrix = new T.Matrix4(),
    scale = new T.Vector3();
  mesh.frustumCulled = false;
  return {
    mesh,
    move(time, gust, awaken) {
      for (let i = 0; i < data.length; i++) {
        const [u, v, w, h] = data[i];
        const leaf = i < 206;
        const t = (h + time * (0.022 + w * 0.053)) % 1;
        const a = time * 0.92 + v * tau;
        const x = leaf
          ? ashTree.x + 32 * (u - 0.5) + t * 22 + 2 * sin(a)
          : arch.x + (1 + 2 * u + awaken) * cos(a);
        const y = leaf ? 1 + 21 * (1 - t) : 1 + 12 * t;
        const z = leaf ? ashTree.z + v * 29 + gust * 3 + cos(a) : arch.z + (1 + 2 * u + awaken) * sin(a);
        const s = sin(t * PI) * (leaf ? 0.042 + h * 0.061 : 0.024 + 0.07 * awaken);
        matrix
          .makeRotationZ(a * 2)
          .scale(scale.set(s, s * 1.83, s * 0.51))
          .setPosition(x, y, z);
        mesh.setMatrixAt(i, matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

export function island(scene, shared) {
  const group = new T.Group();
  group.position.set(isle.x, isle.y, isle.z);
  scene.add(group);
  const rng = randomStream(7812),
    clock = { value: 0 },
    breeze = { value: 0 };
  const b = new Batch(),
    lit = new Batch();
  bluff(group, b, rng);
  const firstBranch = b.positions.length / 3;
  const sprays = ash(group, b, rng, lit, shared);
  const afterBranches = b.positions.length / 3;
  const star = gate(group, b, lit, rng);
  falls(group, b, rng, clock);
  const lights = lit.mesh(new T.MeshBasicMaterial({ vertexColors: true }));
  lights.castShadow = false;
  const companions = outcrops(group, rng);
  const petals = sparks(rng);
  const islandArt = b.mesh(canopyView(paint(), shared));
  markAsh(islandArt.geometry, firstBranch, afterBranches);
  group.add(lights, islandArt, petals.mesh);
  let field;
  return (p, dt, time, gust) => {
    const distance = hypot(p.x - isle.x, p.y - isle.y, p.z - isle.z);
    group.visible = distance < 1750;
    if (!group.visible) return;
    const nearMeadow = distance < 365 && p.y > isle.y - 102;
    if (!field && nearMeadow) {
      field = meadow(sprays, clock, breeze, shared);
      group.add(field);
    }
    if (field) field.visible = nearMeadow;
    clock.value = time;
    breeze.value = gust;
    const proximity = hypot(p.x - isle.x - arch.x, p.y - isle.y, p.z - isle.z - arch.z);
    const awake = 1 - smooth(2, 13, proximity);
    star.rotation.z += dt * (0.12 + 0.88 * awake);
    star.position.y = 8 + 0.18 * sin(time * 1.6) + awake * 0.87;
    lights.material.color.setScalar(0.8 + awake * 0.44 + 0.14 * sin(time * 2));
    petals.mesh.visible = distance < 135;
    if (petals.mesh.visible) petals.move(time, gust, awake);
    for (const { m, y } of companions) {
      m.position.y = y + sin(time * 0.43 + y) * 0.83;
      m.rotation.z = 0.044 * sin(time * 0.31 + y);
    }
  };
}
