import * as T from './three.js';
import { Batch } from './village.js';
import { cel } from './cel.js';
import { cloudLight } from './landscape.js';
import { randomStream } from './valley.js';

const { sin, cos, PI, min, max } = Math;
const sides = [-1, 1];
const basalt = [0x52617a, 0x5e7280, 0x506074, 0x596679, 0x687889];
const limestone = [0xc7ba9e, 0xd1c9b0, 0xb2ab99, 0xc2b9a5, 0xbcae96];
const shadow = 0x333d52,
  slate = 0x47556a,
  patina = 0x387675,
  copper = 0xbb7941,
  gold = 0xffcc76;
const chips = new T.IcosahedronGeometry(1);
const ring = new T.TorusGeometry(1, 0.085, 4, 16);
const leaf = new T.OctahedronGeometry(1);

// Cut the corners individually. Narrow chamfers catch the sky, and the
// inset lower lip leaves a dark joint even in flat light.
function stone(outline, bevel, taper) {
  const xyz = [],
    uv = [],
    indices = [],
    n = outline.length;
  for (const [layer, scale] of [
    [0, 0.93],
    [bevel, 1],
    [1 - bevel, taper],
    [1, taper - 0.09],
  ]) {
    const base = xyz.length / 3;
    outline.forEach(([x, z, fault = 0], i) => {
      xyz.push(x * scale, layer * (1 + fault), z * scale);
      uv.push(i / n, layer);
      const a = base + i,
        b = base + ((i + 1) % n);
      if (base) indices.push(a - n, a, b, a - n, b, b - n);
    });
  }
  const last = 3 * n;
  for (let i = 1; i < n - 1; i++) indices.push(0, i, i + 1, last, last + i + 1, last + i);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
const block = stone(
  [
    [0.7, 1],
    [-0.61, 1],
    [-1, 0.68],
    [-1, -0.82],
    [-0.74, -1],
    [0.69, -1],
    [1, -0.66],
    [1, 0.73],
  ],
  0.105,
  0.99,
);
const column = stone(
  [
    [0.52, 1],
    [-0.52, 1],
    [-1, 0.52],
    [-1, -0.52],
    [-0.52, -1],
    [0.52, -1],
    [1, -0.52],
    [1, 0.52],
  ],
  0.052,
  0.975,
);
const split = stone(
  [
    [0.46, 1, -0.33],
    [-0.76, 1, -0.08],
    [-1, 0.34],
    [-1, -0.44, -0.04],
    [-0.67, -1, -0.19],
    [0.5, -1, -0.14],
    [1, -0.6, -0.38],
    [1, 0.55, -0.24],
  ],
  0.075,
  0.94,
);
const crag = stone(
  [
    [0.49, 1],
    [-0.39, 1],
    [-0.79, 0.63],
    [-1, -0.04],
    [-0.69, -0.71],
    [-0.27, -1],
    [0.48, -0.86],
    [0.86, -0.51],
    [0.96, 0.22],
  ],
  0.047,
  0.968,
);
const flake = stone(
  [
    [0.34, 0.98, -0.27],
    [-0.45, 0.83, -0.14],
    [-1, 0.01, -0.11],
    [-0.4, -0.98],
    [0.53, -0.95, -0.05],
    [0.92, -0.09, -0.18],
  ],
  0.069,
  0.73,
);

// Keep one shaded mesh per island. Use the same world noise and cloud
// shadows as the hills, so salt flecks stay fixed as the light moves.
function finish(group, batch, shared, name) {
  const paint = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  paint.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
      #include <color_fragment>
      vec3 rockPoint=cameraPosition-vViewPosition*mat3(viewMatrix);
      vec2 strata=rockPoint.xz+rockPoint.y*vec2(.46,1.51);
      float wash=n(strata*1.6)+.36*n(strata*7.6);
      float salt=smoothstep(.8,.9,n(strata*31.)+.19*wash);
      float tint=.92+.14*smoothstep(.47,.56,wash)-.16*smoothstep(.91,1.,wash);
      diffuseColor.rgb*=mix(1.,tint+.13*salt,1.-smoothstep(38.,106.,vViewPosition.z));
    `,
    );
  };
  cel(paint);
  cloudLight(paint, shared);
  const mesh = batch.mesh(paint);
  mesh.name = name;
  group.add(mesh);
}

// Small ledges of cushion moss with strands hanging over the broken lip.
function lichen(b, rng, x, y, z, size) {
  const r = size;
  for (let i = -1; i <= 1; i++) {
    const w = r * (0.65 + rng() * 0.31),
      u = x + i * r * 0.61;
    b.add(chips, u, y - 0.04, z, w, 0.09 + r * 0.14, w * 0.81, i === 0 ? 0x96a84a : 0x728440);
    if (i === 1) continue;
    const h = r * (0.57 + rng() * 1.18);
    b.add(leaf, u, y - h * 0.42, z + w * 0.57, 0.09 * r, h * 0.63, 0.084, 0x647535, 0, (rng() - 0.5) * 0.28);
  }
}

// A compass rose set into a weathered copper bezel.
function rose(b, y, z, r) {
  b.add(leaf, 0, y, z, r * 1.4, r * 1.4, 0.055, shadow, 0, PI / 4);
  b.add(ring, 0, y, z + 0.06, r, r, r, copper);
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4,
      len = r * (j % 2 ? 0.44 : 0.75);
    b.add(
      leaf,
      -sin(a) * len * 0.56,
      y + cos(a) * len * 0.56,
      z + 0.131,
      r * 0.143,
      len * 0.55,
      0.071,
      j % 2 ? 0x8bc6ae : gold,
      0,
      a,
    );
  }
  b.add(chips, 0, y, z + 0.21, r * 0.21, r * 0.21, 0.108, patina);
}

function footing(height, x, z, r) {
  let y = height(x, z);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    y = min(y, height(x + r * cos(a), z + r * sin(a)));
  }
  return y - 0.26;
}

// The spiral is made of split basalt. Its landward faces carry remnants
// of a copper measuring scale. Only every third pillar retains its bezel.
export function seaSteps(group, shared, height, piers) {
  const b = new Batch(),
    rng = randomStream(6931);
  b.shade = (_, n, v) => 0.74 + 0.26 * v;
  piers.forEach(({ x, z, h, a }, j) => {
    const y = height(x, z),
      base = footing(height, x, z, 2.9);
    const crown = y + h,
      cap = min(1.38 + 1.87 * rng(), h * 0.46);
    b.at(x, 0, z, -a - PI / 2, () => {
      const courses = max(1, Math.ceil((crown - cap - base) / 2.7));
      const step = (crown - cap - base) / courses;
      for (let k = 0; k < courses; k++) {
        const r = 2.21 - (0.24 * k) / courses + 0.13 * rng();
        b.add(
          crag,
          0,
          base + k * step - 0.05,
          0,
          r,
          step + 0.066,
          r,
          basalt[(j + 2 * k) % 5],
          0,
          0,
          0.045 * (rng() - 0.5),
        );
      }
      // A narrower secondary face terminates below the cut, like a
      // flake broken away along the vertical grain.
      for (const side of sides) {
        const rise = (crown - base) * (0.63 + 0.34 * rng());
        b.add(flake, side * 1.53, base, 1.49, 0.74, rise, 1.05, basalt[(j + 3) % 5], 0, 0, 0.19 * side);
        b.add(flake, side * 2.04, base, -0.71, 0.58, rise * 0.87, 0.85, basalt[(j + 1) % 5]);
        b.add(flake, side * 1.12, base, -1.73, 0.89, rise * 0.96, 0.96, basalt[(j + 2) % 5]);
        const toe = y + 0.47 + rng() * 0.85;
        b.add(flake, side * 1.14, base, 1.86, 0.68, toe - base, 0.79, basalt[(j + 2) % 5]);
      }
      b.add(
        split,
        0,
        crown - cap - 0.06,
        0,
        2.03,
        cap + 0.14,
        2.04,
        basalt[(j + 4) % 5],
        0,
        0,
        j % 2 ? PI : 0,
      );
      lichen(b, rng, -0.59, crown - cap * 0.19, 1.65, 0.69);
      const crest = cos(j * 2.4);
      b.add(
        chips,
        crest * 0.49,
        crown - cap * 0.18 + 0.074,
        0.57,
        1.43,
        0.27,
        1.18,
        j % 3 ? 0x809643 : 0xa5ab58,
      );
      if (h < 3.6) return;
      const top = crown - cap - 0.24;
      if (j % 3 === 0) {
        b.add(column, 0, top - 0.24, 0, 2.38, 0.31, 2.37, shadow);
        b.add(column, 0, top - 0.135, 0, 2.39, 0.086, 2.38, copper);
        b.box(0, top - 1, 2.168, 1.15, 2.09, 0.43, shadow);
        rose(b, top - 0.86, 2.4, 0.49);
        for (let i = 0; i < 5; i++)
          b.box(0, top - 1.51 - 0.09 * i, 2.41, i % 2 ? 0.22 : 0.43, 0.036, 0.061, gold);
      }
    });
  });
  finish(group, b, shared, 'The Steps');
}

// Mirrored lengths of inlaid braid meet at a raised copper rivet.
function braid(b, y, z) {
  for (const side of sides) {
    for (let j = 0; j < 6; j++) {
      const x = -2.7 + j * 0.9,
        dy = side * (j % 2 ? 0.23 : -0.23);
      b.beam([x, y + dy, z], [x + 0.9, y - dy, z], 0.059, 0.094, (j + (side + 1) / 2) % 2 ? gold : 0xb7844b);
    }
  }
  for (let j = -2; j <= 2; j++) b.add(leaf, 0.9 * j, y, z + 0.041, 0.13, 0.15, 0.073, 0x89c8bd);
}

// A cracked section of arch springs from each capital. Its stonework
// stops at a break rather than bridging over a missing support.
function span(b, rng, x, y, z) {
  b.at(x, y, z, -PI / 2, () => {
    for (const d of sides) {
      b.add(block, d * 2.32, -0.66, 0, 1.09, 0.86, 1.11, slate);
      b.beam([d * 2.94, -1.86, 0], [d * 1.03, -0.26, 0], 1.38, 0.51, 0xb3a88e);
      b.beam([d * 2.95, -1.59, 0], [d * 1.08, -0.17, 0], 1.47, 0.13, 0x826453);
    }
    b.add(block, 0, -0.28, 0, 3.32, 0.28, 1.19, shadow);
    b.add(block, 0, -0.03, 0, 3.89, 0.84, 1.08, patina);
    b.add(block, 0, 0.76, 0, 3.45, 0.173, 1.17, copper);
    for (let k = -2; k <= 2; k++) {
      const h = 0.31 + rng() * 0.31;
      b.add(block, k * 1.29, 0.9, 0, 0.645, h, 1.25, limestone[k + 2]);
    }
    for (const d of sides)
      b.at(0, 0, 0, d === 1 ? 0 : PI, () => {
        braid(b, 0.36, 1.108);
        lichen(b, rng, 0.41, 0.936, 1.18, 0.36);
      });
  });
}

function crown(b, h) {
  b.add(block, 0, h - 0.52, 0, 1.21, 0.32, 1.21, slate);
  b.add(block, 0, h - 0.24, 0, 1.43, 0.41, 1.43, 0xdbcaaa);
  b.add(block, 0, h + 0.1, 0, 1.51, 0.2, 1.51, copper);
  // Upturned finials follow the lines of the prows in the harbour.
  for (const s of sides) {
    b.beam([s * 0.61, h + 0.35, 0], [s * 1.21, h + 0.91, 0], 0.54, 0.41, patina);
    b.beam([s * 1.18, h + 0.89, 0], [s * 1.39, h + 1.71, 0], 0.39, 0.28, patina);
    b.add(leaf, s * 1.39, h + 1.67, 0, 0.185, 0.42, 0.24, gold, 0, -s * 0.25);
  }
  b.add(block, 0, h + 0.22, 0, 1.04, 0.45, 1.12, shadow);
  b.box(0, h + 0.84, 0, 1.46, 1.46, 0.29, slate, 0, PI / 4);
  for (const side of sides) b.at(0, 0, 0, side === 1 ? 0 : PI, () => rose(b, h + 0.84, 0.17, 0.68));
}

export function sunkenHall(group, shared, height, piers) {
  const b = new Batch(),
    rng = randomStream(8409);
  b.shade = (_, n, v) => 0.78 + 0.22 * v;
  for (const [i, { x, z, h, size, intact }] of piers.entries()) {
    const base = footing(height, x, z, 1.84);
    const top = h + size,
      neck = top - (intact ? 0.99 : 1.17);
    b.at(x, 0, z, PI / 2, () => {
      b.add(block, 0, base, 0, 1.29, h + 0.2 - base, 1.29, slate);
      b.add(block, 0, h + 0.12, 0, 1.24, 0.32, 1.24, 0xbaa786);
      b.add(block, 0, h + 0.41, 0, 1.14, 0.24, 1.14, patina);
      b.add(block, 0, h + 0.6, 0, 1.125, 0.099, 1.125, copper);
      const count = Math.ceil((neck - h - 0.62) / 1.27);
      const step = (neck - h - 0.62) / count;
      for (let j = 0; j < count; j++) {
        const y = h + 0.62 + j * step,
          r = 1.01 - (j * 0.2) / count;
        b.add(column, 0, y, 0, r, step + 0.012, r, limestone[(i + j) % 5]);
        if (j > 0) {
          const belt = j % 4 === 3;
          b.add(
            column,
            0,
            y - 0.068,
            0,
            r * (belt ? 1.12 : 0.971),
            0.138,
            r * (belt ? 1.12 : 0.971),
            belt ? patina : slate,
          );
          if (belt) b.add(column, 0, y - 0.019, 0, r * 1.127, 0.048, r * 1.127, copper);
        }
      }
      for (const d of sides)
        b.at(0, 0, 0, (d * PI) / 2, () => {
          const drop = 1.48 + 0.85 * rng();
          b.add(leaf, 0, h + drop * 0.5 + 0.68, 0.984, 0.305, drop * 0.62, 0.154, patina);
          for (const s of sides)
            b.beam([s * 0.31, h + 0.68, 1.018], [s * 0.083, h + drop, 1.04], 0.089, 0.063, copper);
          b.add(leaf, 0, h + 1.31, 1.112, 0.125, 0.272, 0.084, gold);
          lichen(b, rng, -0.57, h + 0.47, 1.06, 0.385);
        });
      for (const d of sides)
        b.at(0, 0, 0, d === 1 ? 0 : PI, () => {
          // Incised panel starts at hand height. Its forked stem and two
          // intertwined chevrons are repeated in the upper frieze.
          b.box(0, h + 1.81, 0.97, 0.63, 2.21, 0.142, slate);
          b.box(0, h + 1.81, 1.047, 0.514, 2.16, 0.044, 0x245756);
          for (const s of sides) {
            b.box(s * 0.293, h + 1.83, 1.061, 0.053, 2.22, 0.055, copper);
            for (let j = 0; j < 3; j++)
              b.beam(
                [s * 0.215, h + 1.31 + j * 0.29, 1.08],
                [0, h + 1.08 + j * 0.29, 1.08],
                0.048,
                0.051,
                0xe8bc78,
              );
          }
          b.box(0, h + 1.53, 1.088, 0.054, 1.3, 0.043, gold);
          rose(b, h + 2.52, 1.085, 0.265);
          lichen(b, rng, 0.6, h + 0.414, 1.137, 0.24);
        });
      b.add(column, 0, neck - 0.11, 0, 0.945, 0.21, 0.945, patina);
      b.add(column, 0, neck + 0.05, 0, 0.96, 0.101, 0.96, gold);
      if (intact) {
        b.add(column, 0, neck + 0.094, 0, 1.076, 0.42, 1.076, limestone[i % 5]);
        // Turn the end ornaments to face down the open aisle. Along
        // unbroken spans the cornice itself completes the capital.
        if (!piers[i - 2]?.intact || !piers[i + 2]?.intact) b.at(0, 0, 0, PI / 2, () => crown(b, top));
        else {
          b.add(block, 0, top - 0.52, 0, 1.34, 0.64, 1.34, slate);
          b.add(block, 0, top + 0.08, 0, 1.46, 0.215, 1.46, limestone[i % 5]);
        }
        lichen(b, rng, -0.71, top + 0.29, 1.32, 0.41);
      } else {
        b.add(split, 0, neck + 0.1, 0, 0.99, 1.17, 0.99, limestone[i % 5]);
        lichen(b, rng, -0.26, neck + 1.04, 0.8, 0.42);
      }
    });
    if (intact && piers[i + 2]?.intact) span(b, rng, x, top, z + 3.25);
  }
  finish(group, b, shared, 'Sunken Hall');
}
