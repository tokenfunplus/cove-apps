import { huts } from './valley.js';
import { shoreHomes } from './skerries.js';

// The footprints also drive the placement of the exterior timber houses in Haven.
export const havenPlots = [
  [596, -1758, 0.126, 3.373, 3.9],
  [607, -1757, -0.074, 3.816, 4.213],
  [620, -1759, 0.017, 4.944, 5.552],
  [634, -1756, -0.222, 3.742, 4.087],
  [644, -1752, -0.817, 3.116, 3.476],
  [604, -1724, Math.PI + 0.276, 3.643, 4.976],
  [616, -1726, Math.PI - 0.04, 3.277, 3.796],
  [628, -1727, Math.PI + 0.196, 3.459, 4.324],
  [642, -1723, Math.PI + 0.69, 3.64, 3.934],
  [608, -1773, 0.173, 3.76, 3.924],
];
const local = (id, name) => ({ id, name, local: true });
const host = (id, name) => ({ id, name, local: false });
const households = [
  ['Dairy Farm', 'home', 'dairy', local(0, 'Sigrid'), local(1, 'Nils')],
  ['The Post Inn', 'inn', 'inn', host(3, 'Edda'), local(6, 'Anders')],
  ['The Loom House', 'home', 'weaving', host(5, 'Astrid')],
  ['Liv’s Herb Shop', 'shop', 'herbs', host(7, 'Solveig'), local(3, 'Liv')],
  ['Mill Lane Bakery', 'shop', 'bakery', host(1, 'Otto'), local(5, 'Maja')],
  ['Ivar’s Workshop', 'home', 'carpenter', local(4, 'Ivar')],
  ['East Pasture Farm', 'home', 'dairy', host(6, 'Bjørn')],
  ['South Road Store', 'shop', 'trade', host(4, 'Olav')],
  ['Net Loft', 'home', 'fishing', host(2, 'Finn')],
  ['Runa’s Cottage', 'home', 'weaving', local(7, 'Runa')],
  ['The Harbour Inn', 'inn', 'inn', host(5, 'Hanna')],
  ['Arne’s Cottage', 'home', 'fishing', local(8, 'Arne')],
  ['The Boatwright', 'home', 'carpenter', host(1, 'Erik')],
  ['Quayside Store', 'shop', 'trade', host(8, 'Knut')],
  ['Turf House', 'home', 'herbs', host(0, 'Inga')],
  ['The Blue House', 'home', 'weaving', host(7, 'Greta')],
  ['Harbour Bakery', 'shop', 'bakery', host(3, 'Agnes')],
  ['North Cottage', 'home', 'carpenter', host(6, 'Sven')],
  ['Icefield Hut', 'home', 'fishing', host(4, 'Tor')],
];
function doorway(x, z, yaw, offset, depth) {
  return {
    x: x + Math.cos(yaw) * offset + Math.sin(yaw) * depth,
    z: z + Math.cos(yaw) * depth - Math.sin(yaw) * offset,
    yaw,
  };
}
export const houses = households.map(([title, kind, theme, ...people], id) => {
  const north = id >= huts.length && id < huts.length + havenPlots.length;
  let doors;
  if (id < huts.length) {
    const [x, z, yaw, s] = huts[id];
    doors = [
      doorway(x, z, yaw, (id % 3 === 2 ? -1.11 : 0.84) * s, 3.86 * s + 0.8),
      doorway(x, z, yaw + Math.PI, -0.52 * s, 3.86 * s + 0.8),
    ];
  } else if (north) {
    const [x, z, yaw, , d] = havenPlots[id - huts.length];
    doors = [doorway(x, z, yaw, 0, d + 1.16)];
  } else doors = [doorway(114, -945.4, -1.14, 0, 3.04)];
  return { id, title, kind, theme, people, doors, north };
});

// Keep the existing house numbers, including the mountain hut, in old saves.
for (const { plot, title, kind, theme, id, name } of shoreHomes) {
  const [x, z, yaw, , depth] = plot;
  houses.push({
    id: houses.length,
    title,
    kind,
    theme,
    people: [host(id, name)],
    north: true,
    plot,
    doors: [doorway(x, z, yaw, 0, depth + 1.16)],
  });
}

const lofts = new Set([0, 1, 2, 4, 5, 7, 10, 12, 13, 15, 18]);
export const hasLoft = (house) => lofts.has(house.id);

// Positions are in room space. Handedness affects the side shelves and
// cook's station, while every other piece has its own footprint and angle.
const quarter = Math.PI / 2;
function piece(type, x, z, width, depth, angle = 0) {
  const sideways = Math.abs(angle) === quarter;
  return { type, x, z, angle, w: sideways ? depth : width, d: sideways ? width : depth };
}
const bunk = (x, z = -2.65, angle) => piece('bed', x, z, 1.37, 2.32, angle);
const divider = (x, z, length, angle = 0) => piece('screen', x, z, length, 0.23, angle);
const stall = (x, z) => piece('counter', x, z, 3.16, 0.83);
const builtIn = (x, z, length, angle = 0) => piece('shelves', x, z, length, 0.6, angle);
const work = (type, x, z, angle = 0) => piece(type, x, z, 1.88, 0.78, angle);
const across = Math.PI;

// The same plan supplies the render batches, the walking limits, the
// residents' routes and the contact shadows. Keep the street sill clear.
function plan(house, stoveX, x, z, angle, beds, counter, features) {
  const sign = -Math.sign(stoveX);
  const stove = piece('hearth', stoveX, -3.51, 2.1, 1.28);
  const table = piece('table', x, z, 1.92, 1.16, angle);
  const seats = [-1, 1].map((side) => {
    const edge = side * sign;
    const dx = angle ? 0 : edge,
      dz = angle ? -edge : 0;
    return { x: x + dx * 1.42, z: z + dz * 1.42, w: 0.54, d: 0.54, yaw: Math.atan2(-dx, dz) };
  });
  const obstacles = [
    piece('bench', -3.6, 3.828, 2.415, 0.492),
    piece('logs', -5.078 * sign, -0.537, 0.48, 1.32),
    piece('chest', 5.068 * sign, 0.714, 0.55, 1.48),
    ...features,
  ];
  if (!hasLoft(house)) obstacles.push(piece('cabinet', 5.094, 2.556, 0.6, 1.2));
  return { frontWindow: -3.6, sign, stove, table, beds, seats, counter, obstacles };
}

const designs = [
  // The farm's milk bench sits in front of the stove. A half-wall shelters the sleeping area.
  [
    -3.7,
    -0.1,
    -0.42,
    0,
    [bunk(4.37), bunk(2.84)],
    null,
    [work('dairy', -3.68, 1.29), divider(2, -2.93, 2.26, quarter), builtIn(-5.03, 2.78, 1.24, quarter)],
  ],
  // The post inn keeps a broad central aisle from reception to the curtained beds.
  [
    -3.66,
    0.64,
    -0.73,
    quarter,
    [bunk(4.37), bunk(2.74)],
    stall(-3.38, 1.16),
    [divider(1.84, -2.72, 2.22, quarter), builtIn(-5.04, 2.72, 1.4, quarter)],
  ],
  // Astrid's loom faces the morning light.
  [
    3.42,
    -0.85,
    0.05,
    0,
    [bunk(-3.9, -2.89, quarter)],
    null,
    [work('loom', 2.94, 0.49), divider(-2.33, -2.99, 2.14, quarter), builtIn(-4.86, 2.38, 1.41, quarter)],
  ],
  // Herb shop with a return at the end of the sales counter.
  [
    3.73,
    -0.43,
    -0.58,
    quarter,
    [bunk(-4.29), bunk(-2.78)],
    stall(3.26, 0.92),
    [work('herbs', 1.98, 2.54, -quarter), builtIn(-3.04, 1.27, 2.53), divider(-2.94, -1.17, 1.86)],
  ],
  // A short bakery queue on the left, a pastry table on the right.
  [
    -3.46,
    0.27,
    -0.69,
    0,
    [bunk(4.36), bunk(2.71)],
    stall(-3.39, 1.23),
    [work('flour', 3.09, 0.72), builtIn(-5.05, 2.71, 1.53, quarter)],
  ],
  // Joiner's bench runs down the centre of his half of the workshop.
  [
    3.67,
    -2.2,
    0.17,
    quarter,
    [bunk(-3.89, -2.71, quarter)],
    null,
    [
      work('tools', 1, -0.6, quarter),
      divider(-2.45, -2.74, 2.26, quarter),
      builtIn(3.39, 1.47, 2.47, across),
    ],
  ],
  // A long serving shelf separates the east farm parlour from the dairy.
  [
    -3.33,
    1.39,
    0.23,
    0,
    [bunk(4.24)],
    null,
    [
      work('dairy', -2.61, -0.27, quarter),
      builtIn(-4.94, 2.23, 1.71, quarter),
      divider(2.81, -2.96, 2.38, quarter),
      builtIn(2.97, 3.84, 2.63, across),
    ],
  ],
  // Traveller's supplies, displayed on both sides of a packing aisle.
  [
    -3.72,
    1.41,
    -0.52,
    quarter,
    [bunk(3.91, -2.84, -quarter)],
    stall(-3.09, 0.66),
    [
      work('trade', 3.27, 0.28, -quarter),
      builtIn(-4.98, 2.39, 1.95, quarter),
      divider(2.49, -2.9, 1.93, quarter),
    ],
  ],
  // The net maker works in a recessed bay.
  [
    3.37,
    1.28,
    -0.61,
    quarter,
    [bunk(-4.3)],
    null,
    [work('nets', -2.18, 0.05), divider(-0.93, -0.67, 2.13, quarter), builtIn(3.37, 3.79, 2.41, across)],
  ],
  // Runa opens her loom towards the front window.
  [
    -3.61,
    -1.14,
    0.49,
    0,
    [bunk(3.83, -2.73, -quarter)],
    null,
    [
      work('loom', 2.54, 1.87, across),
      builtIn(-5.02, 2.47, 1.78, quarter),
      divider(2.04, -2.72, 2.65, quarter),
    ],
  ],
  // Harbour inn, table in a booth between two side screens.
  [
    -3.52,
    1.12,
    0.13,
    0,
    [bunk(4.33), bunk(2.72)],
    stall(-3.42, 0.79),
    [divider(3.18, 0.19, 1.83, quarter), divider(1.92, -1.04, 2.07), builtIn(-5.01, 2.2, 1.83, quarter)],
  ],
  // Arne dries his catch above a work surface near the right-hand window.
  [
    3.67,
    -1.42,
    -0.16,
    quarter,
    [bunk(-3.94, -2.57, quarter)],
    null,
    [
      work('fish', 3.43, 1.6),
      builtIn(-4.91, 2.54, 1.65, quarter),
      divider(0.13, -0.45, 2.03, quarter),
      builtIn(3.1, 3.77, 2.51, across),
    ],
  ],
  // Boatwright's moulds and a long partition pierced by open rails.
  [
    -3.45,
    -1.57,
    -0.17,
    quarter,
    [bunk(4.29)],
    null,
    [
      work('skiff', 2.08, -0.51),
      divider(0.53, -1.02, 2.89, quarter),
      builtIn(-4.96, 2.58, 1.85, quarter),
      builtIn(2.64, -3.85, 1.29),
    ],
  ],
  // Back-to-back market stalls provide two different display heights.
  [
    -3.57,
    0.71,
    -0.93,
    0,
    [bunk(4.39)],
    stall(-3.26, 1.53),
    [work('trade', 2.95, 0.7), builtIn(2.68, -3.75, 1.45), divider(-1.37, -0.75, 1.79, quarter)],
  ],
  // Inga keeps the potting bench by her southern window.
  [
    3.67,
    -1.43,
    -0.37,
    0,
    [bunk(-4.33)],
    null,
    [
      work('herbs', 2.56, 1.74),
      divider(1, -0.25, 2.97, quarter),
      builtIn(-2.7, -3.82, 1.25),
      builtIn(3.52, 3.81, 2.37, across),
    ],
  ],
  // Blue house: work under the left window and dine against the right wall.
  [
    -3.56,
    2.76,
    -0.59,
    quarter,
    [bunk(4.32)],
    null,
    [work('loom', -2.77, 0.69), builtIn(-5.02, 2.45, 1.74, quarter), divider(0.37, -0.91, 2.79, quarter)],
  ],
  // Harbour bakery, central pastries with a counter facing the entry.
  [
    3.59,
    -0.91,
    -0.95,
    0,
    [bunk(-4.34)],
    stall(3.16, 1.38),
    [
      work('flour', -2.78, 1.58),
      builtIn(-2.72, -3.72, 1.42),
      divider(0.91, -1.68, 1.99, quarter),
      builtIn(3.33, 3.8, 2.01, across),
    ],
  ],
  // North cottage has a small enclosed bed and a toolmaker's sunny work surface.
  [
    -3.53,
    1.36,
    -0.68,
    quarter,
    [bunk(4.29)],
    null,
    [
      divider(3.27, -2.64, 2.89, quarter),
      work('tools', -2.13, -0.14),
      builtIn(-4.95, 2.67, 1.73, quarter),
      builtIn(3.47, 3.81, 2.32, across),
    ],
  ],
  // The icefield hut keeps snowy equipment by the entrance, away from the stove.
  [
    3.43,
    -1.03,
    -0.7,
    0,
    [bunk(-3.92, -2.75, quarter)],
    null,
    [work('snow', 2.91, 0.83), builtIn(-4.98, 2.55, 1.79, quarter), divider(-3.77, -1.45, 2.57)],
  ],
];

// In the port houses, keep a place to hang wet lines and clothing close
// to the front door. Guest beds are set back from the sales desk.
const coastalPlans = {
  'The Keeper’s House': [
    -3.64,
    0.86,
    0.17,
    0,
    [bunk(4.21)],
    null,
    [
      work('nets', -2.54, 0.63, quarter),
      divider(2.81, -2.75, 2.2, quarter),
      builtIn(2.9, 3.79, 2.31, across),
    ],
  ],
  'The Cod Inn': [
    3.64,
    -0.78,
    -0.42,
    quarter,
    [bunk(-4.33), bunk(-2.73)],
    stall(3.37, 0.83),
    [
      divider(-2.58, 0.18, 2.25, quarter),
      builtIn(-5.03, 2.49, 1.58, quarter),
      work('fish', 2.19, 2.93, across),
    ],
  ],
  Chandlery: [
    -3.28,
    0.94,
    0.39,
    0,
    [bunk(4.32)],
    stall(-3.17, 1.16),
    [work('trade', 3.5, 3.03, across), builtIn(2.71, -3.76, 1.28), divider(2.2, -2.48, 1.62)],
  ],
  'The Red Loft': [
    3.59,
    -0.46,
    -0.9,
    0,
    [bunk(-4.4)],
    null,
    [
      work('loom', -2.69, 0.81),
      divider(0.89, 0.95, 1.46, quarter),
      builtIn(-2.79, -3.75, 1.2),
      builtIn(3.32, 3.8, 2.08, across),
    ],
  ],
  'Sildvik Inn': [
    -3.65,
    0.46,
    -0.88,
    0,
    [bunk(4.36), bunk(2.78)],
    stall(-3.27, 1.52),
    [
      work('nets', 3.18, 2.83, across),
      divider(2.53, -0.22, 1.68, quarter),
      builtIn(-4.98, 2.72, 1.21, quarter),
    ],
  ],
  'The Salt Store': [
    3.32,
    -1.47,
    -0.56,
    quarter,
    [bunk(-4.39)],
    stall(3.28, 1.01),
    [work('trade', 1.77, 2.58, quarter), builtIn(-3.26, 1.48, 1.56), divider(-0.28, 0.18, 2.31, quarter)],
  ],
  'Caulker’s House': [
    -3.58,
    -1.22,
    -0.46,
    quarter,
    [bunk(3.76, -2.91, -quarter)],
    null,
    [
      work('skiff', 2.65, 0.15),
      divider(0.34, -1.61, 2.68, quarter),
      builtIn(-4.97, 2.65, 1.68, quarter),
      builtIn(3.37, 3.79, 2.13, across),
    ],
  ],
};
const floorPlans = houses.map((house) =>
  plan(house, ...(house.plot ? coastalPlans[house.title] : designs[house.id])),
);
export const layout = (house) => floorPlans[house.id];
