import * as T from './three.js';
import { followCloth } from './pile.js';

// Half extents in the tangent plane. The editor and fur trimmer use the same footprint.
export const featureSize = {
  eye: [0.119, 0.125],
  button: [0.133, 0.133],
  wink: [0.137, 0.073],
  nose: [0.098, 0.074],
  smile: [0.19, 0.083],
  cat: [0.166, 0.069],
  blush: [0.145, 0.078],
  heart: [0.165, 0.15],
  bow: [0.297, 0.19],
  flower: [0.218, 0.218],
  star: [0.222, 0.231],
  crown: [0.271, 0.194],
  sprout: [0.248, 0.164],
  cherry: [0.203, 0.204],
  bandage: [0.248, 0.11],
  glasses: [0.59, 0.222],
};

// The palette and the drag ghost share the same silhouettes.
export const extraArt = {
  bow: `<path fill="#cf3953" d="M22 20 7 34l7-1 1 6 10-16 9 16 1-6 7 1-15-14Z"/>
    <path fill="#f65f7b" stroke="#c53859" stroke-width="1.6" d="M23 18Q3 3 3 21T23 25Q45 39 45 21T23 18Z"/>
    <path stroke="#c23756" stroke-width="2.7" stroke-linecap="round" d="m12 20 10 2m14-2-10 2"/>
    <rect x="19" y="15" width="10" height="13" rx="4" fill="#ff94a6" stroke="#c23756" stroke-width="1.5"/>`,
  flower: `<g fill="#fffef6" stroke="#cb9949" stroke-width="1.5">
    <ellipse cx="24" cy="24" rx="7" ry="21"/><ellipse cx="24" cy="24" rx="7" ry="21" transform="rotate(45 24 24)"/>
    <ellipse cx="24" cy="24" rx="7" ry="21" transform="rotate(-45 24 24)"/><ellipse cx="24" cy="24" rx="21" ry="7"/>
    <circle cx="24" cy="24" r="9" fill="#ffc343"/></g><path d="M19 22q2-4 6-3" stroke="#ffed96" stroke-linecap="round" stroke-width="2.5"/>`,
  star: `<path d="m24 4 6.6 12.5L44 19l-9.5 10 1.8 14L24 36.6 11.7 43l1.8-14L4 19l13.4-2.5Z" fill="#ffb535" stroke="#db8727" stroke-width="3" stroke-linejoin="round"/>
    <path d="m24 10 5.1 9.5 10 1.3-7.3 7.5 1 9.3-8.8-4.4-8.8 4.4 1-9.3-7.3-7.5 10-1.3Z" stroke="#fff4bf" stroke-width="2" stroke-dasharray="3 2"/>`,
  crown: `<g fill="#ffc547" stroke="#c88033" stroke-width="1.6" stroke-linejoin="round">
    <path d="M9 38 4 14l11 8 9-15 9 15 11-8-5 24Q24 41 9 38Z"/>
    <circle cx="4" cy="13" r="3"/><circle cx="24" cy="7" r="3"/><circle cx="44" cy="13" r="3"/></g>
    <path d="M10 34Q24 37 38 34" stroke="#fff2ad" stroke-width="3"/><path d="m24 19 5 7-5 6-5-6Z" fill="#e54b67"/>`,
  sprout: `<path d="M23 39q-1-13 4-20" stroke-linecap="round" stroke-width="4" stroke="#409270"/>
    <path d="M24 28Q3 31 3 13q17-2 21 15Q25 9 45 9q-1 18-21 19Z" fill="#7cc68d" stroke="#3c9466" stroke-width="2"/>
    <path d="m12 19 12 9 12-12" stroke="#d5f49b" stroke-width="2" stroke-linecap="round"/>`,
  cherry: `<path d="M12 31Q21 16 21 9q13 5 14 24" stroke="#448361" stroke-width="3"/>
    <path d="M21 10Q10 20 4 8q9-8 17 2Z" fill="#5eb680" stroke="#448361" stroke-width="1.5"/>
    <g fill="#eb4f61" stroke="#b73042" stroke-width="1.7"><circle cx="13" cy="30" r="9.5"/><circle cx="34" cy="33" r="9.5"/></g>
    <path d="M8 28q1-3 4-3m17 6q1-3 4-3" stroke-linecap="round" stroke="#ffbab2" stroke-width="3"/>`,
  bandage: `<g transform="rotate(-20 24 24)"><rect x="2" y="14" width="44" height="20" rx="9" fill="#ffbe8c" stroke="#be7149" stroke-width="1.7"/>
    <rect x="14" y="16" width="20" height="16" rx="4" fill="#fff2cf" stroke="#d78957" stroke-dasharray="3 2"/>
    <path d="M24 29C9 18 24 17 24 22 24 17 39 18 24 29Z" fill="#ec5261"/>
    <path d="M8 21h2m-2 6h2m28-6h2m-2 6h2" stroke="#aa6c40" stroke-width="2.8" stroke-linecap="round"/></g>`,
  glasses: `<g stroke="#713b2c" stroke-width="3.7">
    <circle cx="12" cy="25" r="9.5"/><circle cx="36" cy="25" r="9.5"/><path d="M21 24q3-3 6 0"/></g>
    <path d="M5 20q3-5 8-4m16 4q3-5 8-4" stroke="#d68c56" stroke-width="2.8" stroke-linecap="round"/>`,
};

const stitches = {
  wink: [
    [-0.114, -0.052],
    [-0.06, 0.025],
    [0, 0.047],
    [0.06, 0.025],
    [0.114, -0.052],
  ],
  smile: [
    [-0.17, 0.061],
    [-0.102, -0.026],
    [0, -0.058],
    [0.102, -0.026],
    [0.17, 0.061],
  ],
  cat: [
    [-0.147, 0.025],
    [-0.112, -0.026],
    [-0.059, -0.032],
    [0, 0.039],
    [0.059, -0.032],
    [0.112, -0.026],
    [0.147, 0.025],
  ],
};

// Pieces of one color, such as a whole row of stitches or a flower's
// petals, share one buffer and one draw call.
function combine(parts) {
  const positions = [],
    normals = [],
    index = [];
  for (const part of parts) {
    const base = positions.length / 3;
    if (part.index) {
      for (const i of part.index.array) index.push(base + i);
    } else {
      for (let i = 0; i < part.attributes.position.count; i++) index.push(base + i);
    }
    positions.push(...part.attributes.position.array);
    normals.push(...part.attributes.normal.array);
  }
  const geometry = new T.BufferGeometry();
  geometry.setIndex(index);
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
  return geometry;
}

function sewing(paths, radius, segments) {
  return combine(
    paths.map((path) => {
      const curve = new T.CatmullRomCurve3(path.map((p) => new T.Vector3(...p)));
      return new T.TubeGeometry(curve, segments, radius, 8, false);
    })
  );
}

function button(add) {
  const disc = new T.Shape();
  disc.absarc(0, 0, 0.123, 0, 2 * Math.PI, false);
  for (const x of [-0.043, 0.043]) {
    for (const y of [-0.043, 0.043]) {
      const hole = new T.Path();
      hole.absarc(x, y, 0.019, 0, 2 * Math.PI, true);
      disc.holes.push(hole);
    }
  }
  const button = new T.ExtrudeGeometry(disc, {
    depth: 0.03,
    curveSegments: 18,
    bevelSize: 0.004,
    bevelThickness: 0.005,
    bevelSegments: 3,
  });
  add(button, 0x74442d, 0.41);
  add(new T.TorusGeometry(0.119, 0.014, 12, 56).translate(0, 0, 0.038), 0x925431, 0.31);
  const cross = [-1, 1].map((s) => [
    [-0.043, -s * 0.043, 0.012],
    [-0.04, -s * 0.04, 0.043],
    [0, 0, s > 0 ? 0.069 : 0.047],
    [0.04, s * 0.04, 0.043],
    [0.043, s * 0.043, 0.012],
  ]);
  add(sewing(cross, 0.01, 24), 0xffe6b2);
}

function heartPath() {
  const edge = new T.Shape();
  edge.moveTo(0, 0.088);
  edge.bezierCurveTo(0.052, 0.183, 0.157, 0.137, 0.157, 0.054);
  edge.bezierCurveTo(0.157, -0.029, 0.085, -0.079, 0, -0.141);
  edge.bezierCurveTo(-0.085, -0.079, -0.157, -0.029, -0.157, 0.054);
  edge.bezierCurveTo(-0.157, 0.137, -0.052, 0.183, 0, 0.088);
  return edge;
}

function heart(add) {
  const edge = heartPath();
  const felt = new T.ExtrudeGeometry(edge, {
    depth: 0.019,
    bevelThickness: 0.009,
    bevelSize: 0.008,
    bevelSegments: 3,
    curveSegments: 20,
  });
  add(felt, 0xe95453);
  const row = Array.from({ length: 18 }, (_, i) =>
    [0, 0.32, 0.64].map((t) => {
      const p = edge.getPointAt((i + 0.18 + t) / 18);
      return [p.x * 0.825, p.y * 0.825, t === 0.32 ? 0.033 : 0.025];
    })
  );
  add(sewing(row, 0.0054, 6), 0xffdfb7);
}

const sides = [-1, 1];
function oval(rx, ry, rz, x, y, z, angle = 0) {
  const fine = Math.max(rx, ry, rz) >= 0.025;
  return new T.SphereGeometry(1, fine ? 20 : 10, fine ? 12 : 6)
    .scale(rx, ry, rz)
    .rotateZ(angle)
    .translate(x, y, z);
}

// Roll the edge of a cut felt shape under the face of the patch.
function felt(shape, depth, bevel) {
  return new T.ExtrudeGeometry(shape, {
    depth,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 6,
  });
}

function bow(add) {
  const tail = new T.Shape();
  tail.moveTo(-0.052, 0.024);
  tail.quadraticCurveTo(-0.096, -0.072, -0.212, -0.121);
  tail.lineTo(-0.151, -0.131);
  tail.lineTo(-0.142, -0.18);
  tail.quadraticCurveTo(-0.036, -0.131, 0.019, -0.014);
  tail.closePath();
  const strip = felt(tail, 0.018, 0.007);
  add([strip, strip.clone().rotateY(Math.PI).translate(0, 0, 0.018)], 0xc52b4a);
  // Pinch the satin at the knot, keeping a pleat down the center of each loop.
  const loop = new T.SphereGeometry(1, 40, 30);
  const p = loop.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = (1 + p.getX(i)) / 2,
      y = p.getY(i),
      z = p.getZ(i);
    const fold = 0.041 * Math.exp(-18 * y * y) * (1 - t);
    p.setXYZ(i, 0.028 + 0.266 * t, 0.012 + 0.039 * t + (0.046 + 0.156 * t) * y, 0.071 + (0.064 - fold) * z);
  }
  loop.computeVertexNormals();
  add([loop, loop.clone().rotateY(Math.PI).translate(0, 0, 0.142)], 0xea4262, 0.56);
  add(oval(0.067, 0.092, 0.075, 0, 0.013, 0.082), 0xfa748c, 0.58);
}

function flower(add) {
  const petals = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return oval(0.056, 0.106, 0.049, 0, 0.11, 0.032).rotateZ(a);
  });
  add(petals, 0xfffdf1);
  add(oval(0.094, 0.094, 0.063, 0, 0, 0.079), 0xffb327);
  add(
    Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5;
      return oval(0.01, 0.01, 0.01, 0.064 * Math.cos(a), 0.064 * Math.sin(a), 0.124);
    }),
    0xffdb65
  );
}

function star(add) {
  const edge = new T.Shape();
  const corners = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI * i) / 5,
      r = i % 2 ? 0.122 : 0.224;
    return new T.Vector2(Math.sin(a) * r, Math.cos(a) * r);
  });
  const mid = (i) => corners[i].clone().lerp(corners[(i + 1) % 10], 0.5);
  edge.moveTo(...mid(9));
  corners.forEach((c, i) => {
    const end = mid(i);
    edge.lineTo(...c.clone().lerp(mid((i + 9) % 10), 0.22));
    edge.quadraticCurveTo(...c, ...c.clone().lerp(end, 0.22));
    edge.lineTo(...end);
  });
  add(felt(edge, 0.028, 0.012), 0xffae29);
  const thread = Array.from({ length: 23 }, (_, i) =>
    [0, 0.33, 0.66].map((t) => {
      const p = edge.getPointAt((i + t) / 23);
      return [p.x * 0.86, p.y * 0.86, t === 0.33 ? 0.047 : 0.037];
    })
  );
  add(sewing(thread, 0.006, 6), 0xfff0b2);
}

function crown(add) {
  const edge = new T.Shape();
  edge.moveTo(-0.179, -0.131);
  edge.lineTo(-0.242, 0.1);
  edge.quadraticCurveTo(-0.107, -0.072, 0, 0.164);
  edge.quadraticCurveTo(0.107, -0.072, 0.242, 0.1);
  edge.lineTo(0.179, -0.131);
  edge.quadraticCurveTo(0, -0.177, -0.179, -0.131);
  add(felt(edge, 0.03, 0.018), 0xffba33);
  add(
    [
      oval(0.034, 0.034, 0.043, 0, 0.159, 0.021),
      ...sides.map((s) => oval(0.033, 0.033, 0.04, s * 0.237, 0.099, 0.021)),
    ],
    0xffd776,
    0.39
  );
  add(
    sewing(
      [
        [
          [-0.18, -0.089, 0.044],
          [0, -0.11, 0.052],
          [0.18, -0.089, 0.044],
        ],
      ],
      0.013,
      18
    ),
    0xffefbb
  );
  add(oval(0.042, 0.059, 0.022, 0, -0.016, 0.051), 0xd92355, 0.27);
}

function sprout(add) {
  const stems = [
    [
      [0, -0.153, 0],
      [-0.017, -0.083, 0.038],
      [0, 0.007, 0.061],
    ],
  ];
  const veins = [];
  for (const s of sides) {
    const leaf = new T.SphereGeometry(1, 24, 16);
    const p = leaf.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const length = (1 + y) / 2;
      const tilt = s > 0 ? 0.143 : 0.102;
      p.setXYZ(
        i,
        0.24 * length,
        tilt * length - x * 0.076 * (1 - 0.58 * y * y),
        0.038 + z * 0.048 + 0.032 * x * x
      );
    }
    leaf.computeVertexNormals();
    if (s < 0) leaf.rotateY(Math.PI).translate(0, 0, 0.076);
    add(leaf, s > 0 ? 0x77c677 : 0x48af84);
    veins.push([
      [0, 0, 0.059],
      [0.088 * s, s > 0 ? 0.052 : 0.037, 0.088],
      [0.176 * s, s > 0 ? 0.105 : 0.075, 0.076],
    ]);
  }
  add(sewing(stems, 0.021, 16), 0x338462);
  add(sewing(veins, 0.007, 14), 0xcade83);
}

function cherry(add) {
  const stems = [
    [
      [-0.097, -0.052, 0.05],
      [-0.056, 0.072, 0.076],
      [-0.025, 0.153, 0.019],
    ],
    [
      [0.097, -0.07, 0.054],
      [0.067, 0.073, 0.076],
      [-0.025, 0.153, 0.019],
    ],
  ];
  add(sewing(stems, 0.014, 18), 0x437446);
  add(oval(0.087, 0.041, 0.032, -0.096, 0.14, 0.042, 0.18), 0x50ae72);
  add(
    sides.map((s) => oval(0.101, 0.103, 0.088, s * 0.097, -0.075 - 0.022 * s, 0.058)),
    0xdb2846,
    0.29
  );
  add(
    sides.map((s) => oval(0.019, 0.009, 0.01, s * 0.097 - 0.037, -0.029 - 0.022 * s, 0.129, 0.68)),
    0xffcebf,
    0.3
  );
}

function bandage(add) {
  const edge = new T.Shape();
  edge.absarc(-0.143, 0, 0.095, Math.PI / 2, (3 * Math.PI) / 2);
  edge.absarc(0.143, 0, 0.095, -Math.PI / 2, Math.PI / 2);
  edge.closePath();
  add(felt(edge, 0.017, 0.01), 0xf2ac7b);
  const gauze = new T.Shape();
  gauze.moveTo(-0.08, -0.064);
  gauze.lineTo(0.08, -0.064);
  gauze.lineTo(0.08, 0.064);
  gauze.lineTo(-0.08, 0.064);
  gauze.closePath();
  add(felt(gauze, 0.018, 0.014).translate(0, 0, 0.02), 0xffedd1);
  add(
    sides.flatMap((s) =>
      [-0.038, 0.038].flatMap((y) => [0.135, 0.19].map((x) => oval(0.011, 0.011, 0.003, x * s, y, 0.027)))
    ),
    0xba6f45
  );
  const seam = sides.flatMap((s) =>
    [-0.043, 0, 0.043].map((y) => [
      [s * 0.073, y - 0.014, 0.049],
      [s * 0.073, y, 0.058],
      [s * 0.073, y + 0.014, 0.049],
    ])
  );
  add(sewing(seam, 0.004, 6), 0xda8a5f);
  add(felt(heartPath(), 0.025, 0.009).scale(0.315, 0.315, 0.315).translate(0, 0, 0.053), 0xe74955);
}

function glasses(add) {
  const frame = combine(
    sides.map((s) => new T.TorusGeometry(0.198, 0.023, 10, 52).translate(0.355 * s, 0, 0.099))
  );
  // Alternating amber and cocoa inclusions in the acetate rims.
  const p = frame.attributes.position;
  const colors = [];
  const color = new T.Color(),
    chocolate = new T.Color(0x4a2519),
    amber = new T.Color(0xc47032);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const band = Math.sin(61 * x + 35 * y) + 0.6 * Math.sin(97 * y - 39 * z);
    color.lerpColors(chocolate, amber, T.MathUtils.smoothstep(band, 0.19, 1.4)).toArray(colors, i * 3);
  }
  frame.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  add(frame, 0xffffff, 0.28);
  const arms = sides.map((s) => [
    [0.547 * s, 0.056, 0.099],
    [0.562 * s, 0.052, 0.044],
    [0.551 * s, 0.035, -0.103],
  ]);
  const bridge = [
    [-0.163, 0.029, 0.099],
    [0, 0.075, 0.097],
    [0.163, 0.029, 0.099],
  ];
  // Stitch the bridge down even on a bulging face where the temples lift clear.
  const pads = sides.map((s) => [
    [0.081 * s, 0.062, 0.098],
    [0.078 * s, 0.056, 0.05],
    [0.089 * s, 0.05, -0.024],
  ]);
  add(sewing([bridge, ...arms, ...pads], 0.021, 20), 0x5f2d1a, 0.32);
  add(
    sides.map((s) => oval(0.015, 0.013, 0.012, s * 0.55, 0.041, 0.119)),
    0xffd18b,
    0.25
  );
}

const ornaments = { bow, flower, star, crown, sprout, cherry, bandage, glasses };

export function makeFeature(kind, controls) {
  if (!Object.hasOwn(featureSize, kind)) throw new RangeError('Unknown feature');
  const group = new T.Group();
  group.name = kind;
  const [w, h] = featureSize[kind];

  function add(geometry, color, roughness = 0.94) {
    if (Array.isArray(geometry)) geometry = combine(geometry);
    const material =
      roughness === 0
        ? new T.MeshBasicMaterial({ color })
        : new T.MeshStandardMaterial({ color, roughness, vertexColors: geometry.hasAttribute('color') });
    group.add(new T.Mesh(geometry, followCloth(material, controls)));
  }
  function bead(x, y, z, rx, ry, rz, color, roughness) {
    add(new T.SphereGeometry(1, 32, 18).scale(rx, ry, rz).translate(x, y, z), color, roughness);
  }

  if (kind === 'eye') {
    bead(0, 0, 0.009, w, h, 0.082, 0x371f18, 0.29);
    bead(0, 0.013, 0.02, 0.109, 0.108, 0.082, 0x130f10, 0.23);
    bead(-0.04, 0.053, 0.09, 0.025, 0.026, 0.011, 0xfffef8, 0);
    bead(0.038, 0.017, 0.098, 0.01, 0.01, 0.005, 0xfff9f4, 0);
  } else if (kind === 'button') {
    button(add);
  } else if (kind === 'nose') {
    // The profile widens above the equator. Fine raised ribs mimic satin stitch.
    const nose = new T.SphereGeometry(1, 80, 48);
    const p = nose.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const rib = Math.cos(10 * Math.PI * x);
      p.setXYZ(i, w * x * (0.88 + 0.56 * y), h * y, 0.014 + z * (0.063 + 0.0017 * rib));
    }
    nose.computeVertexNormals();
    add(nose, 0xef8c81, 0.68);
  } else if (kind === 'blush') {
    bead(0, 0, 0.007, w, h, 0.03, 0xfc9594);
    const marks = [-0.062, 0, 0.062].map((x) => [
      [x - 0.013, -0.028, 0.022],
      [x, 0, 0.04 - 0.08 * Math.abs(x)],
      [x + 0.013, 0.028, 0.022],
    ]);
    add(sewing(marks, 0.008, 10), 0xffd1b8);
  } else if (kind === 'heart') {
    heart(add);
  } else if (Object.hasOwn(ornaments, kind)) {
    ornaments[kind](add);
  } else {
    // Round the tips back into the cloth at both ends of the embroidered line.
    const line = stitches[kind].map(([x, y]) => [x, y, 0.028]);
    const [x, y] = line[0];
    line.unshift([x, y, -0.007]);
    line.push([-x, y, -0.007]);
    add(sewing([line], kind === 'wink' ? 0.022 : 0.018, 48), 0x4f281e);
  }
  return group;
}
