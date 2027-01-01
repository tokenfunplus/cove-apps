import * as T from './three.js';
import { houses, havenPlots } from './cabin-layout.js';
import { huts } from './valley.js';
import { Batch } from './village.js';
import { cel } from './cel.js';

const { PI, sin, cos } = Math;
const enamel = { bakery: 0x9c3127, herbs: 0x115849, trade: 0x195468, inn: 0x273774 };
const cream = 0xffedb6,
  gold = 0xffbe51,
  copper = 0xb4672a,
  oak = 0x53291e;
const disk = new T.CylinderGeometry(1, 1, 1, 28).rotateX(PI / 2);
const face = new T.CircleGeometry(1, 28);
const petal = new T.CircleGeometry(1, 12);
const bead = new T.IcosahedronGeometry(1, 0);

// Work in the shopkeeper's view of the board, x across and y up. The
// gilding and the coloured relief sit proud of a bevelled wooden rim.
function badge(b, theme, radius, depth) {
  const s = radius;
  function oval(x, y, w, h, z, tint, turn = 0) {
    b.add(w > 0.6 ? face : petal, x * s, y * s, z + 0.004, w * s, h * s, 1, tint, 0, turn);
  }
  function nail(x, y, r, z, tint) {
    b.add(bead, x * s, y * s, z, r * s, r * s, 0.026, tint);
  }
  function bar(x, y, w, h, z, tint, turn = 0) {
    b.box(x * s, y * s, z, w * s, h * s, 0.012, tint, 0, turn);
  }
  function relief(fill, z, path) {
    const outline = new T.Shape();
    for (const [i, v] of path.entries()) {
      if (i === 0) outline.moveTo(...v);
      else if (v.length === 2) outline.lineTo(...v);
      else outline.quadraticCurveTo(...v);
    }
    const shape = new T.ShapeGeometry(outline, 6);
    b.add(shape, 0, 0, z, s, s, 1, fill);
    shape.dispose();
  }
  b.add(disk, 0, 0, -depth / 2, s, s, depth, oak);
  b.add(disk, 0, 0, 0.019, 0.962 * s, 0.962 * s, 0.048, copper);
  oval(0, 0, 0.914, 0.914, 0.048, gold);
  oval(0, 0, 0.86, 0.86, 0.058, oak);
  oval(0, 0, 0.825, 0.825, 0.068, enamel[theme]);
  for (let i = 0; i < 8; i++) {
    const x = 0.918 * cos((i * PI) / 4),
      y = 0.918 * sin((i * PI) / 4);
    nail(x, y, 0.045, 0.05, i % 2 ? copper : cream);
  }
  for (const side of [-1, 1]) {
    bar(side * 0.714, 0, 0.08, 0.08, 0.083, gold, PI / 4);
    bar(0, side * 0.71, 0.063, 0.063, 0.083, cream, PI / 4);
  }
  if (theme === 'bakery') {
    relief(cream, 0.083, [
      [-0.53, -0.14],
      [-0.64, 0.28, -0.12, 0.39],
      [0.44, 0.47, 0.54, 0.08],
      [0.66, -0.27, 0.25, -0.27],
      [-0.31, -0.32, -0.53, -0.14],
    ]);
    relief(gold, 0.091, [
      [-0.54, -0.1],
      [-0.11, 0.16, 0.54, 0.04],
      [0.61, -0.28, 0.08, -0.26],
      [-0.4, -0.33, -0.54, -0.1],
    ]);
    for (const x of [-0.28, 0, 0.28]) oval(x, 0.137 - Math.abs(x) * 0.11, 0.045, 0.15, 0.104, oak, 0.53);
    for (const side of [-1, 1]) {
      bar(side * 0.19, -0.445, 0.44, 0.03, 0.099, cream, 0.38 * side);
      for (let i = 1; i < 4; i++)
        oval(side * 0.128 * i, -0.559 + i * 0.047, 0.068, 0.035, 0.11, gold, -side * 0.33);
    }
  } else if (theme === 'herbs') {
    bar(0, -0.03, 0.05, 1.08, 0.092, cream);
    for (const side of [-1, 1]) {
      for (const i of [0, 1]) {
        const y = 0.202 - 0.399 * i;
        relief(i === 0 ? 0x9ac469 : 0x63ae63, 0.097, [
          [0, y - 0.19],
          [side * 0.089, y + 0.192, side * 0.496, y + 0.18],
          [side * 0.406, y - 0.193, 0, y - 0.19],
        ]);
        bar(0.215 * side, y - 0.031, 0.43, 0.03, 0.109, cream, side * 0.582);
      }
      nail(side * 0.15, 0.39, 0.087, 0.106, 0xe66752);
    }
    nail(0, 0.513, 0.104, 0.112, 0xffb792);
    nail(0, 0.35, 0.078, 0.119, gold);
  } else if (theme === 'trade') {
    relief(cream, 0.084, [
      [-0.53, 0.099],
      [0.53, 0.099],
      [0.34, -0.435],
      [-0.34, -0.435],
    ]);
    for (let i = -1; i <= 1; i++)
      oval(i * 0.24, 0.19, 0.156, 0.162, 0.087, [0xdf4a2d, 0xaddc63, gold][i + 1]);
    relief(gold, 0.103, [
      [-0.384, 0.071],
      [-0.2, 0.821, 0.184, 0.446],
      [0.321, 0.328, 0.384, 0.071],
      [0.281, 0.071],
      [0.102, 0.73, -0.271, 0.071],
    ]);
    bar(0, 0.068, 1.099, 0.088, 0.123, gold);
    for (let i = -2; i <= 2; i++) bar(i * 0.132, -0.185, 0.048, 0.342, 0.109, copper, -i * 0.094);
    for (let i = 0; i < 2; i++) bar(0, -0.117 - i * 0.148, 0.869 - i * 0.103, 0.033, 0.114, copper);
  } else {
    relief(gold, 0.09, [
      [0.27, 0.566],
      [0.124, 0.262, 0.495, 0.295],
      [0.338, 0.024, 0.104, 0.265],
      [-0.042, 0.463, 0.27, 0.566],
    ]);
    for (const [x, y] of [
      [-0.257, 0.426],
      [-0.09, 0.238],
    ])
      bar(x, y, 0.101, 0.101, 0.101, cream, PI / 4);
    oval(-0.241, -0.084, 0.13, 0.091, 0.085, cream);
    bar(0.172, -0.111, 0.515, 0.167, 0.089, 0xff9458);
    bar(0, -0.234, 1.025, 0.134, 0.103, cream);
    for (const k of [-1, 1]) {
      const h = k < 0 ? 0.666 : 0.451;
      bar(k * 0.475, h / 2 - 0.43, 0.092, h, 0.112, cream);
      nail(k * 0.475, h - 0.413, 0.072, 0.112, gold);
    }
  }
}

// Place the badges within the existing wall colliders. Alpine chalets have
// two entrances. Haven's narrow piers leave room on the door itself.
export function shopSigns(scene, height, shells) {
  const material = cel(new T.MeshLambertMaterial({ vertexColors: true }));
  for (const house of houses) {
    if (house.kind === 'home') continue;
    const b = new Batch();
    const north = house.north;
      const [cx, cz] = house.plot ?? (north ? havenPlots[house.id - huts.length] : huts[house.id]);
      const scale = north ? 1 : huts[house.id][3];
      const ground = height(cx, cz);
      house.doors.forEach((door, i) => {
        const x = north ? 0 : (i ? 1.89 : -1.57) * scale;
        const y = ground + (north ? 1.571 : 1.645 * scale);
        const z = north ? -0.827 : (i ? -0.134 : 0.03) * scale - 0.8;
        b.at(
          door.x + x * cos(door.yaw) + z * sin(door.yaw),
          y,
          door.z - x * sin(door.yaw) + z * cos(door.yaw),
          door.yaw,
          () => {
            badge(
              b,
              house.theme,
              north ? 0.462 : (i ? 0.453 : 0.555) * scale,
              north ? 0.143 : (i ? 0.176 : 0.351) * scale,
            );
          },
        );
      });
    const mesh = b.mesh(material);
    shells?.[house.id]?.push(mesh);
    mesh.castShadow = false;
    scene.add(mesh);
  }
}
