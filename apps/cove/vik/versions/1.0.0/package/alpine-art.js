import { T, Batch, randomStream, surface, sweep, pebble, cone, finish, tau, sides } from './wonder-art.js';
const { cos, sin, PI, max, min } = Math;
// Radial falloff in a plane for contact shade, or in the view plane for mist.
// No DOM texture or external asset. Transparent edges are depth tested.
export function diffusion(g, color, x, y, z, w, h, opacity, ground = false) {
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { tint: { value: new T.Color(color) }, density: { value: opacity } },
    vertexShader: `varying vec2 offset;
 void main(){offset=uv*2.-1.;
 ${
   ground
     ? 'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);'
     : `
 vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
 center.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));
 gl_Position=projectionMatrix*center;`
 }
 }`,
    fragmentShader: `varying vec2 offset;uniform vec3 tint;uniform float density;
 void main(){
  float v=max(0.,1.-dot(offset,offset));
  gl_FragColor=vec4(tint,density*v*v);
  #include <colorspace_fragment>
 }`,
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(), mat);
  g.add(mesh);
  mesh.position.set(x, y, z);
  if (ground) mesh.rotation.x = -PI / 2;
  mesh.scale.set(w, h, 1);
  return mesh;
}
// Cutout boughs have drooping tips and a lighter second flush at the ends.
function sprig() {
  const g = new T.BufferGeometry(),
    p = [],
    idx = [],
    uv = [];
  for (let i = 0; i <= 9; i++) {
    const t = i / 9,
      r = (1 - t) ** 0.59 * (i % 2 ? 0.32 : 0.18);
    for (const side of [-1, 0, 1]) {
      const v = !!side;
      p.push(
        t + (v ? 0.161 * (1 - t) : 0),
        0.022 - 0.39 * t + 0.34 * t * t - 0.13 * Math.abs(side) * (1 - t),
        side * r,
      );
      uv.push(t, (side + 1) / 2);
    }
    if (i)
      for (let j = 0; j < 2; j++) {
        const k = i * 3 + j;
        idx.push(k - 3, k - 2, k, k - 2, k + 1, k);
      }
  }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const spray = sprig();
function spruce(b, x, y, z, h, seed, snow = false) {
  const rng = randomStream(seed);
  const green = [0x143f42, 0x154649, 0x185351, 0x1b594e, 0x267260, 0x348263, 0x599545, 0x86ae55, 0xb5cc61];
  b.add(cone, x, y + h * 0.47, z, h * 0.027, h * 1.025, h * 0.027, 0x553324);
  for (let j = 0; j < 13; j++) {
    const l = j / 13,
      r = h * (0.205 - 0.17 * l) * (1 + 0.09 * sin(j * 2)),
      v = y + h * (0.175 + l * 0.822);
    const n = 8 - Math.floor(4 * l);
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n + 2.4 * j + 0.32 * rng(),
        w = r * (0.84 + 0.37 * rng());
      const tier = Math.floor(5 * l + 1.9 * rng());
      b.at(x, v + 0.14 * w * rng(), z, a, () => {
        const angle = -0.34 + 0.48 * l + 0.19 * rng();
        b.add(spray, 0, 0, 0, w, 1.84 * w, 1.35 * w, green[tier], 0, angle);
        for (const s of sides)
          b.add(
            spray,
            0.29 * w,
            0.04 * w,
            w * 0.09 * s,
            0.69 * w,
            w,
            0.82 * w,
            green[tier + 1],
            0,
            angle + 0.08,
            0.35 * s,
          );
        b.add(
          spray,
          0.11 * w,
          0.115 * w,
          0,
          0.96 * w,
          1.18 * w,
          1.29 * w,
          snow && rng() < 0.61 ? (tier > 3 ? 0xf4feff : 0xb3d2e0) : green[tier + 2],
          0,
          angle + 0.06,
        );
      });
    }
  }
  b.add(spray, x, y + h * 0.932, z, 0.093 * h, 0.11 * h, 0.111 * h, snow ? 0xcce4e9 : 0x93b45c, 0, 1.47);
}
// Small reusable petals are cupped at the stem, then turn out at the tip.
function blade(open) {
  const g = new T.PlaneGeometry(1, 1, 2, 3),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const v = p.getY(i) + 0.5,
      u = p.getX(i) * 2;
    p.setXYZ(
      i,
      u * (open ? 0.38 : 0.12) * Math.pow(max(0, sin(v * PI * 0.98)), 0.66),
      v * (open ? 0.55 : 1) - v * v * (open ? 0.38 : 0.17) + 0.058 * u * u,
      v * v * 0.46 + (open ? 0.49 : 0.14) * v,
    );
  }
  g.computeVertexNormals();
  return g;
}
const stem = new T.CylinderGeometry(1, 1, 1, 4),
  petal = blade(true),
  leaf = blade(false),
  bud = new T.IcosahedronGeometry(1, 0);
function wildflowers(b, x, y, z, size, palette, seed) {
  const rng = randomStream(seed),
    h = size * (0.84 + 0.28 * rng()),
    r = h * (0.236 + 0.115 * rng());
  const [dark, bright] = [
    [0x724bc4, 0xcebdff],
    [0xb73463, 0xff9e96],
    [0xe89320, 0xffdb56],
    [0xd9e9ff, 0xfff9d9],
  ][palette % 4];
  for (let i = 0; i < 5; i++) {
    const w = h * (0.61 + 0.63 * rng());
    b.add(leaf, x, y, z, 0.87 * w, w, w, i % 2 ? 0x56854b : 0x89b34d, 0, 0.09, 2.4 * i + seed, 0.51 * rng());
  }
  b.add(stem, x, y + 0.5 * h, z, 0.023 * h, h, 0.023 * h, 0x648432);
  for (let j = 0; j < 6; j++) {
    const a = (tau * j) / 6 + seed;
    b.add(petal, x, y + h, z, r * 1.45, r, r, j % 2 ? dark : bright, 0, 0.1 * rng(), a, -0.3 - 0.6 * rng());
  }
  b.add(bud, x, y + h + 0.19 * r, z, r * 0.36, r * 0.39, r * 0.36, 0xffbd31);
}
// Plane is tangent to the local snow line. Use a soft blue core instead of
// baking a black halo into the creature, which would rotate with its head.
export function footprint(parent, x, y, z, w, h, angle = 0, alpha = 0.62) {
  const patch = diffusion(parent, 0x405f91, x, y + 0.043, z, w, h, alpha, true);
  patch.rotation.order = 'YXZ';
  patch.rotation.y = angle;
  return patch;
}
export function plume(parent) {
  const wisps = Array.from({ length: 14 }, () => diffusion(parent, 0xecfcff, 0, 0, 0, 1, 1, 0));
  return (time) => {
    for (let i = 0; i < wisps.length; i++) {
      const v = (time * 0.32 + i * 0.137) % 1,
        t = time - v / 0.32;
      const w = wisps[i],
        k = 3.2 + v * (14 + 2 * sin(i));
      const breath = 0.5 + 0.5 * cos(t * 0.68);
      w.position.set(
        (i % 2 ? 1 : -1) * (11.33 + v * 9) + v * sin(i) * 2.7,
        15.65 + v * (14 + 4 * sin(t + i)),
        46 + v * (14 + 3 * sin(i * 4.4)),
      );
      w.scale.set(k * 1.24, k, 1);
      w.material.uniforms.density.value = (0.08 + breath * 0.34) * sin(v * PI) ** 1.38;
    }
  };
}
// Deep-cut voussoirs, with a continuous opening toward the next ridge.
// The entire span is set behind the two pilots, clear of the crossing.
export function gate(g, b, height) {
  const plants = planting(g);
  const rng = randomStream(519);
  const slate = 0x344c59,
    copper = 0xbe8d55,
    ice = 0xc7e6ee,
    trim = 0x81969a;
  const span = 51,
    center = 475,
    z = -2280;
  const pt = (a, r, face) => [center + sin(a) * r, 260 + cos(a) * r * 1.13, z + face];
  const arc = (r, h, c, face) => {
    const points = Array.from({ length: 43 }, (_, j) => pt((j / 42 - 0.5) * PI, r, face));
    sweep(b, points, h, c, 8, 74);
  };
  const count = 35;
  for (let j = 0; j < count; j++) {
    const a = PI * ((j + 0.5) / count - 0.5),
      d = PI / count;
    const color = [0x657984, 0x7a8d94, 0x586c7c, 0x799397][j % 4];
    const outer = span + 9.36 + 1.7 * rng(),
      inner = span - 0.55 * rng();
    const x = pt(a, span + 4.41, 0),
      w = 5.48;
    b.box(...x, w, 10.43, 8.1, color, 0, -a);
    b.box(...pt(a, span + 4.77, 3.3), 3.82, 6.61, 2.05, slate, 0, -a);
    for (const s of sides) {
      b.beam(
        pt(a, span + 2.25, 4.61),
        pt(a + s * d * 0.41, span + 4.87, 4.61),
        0.47,
        0.43,
        j % 4 === 1 ? copper : trim,
      );
      b.beam(
        pt(a, span + 7.37, 4.61),
        pt(a + s * d * 0.41, span + 4.87, 4.61),
        0.47,
        0.43,
        j % 4 === 1 ? copper : trim,
      );
    }
    if (j % 3 === 2) b.box(...pt(a, span + 4.9, 4.5), 1.24, 1.24, 1.3, 0xc4e0d3, 0, PI / 4 - a);
    if (Math.abs(a) < 1.14) {
      b.add(pebble, ...pt(a, outer - 0.56, 0), 5.23, 1.28 + rng(), 5.04, 0xe8f5fa, 0, -a);
      if (j % 2)
        for (let k = 0; k < 4; k++) {
          const [ix, iy, iz] = pt(a - 0.028 + 0.021 * k, inner, 3.81);
          const h = 1.61 + 8 * rng() ** 2;
          b.add(
            cone,
            ix,
            iy - h * 0.45,
            iz,
            0.18 + h * 0.062,
            h,
            0.13 + h * 0.064,
            k % 2 ? 0x86c0db : ice,
            0,
            PI,
          );
        }
    }
  }
  for (const r of [span + 0.08, span + 8.83]) {
    arc(r, 1.12, slate, 3.7);
    arc(r, 0.42, 0x89a5ad, 4.59);
  }
  arc(span + 1.45, 0.23, copper, 4.51);
  // Keystone extends below the span, framing a naturally faceted sliver of ice.
  b.box(475, 322, -2275, 8.44, 9.75, 4.32, slate, 0, 0.785);
  b.box(475, 322, -2272.9, 6.59, 6.59, 1.48, copper, 0, 0.785);
  b.box(475, 322, -2271.95, 5.1, 5.1, 1.14, 0x315461, 0, 0.785);
  b.add(pebble, 475, 322, -2271.36, 1.95, 3.48, 2.2, ice);
  for (const s of sides) {
    const x = center + s * 55.3;
    b.box(x, 246, z, 11.63, 29, 9.9, slate);
    for (let k = 0; k < 4; k++) b.box(x, 258 - k * 1.5, z, 14 - k, 0.94, 13 - k, k % 2 ? slate : trim);
    // Broken basalt, banks of wind-packed snow and dwarf firs at the plinths.
    const cx = center + s * 63;
    for (let i = 0; i < 37; i++) {
      const a = i * 2.41,
        r = 19.81 + 7 * rng(),
        px = cx + sin(a) * r,
        pz = -2274 + cos(a) * r;
      const y = height(px, pz),
        h = 4.6 + 7.39 * rng(),
        w = 1.7 + 3.72 * rng();
      b.add(pebble, px, y + 0.67, pz, w, h, w * 1.25, i % 3 ? 0x617383 : 0x3e5968, 0, 0.17 * sin(i), a);
      b.add(
        pebble,
        px,
        y + h * 0.8,
        pz,
        w * 0.89,
        1.48,
        w * 1.07,
        i % 3 ? 0xd7e5ee : 0xecf7ff,
        0,
        0.14 * sin(i),
        a,
      );
      if (i % 4 === 0) {
        const u = cx + sin(a) * (r + 6),
          v = -2274 + cos(a) * (r + 6);
        plants.tree(u, height(u, v) - 0.39, v, 3.2 + 8 * rng(), 1034 + i + s, true);
      }
    }
    for (let i = 0; i < 8; i++) {
      const u = 475 + s * (9 + 0.14 * i * i),
        v = -2186 - i * 11.04;
      const y = height(u, v);
      b.add(pebble, u, y - 0.08, v, 1.5, 1.2 + i * 0.07, 1.6, 0x506171, 0, 0.27);
      b.add(pebble, u, y + 0.91 + i * 0.07, v, 1.39, 0.48, 1.58, 0xe3f1f8);
    }
  }
  plants.draw();
}
// A loose flock crossing the opening makes the scale legible from below.
export function petrels(g) {
  const count = 17,
    geo = new T.BufferGeometry();
  const idx = [],
    p = new Float32Array(count * 8 * 3);
  for (let i = 0; i < count; i++) {
    const k = i * 8;
    for (let m = 0; m < 8; m += 4) idx.push(k + m, k + m + 1, k + m + 2, k + m + 2, k + m + 1, k + m + 3);
  }
  geo.setIndex(idx);
  geo.setAttribute('position', new T.BufferAttribute(p, 3));
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ side: T.DoubleSide, color: 0xfff9e4 }));
  g.add(mesh);
  mesh.frustumCulled = false;
  return (t) => {
    for (let i = 0; i < count; i++) {
      const a = t * 0.114 + i * 0.022;
      const x = 475 + 46 * sin(a) - i * 0.62,
        y = 287 + i * 0.82 + 5 * sin(a * 3 + i * 5.61),
        z = -2254 + 16 * cos(a) + sin(i * 14) * 4;
      const w = 1.12 + 0.36 * sin(i * 7.4),
        beat = sin(t * 5.1 + 3.21 * i) * 0.46 + 0.21;
      for (const s of sides) {
        const tx = s * 0.69 * w;
        p.set(
          [
            x,
            y,
            z,
            x + 0.26,
            y + 0.12,
            z + tx,
            x - 0.31,
            y + 0.19,
            z + 0.9 * tx,
            x - 0.54,
            y + beat * w,
            z + tx * 1.94,
          ],
          i * 24 + (s === 1 ? 12 : 0),
        );
      }
    }
    geo.attributes.position.needsUpdate = true;
  };
}
// Backlit pines on the hidden shore use one shared low-detail mesh. Varying
// the mix of needles and autumn larch breaks the contour against the snow.
export function shore(g, height, cx, cz) {
  const rng = randomStream(361),
    b = new Batch();
  b.add(cone, 0, 0.47, 0, 0.023, 1.06, 0.023, 0x765548);
  for (let i = 0; i < 8; i++) {
    const h = 0.115 + i * 0.103,
      w = 0.182 - i * 0.019;
    surface(
      b,
      16,
      2,
      [0x40515a, 0x485c55, 0x5d735e, 0x6d8467, 0x779577, 0x84a171, 0x93ba71, 0xa2c36a][i],
      (u, v) => {
        const a = u * tau + i * 1.4,
          tip = Math.round(u * 16) % 2;
        const r = w * (1 - v * 0.99) * (0.76 + 0.3 * tip + 0.06 * cos(a * 3));
        return [r * sin(a), h + 0.26 * v - 0.052 * tip * (1 - v), r * cos(a)];
      },
    );
  }
  const spots = [];
  for (let i = 0; i < 534; i++) {
    const a = tau * rng(),
      r = 1.125 + 0.52 * rng() + 0.14 * cos(8 * a);
    const x = cx + 86 * r * sin(a),
      z = cz + 93 * r * cos(a),
      y = height(x, z);
    if (y < 1.7 || y > 56 || (Math.abs(x - cx + 76) < 24 && Math.abs(z - cz - 48) < 22)) continue;
    if (Math.abs(sin(a * 7)) < 0.28) continue;
    const h = 3.66 + 13 * rng() ** 2 + 3.1 * rng();
    spots.push([x, y, z, h, cos(a * 5) + rng() > 0.99]);
  }
  const grove = new T.InstancedMesh(
    b.geometry(),
    new T.MeshLambertMaterial({ vertexColors: true }),
    spots.length,
  );
  const pt = new T.Object3D();
  spots.forEach(([x, y, z, h, amber], i) => {
    pt.position.set(x, y - h * 0.123, z);
    pt.rotation.y = tau * rng();
    const w = h * (0.91 + 0.32 * rng());
    pt.scale.set(w, h, w);
    pt.updateMatrix();
    grove.setMatrixAt(i, pt.matrix);
    grove.setColorAt(i, new T.Color(amber ? 0xffcd6e : i % 2 ? 0x93cece : 0x78a8cf));
  });
  grove.layers.enable(1);
  g.add(grove);
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10;
    diffusion(
      g,
      0xdaf8f7,
      cx + 74 * sin(a),
      2.7 + 1.8 * rng(),
      cz + 81 * cos(a),
      86 + rng() * 47,
      10 + rng() * 12,
      0.17,
    );
  }
}
// A partial foam ring leaves a broken trail behind each moving flipper.
export function wake(g) {
  const b = new Batch(),
    rings = [];
  for (let i = 0; i < 3; i++) {
    for (const side of sides) {
      for (let k = 0; k < 10; k++) {
        const a = k * 0.233 + 0.14 * sin(k * 31.1 + i * 0.63),
          len = 0.034 + 0.11 * (1 + 0.72 * cos(k * 3.1 + 4 * i));
        surface(b, 8, 1, k % 3 ? 0xb6f5ff : 0xffffff, (u, v) => {
          const t = a + len * u,
            r = 13.23 + v * 0.23 * sin(PI * u) + 0.13 * sin(t * 21 + i);
          return [side * r * sin(t), 0.085, -r * cos(t)];
        });
      }
    }
    rings.push(
      finish(g, b, null, { transparent: true, opacity: 0.7, depthWrite: false, emissive: 0x659baf }),
    );
  }
  return (t) =>
    rings.forEach((m, i) => {
      const v = (t * 0.41 + i / 3) % 1;
      m.position.z = 1.2 * v;
      m.scale.set(1 + 0.17 * v, 1, 1 + 0.11 * v);
      m.material.opacity = 0.61 * sin(v * PI);
    });
}

// Share vertex buffers between plants. One instanced draw per species and
// color avoids rebuilding hundreds of shaded branches while crossing a pass.
const templates = new Map();
export function planting(parent) {
  const patches = new Map();
  function put(kind, x, y, z, size, seed, paint) {
    if (!templates.has(kind)) {
      const b = new Batch();
      paint(b);
      templates.set(kind, b.geometry());
    }
    if (!patches.has(kind)) patches.set(kind, []);
    patches.get(kind).push([x, y, z, size, seed]);
  }
  return {
    tree(x, y, z, h, seed, snow = false) {
      const variant = Math.abs(seed) % 2;
      put('fir' + variant + snow, x, y, z, h, seed, (b) => spruce(b, 0, 0, 0, 1, 534 + variant, snow));
    },
    flower(x, y, z, h, tint, seed) {
      put('petals' + tint, x, y, z, h, seed, (b) => wildflowers(b, 0, 0, 0, 1, tint, 32 + tint));
    },
    grass(x, y, z, h, seed) {
      put('grass', x, y, z, h, seed, (b) => {
        for (let i = 0; i < 12; i++) {
          const v = 0.73 + 0.31 * cos(3.56 * i),
            a = i * 2.401;
          b.add(
            leaf,
            0.67 * cos(a),
            0,
            0.67 * sin(a),
            v,
            v,
            v,
            i % 2 ? 0x69863c : 0xa3c568,
            0,
            0.29,
            a,
            0.32 + 0.41 * sin(i),
          );
        }
      });
    },
    draw() {
      const pt = new T.Object3D(),
        mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
      for (const [kind, items] of patches) {
        const m = new T.InstancedMesh(templates.get(kind), mat, items.length);
        items.forEach(([x, y, z, h, seed], i) => {
          pt.position.set(x, y, z);
          pt.rotation.y = seed * 2.4;
          const w = h * (1 + 0.118 * sin(seed * 4.36));
          pt.scale.set(w, h, w);
          pt.updateMatrix();
          m.setMatrixAt(i, pt.matrix);
        });
        m.castShadow = m.receiveShadow = true;
        parent.add(m);
      }
    },
  };
}
