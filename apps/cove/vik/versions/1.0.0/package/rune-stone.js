import * as T from './three.js';
import { Batch } from './village.js';
import { cel } from './cel.js';

const { PI, sin, hypot } = Math;
const quarter = PI / 2,
  sides = [-1, 1];
const charcoal = 0x192334,
  basalt = 0x36485a,
  slate = 0x536775,
  lip = 0x82949a;
const bronze = 0x82432a,
  honey = 0xcd8035,
  gold = 0xf4bb57,
  wax = 0xffe194;
const octagon = new T.CylinderGeometry(1, 1, 1, 8).rotateY(PI / 8);
const coin = new T.CylinderGeometry(1, 1, 1, 16).rotateY(PI / 16);
const taper = new T.CylinderGeometry(0.65, 1, 1, 8).rotateY(PI / 8);
const gem = new T.OctahedronGeometry(1);
const finish = cel(new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }));

function ring(b, y, radius, depth, tint, form = octagon) {
  b.add(form, 0, y, 0, radius, depth, radius, tint);
}

function stitch(b, x, y, u, v, z, width, colour) {
  b.box(
    (x + u) / 2,
    (y + v) / 2,
    z,
    hypot(u - x, v - y) + 0.005,
    width,
    0.013,
    colour,
    0,
    Math.atan2(v - y, u - x),
  );
}

// A knot of two folded ribbons, stepped over one another at the crossing.
function knot(b, z, y) {
  for (const s of sides) {
    const end = 0.142 * s;
    stitch(b, -0.058 * s, y - 0.046, end, y + 0.045, z, 0.032, bronze);
    stitch(b, -0.058 * s, y - 0.041, end, y + 0.045, z + 0.01, 0.017, gold);
    stitch(b, end, y + 0.045, 0.098 * s, y - 0.043, z + 0.005, 0.019, honey);
    stitch(b, 0.098 * s, y - 0.043, 0.044 * s, y - 0.011, z + 0.014, 0.016, wax);
  }
  b.add(gem, 0, y + 0.015, z + 0.025, 0.026, 0.034, 0.017, wax);
}

function plinth(b, light, order) {
  const shoulder = order ? 1.21 : 0.822;
  // The buried skirt continues down sloping meadow and ice.
  ring(b, -0.119, 0.53, 0.5, basalt);
  ring(b, 0.12, 0.559, 0.135, slate);
  ring(b, 0.188, 0.554, 0.028, lip);
  ring(b, 0.215, 0.518, 0.046, charcoal);
  ring(b, 0.26, 0.502, 0.056, honey);
  ring(b, 0.29, 0.499, 0.021, gold);
  ring(b, 0.343, 0.485, 0.095, basalt);
  ring(b, 0.41, 0.471, 0.052, slate);
  ring(b, 0.454, 0.444, 0.042, charcoal);
  ring(light, 0.454, 0.446, 0.017, 0xababab);
  ring(b, (0.47 + shoulder) / 2, 0.428, shoulder - 0.47, basalt);
  ring(b, shoulder, 0.454, 0.06, charcoal);
  ring(b, shoulder + 0.039, 0.466, 0.026, gold);
  ring(b, shoulder + 0.123, 0.491, 0.148, slate);
  ring(b, shoulder + 0.203, 0.5, 0.025, bronze);
  ring(b, shoulder + 0.222, 0.502, 0.018, wax);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    b.at(0, 0, 0, a, () => {
      b.box(0, 0.345, 0.449, 0.186, 0.077, 0.013, charcoal);
      b.box(0, 0.344, 0.455, 0.129, 0.024, 0.014, i % 2 ? honey : gold);
      b.add(gem, 0, 0.345, 0.461, 0.033, 0.041, 0.025, bronze);
      b.add(gem, 0, 0.345, 0.479, 0.021, 0.026, 0.018, wax);
      if (i % 2) {
        const mid = (0.45 + shoulder) / 2;
        b.box(0, mid, 0.403, 0.233, shoulder - 0.43, 0.066, slate);
        b.box(0, mid, 0.44, 0.142, shoulder - 0.49, 0.02, basalt);
        b.box(0, mid, 0.455, 0.047, shoulder - 0.556, 0.013, charcoal);
        b.box(0, mid, 0.463, 0.019, shoulder - 0.562, 0.01, honey);
        for (const s of sides) b.box(0.099 * s, mid, 0.442, 0.021, shoulder - 0.455, 0.013, lip);
        b.box(0, shoulder + 0.121, 0.458, 0.12, 0.145, 0.035, basalt);
        b.add(gem, 0, shoulder + 0.12, 0.489, 0.053, 0.065, 0.026, honey);
        b.add(gem, 0, shoulder + 0.12, 0.504, 0.026, 0.033, 0.02, wax);
      } else {
        b.box(0, shoulder + 0.125, 0.455, 0.34, 0.145, 0.012, charcoal);
        knot(b, 0.464, shoulder + 0.125);
      }
    });
  }
}

function marker(b, light, index) {
  ring(b, 1.48, 0.478, 0.079, basalt);
  ring(b, 1.565, 0.477, 0.101, slate, taper);
  ring(b, 1.62, 0.3, 0.031, lip);
  ring(b, 1.65, 0.205, 0.04, bronze);
  ring(b, 1.675, 0.177, 0.026, gold);
  ring(light, 1.706, 0.145, 0.05, 0xbababa, taper);
  light.add(gem, 0, 1.715, 0, 0.117, 0.072, 0.117, 0xffffff);
  for (let i = 0; i < 4; i++) {
    for (const batch of [b, light])
      batch.at(0, 0, 0, i * quarter, () => {
        if (batch === b) {
          b.box(0, 0.826, 0.396, 0.341, 0.69, 0.035, charcoal);
          for (const s of sides) {
            b.box(0.16 * s, 0.826, 0.416, 0.015, 0.69, 0.014, honey);
            b.box(0, 0.826 + 0.334 * s, 0.416, 0.303, 0.014, 0.014, bronze);
          }
        }
        // Repeating the same row of faceted stars on all four faces lets
        // the player read the count from either direction around the hill.
        for (let n = 0; n <= index; n++) {
          const y = 0.825 + (n - index * 0.5) * 0.232;
          if (batch === b) {
            b.add(gem, 0, y, 0.422, 0.136, 0.116, 0.016, bronze);
            b.add(gem, 0, y, 0.428, 0.123, 0.106, 0.017, wax);
            b.add(gem, 0, y, 0.434, 0.096, 0.088, 0.019, charcoal);
          } else {
            light.add(gem, 0, y, 0.447, 0.085, 0.082, 0.018, 0xa3a3a3);
            light.add(gem, 0, y, 0.456, 0.051, 0.086, 0.019, 0xffffff);
            light.add(gem, 0, y, 0.455, 0.091, 0.038, 0.021, 0xffffff);
            b.add(gem, -0.013, y + 0.019, 0.473, 0.017, 0.031, 0.006, 0xffffcc);
          }
        }
      });
  }
}

// Top and bottom contours follow the arrowhead, so its width reads in
// silhouette from above while the raised spine stays visible from the side.
function blade(points) {
  const path = new T.Shape(points.map(([x, z]) => new T.Vector2(x, z)));
  return new T.ExtrudeGeometry(path, { depth: 1, bevelEnabled: false }).rotateX(PI / 2);
}
const head = blade([
  [0, 0.663],
  [0.336, 0.026],
  [0.085, 0.111],
  [0, 0.044],
  [-0.085, 0.111],
  [-0.336, 0.026],
]);
const fletching = blade([
  [-0.204, -0.529],
  [-0.043, -0.387],
  [0.043, -0.387],
  [0.204, -0.529],
  [0.163, -0.267],
  [0, -0.128],
  [-0.163, -0.267],
]);
function compass(base, light) {
  ring(base, 1.086, 0.538, 0.083, basalt, coin);
  ring(base, 1.129, 0.545, 0.017, gold, coin);
  ring(base, 1.143, 0.5, 0.019, charcoal, coin);
  ring(base, 1.161, 0.33, 0.017, honey, coin);
  ring(base, 1.174, 0.312, 0.015, slate, coin);
  for (let i = 0; i < 16; i++) {
    base.at(0, 0, 0, (i * PI) / 8, () => {
      base.box(0, 1.16, 0.413, i % 4 ? 0.019 : 0.052, 0.014, i % 4 ? 0.075 : 0.137, i % 4 ? honey : wax);
    });
  }
  for (let i = 0; i < 4; i++) {
    // A small gilded vane repeats the same form on the foot.
    base.at(0, 0, 0, i * quarter, () => {
      base.box(0, 0.632, 0.396, 0.335, 0.27, 0.013, charcoal);
      for (const s of sides) {
        stitch(base, 0.031 * s, 0.709, 0.131 * s, 0.588, 0.406, 0.036, bronze);
        stitch(base, 0.03 * s, 0.716, 0.134 * s, 0.598, 0.418, 0.019, wax);
        stitch(base, 0.131 * s, 0.598, 0.082 * s, 0.609, 0.419, 0.017, gold);
      }
      stitch(base, 0, 0.735, 0, 0.53, 0.41, 0.025, gold);
    });
    light.at(0, 0, 0, i * quarter, () => light.add(gem, 0, 0.63, 0.423, 0.036, 0.083, 0.023, 0xffffff));
  }
  ring(base, 1.202, 0.159, 0.07, bronze, coin);
  ring(light, 1.232, 0.166, 0.035, 0xeeeeee, coin);
  const vane = new Batch(),
    stones = new Batch();
  vane.box(0, 1.302, -0.111, 0.122, 0.112, 0.707, bronze);
  vane.box(0, 1.338, -0.109, 0.086, 0.065, 0.704, wax);
  vane.add(fletching, 0, 1.354, 0, 1, 0.093, 1, bronze);
  vane.add(fletching, 0, 1.366, -0.036, 0.91, 0.022, 0.88, 0xae3721);
  vane.add(fletching, 0, 1.379, -0.106, 0.703, 0.018, 0.7, 0xef5721);
  for (const [w, y, depth, c] of [
    [1, 1.336, 0.097, bronze],
    [1, 1.36, 0.046, gold],
    [0.915, 1.387, 0.026, wax],
    [0.79, 1.398, 0.016, bronze],
  ]) {
    vane.add(head, 0, y, 0.25 * (1 - w), w, depth, w, c);
  }
  stones.add(head, 0, 1.417, 0.085, 0.667, 0.022, 0.67, 0xeeeeee);
  stones.add(gem, 0, 1.411, 0.328, 0.093, 0.077, 0.186, 0xc3c3c3);
  stones.add(gem, 0, 1.462, 0.318, 0.05, 0.047, 0.109, 0xffffff);
  for (const s of sides) {
    // The gold chevrons on the vertical faces show the heading even
    // when a player stands below the stone and cannot see the dial.
    const bearing = s * Math.atan2(0.637, 0.336);
    vane.at(s * 0.168, 1.3, 0.345, bearing, () => {
      vane.box(0, 0, 0.001, 0.714, 0.115, 0.015, bronze);
      vane.box(0, 0.053, 0.01, 0.709, 0.012, 0.009, wax);
      vane.box(0, -0.054, 0.01, 0.709, 0.011, 0.009, gold);
      for (let k = -1; k <= 1; k++) {
        for (const j of sides) {
          const x = k * 0.165;
          stitch(vane, x + 0.038 * s, j * 0.043, x - 0.039 * s, 0, 0.011, 0.027, honey);
          stitch(vane, x + 0.039 * s, j * 0.035, x - 0.031 * s, 0, 0.018, 0.015, wax);
        }
      }
    });
  }
  ring(vane, 1.401, 0.14, 0.075, bronze);
  ring(vane, 1.439, 0.146, 0.027, gold);
  ring(vane, 1.457, 0.118, 0.017, charcoal);
  stones.add(gem, 0, 1.472, 0, 0.103, 0.085, 0.103, 0xffffff);
  return { vane, stones };
}

const amber = new T.Color(0xffbf23),
  sea = new T.Color(0x1cffe3),
  flare = new T.Color(0xffffc7),
  missed = new T.Color(0xff3529);
export function createStone(kind, index) {
  const root = new T.Group(),
    base = new Batch(),
    light = new Batch();
  const lit = new T.MeshBasicMaterial({ vertexColors: true });
  const order = kind === 'order';
  plinth(base, light, order);
  let rotor;
  if (order) marker(base, light, index);
  else {
    const { vane, stones } = compass(base, light);
    rotor = vane.mesh(finish);
    rotor.add(new T.Mesh(stones.geometry(), lit));
    root.add(rotor);
  }
  root.add(base.mesh(finish), new T.Mesh(light.geometry(), lit));
  let target,
    elapsed = 0,
    start;
  function update(value, dt, time, solved, feedback = 0) {
    if (rotor) {
      if (target === undefined) rotor.rotation.y = value * quarter;
      if (value !== target) {
        target = value;
        start = rotor.rotation.y;
        elapsed = 0;
      }
      elapsed = Math.min(1, elapsed + dt / 0.395);
      const delta = (target * quarter - start + PI * 4) % (2 * PI);
      rotor.rotation.y =
        elapsed === 1 ? target * quarter : start + delta * elapsed * elapsed * (3 - 2 * elapsed);
    }
    const correct = solved || (order ? value === 1 : value === 0);
    lit.color.copy(correct ? sea : amber).multiplyScalar(1.17 + 0.14 * sin(time * 3.6 + index));
    lit.color.lerp(feedback < 0 ? missed : flare, Math.min(1, Math.abs(feedback)));
  }
  return { root, update };
}
