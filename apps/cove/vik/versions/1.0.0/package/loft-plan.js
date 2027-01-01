import { stairs } from './cabin-stairs.js';

const { PI } = Math;
const rooms = new Map();
const sizes = {
  bed: [1.38, 2.34],
  press: [1.93, 0.72],
  books: [1.83, 0.52],
  cask: [0.82, 0.82],
  chest: [1.26, 0.68],
  bench: [1.92, 0.68],
  loom: [1.89, 1.21],
  butter: [2.29, 0.96],
  ship: [2.29, 0.96],
  bread: [2.29, 0.96],
  atlas: [2.29, 0.96],
  chair: [0.62, 0.64],
  tube: [0.96, 0.92],
  plants: [1.86, 0.68],
  screens: [2.04, 0.16],
  yarn: [1.91, 0.81],
};

// Leave the bay and the stair landing free. Each floor has a work area
// or sleeping nook and a stretch of unobstructed windows facing the village.
function design(id, rear, rug, furnishings) {
  const pieces = furnishings.map(([type, x, z, turn = 0]) => {
    const [w, d] = sizes[type];
    return { type, x, z, yaw: (turn * PI) / 2, w: turn % 2 ? d : w, d: turn % 2 ? w : d };
  });
  const windows = [
    { x: -1.8, y: 1.7, z: 4.05, yaw: PI, w: 4.32, h: 2.16 },
    { x: rear, y: 1.79, z: -4.05, yaw: 0, w: 2.97, h: 1.96 },
    { x: 5.25, y: 1.69, z: -0.36, yaw: -PI / 2, w: 2.72, h: 1.94 },
    { x: -5.25, y: 1.69, z: 0, yaw: PI / 2, w: 2.72, h: 1.94 },
  ];
  for (const pane of windows) pane.y += stairs.height;
  rooms.set(id, { windows, obstacles: pieces, rug });
}

// The cheese room, with a book nook for Nils.
design(
  0,
  -0.6,
  [-0.65, 0.35, 4.8, 2.93],
  [
    ['butter', -3.62, -2.04],
    ['press', -3.86, -3.73],
    ['cask', -1.74, -2.65],
    ['books', 3.35, -3.77],
    ['bench', 3.78, -2.52],
    ['chest', -4.75, 2.76, 1],
    ['chair', -3.46, -1.12, 2],
  ],
);
// Post inn twin room.
design(
  1,
  0,
  [-0.18, -0.37, 3.8, 5.5],
  [
    ['bed', -4.33, -2.77],
    ['bed', -2.53, -2.77],
    ['screens', -1.47, -2.88, 1],
    ['books', -4.91, 2.86, 1],
    ['atlas', 3.69, -2.98],
    ['chair', 3.53, -2, 2],
    ['chest', -4.07, -1.09],
    ['bench', -1.14, 1.34, 2],
  ],
);
// Astrid keeps unbleached wool away from the cooking fire.
design(
  2,
  1.48,
  [-1.98, -0.39, 3.5, 4.55],
  [
    ['loom', -2.86, -2.24],
    ['chair', -2.96, -1.25, 2],
    ['yarn', -4.86, 2.84, 1],
    ['press', -2.44, -3.7],
    ['chest', -0.79, -2.63, 1],
    ['plants', 4.83, -2.91, -1],
    ['bench', 1.79, -2.27],
  ],
);
// The bakery's cooling racks and flour barrels.
design(
  4,
  -1.62,
  [0, -0.18, 4.94, 2.49],
  [
    ['bread', -3.66, -0.02, 1],
    ['press', -4.86, -2.74, 1],
    ['cask', -3.68, -2.92],
    ['cask', -3.74, -2.01],
    ['plants', -4.85, 2.7, 1],
    ['press', 3.52, -3.71],
    ['bread', 2.38, -2.28],
  ],
);
// Ivar's plans and unfinished model.
design(
  5,
  0.28,
  [1.08, -0.37, 3.16, 4.39],
  [
    ['ship', -3.58, -2.69],
    ['chair', -3.9, -1.7, 2],
    ['atlas', -3.13, 1.24, 1],
    ['books', 3.81, -3.78],
    ['chest', 3.39, -2.77],
    ['cask', -4.67, 3.46],
  ],
);
// South Road merchant's counting room.
design(
  7,
  -0.66,
  [-0.95, -0.1, 4.16, 3.16],
  [
    ['atlas', 1.74, -2.3],
    ['chair', 1.65, -3.25],
    ['books', 3.76, -3.78],
    ['cask', -4.39, -3.19],
    ['cask', -4.52, -2.17],
    ['cask', -3.41, -3.13],
    ['chest', -2.78, -1.7],
    ['bench', -4.65, 2.57, 1],
    ['yarn', -3.58, 0.5, 1],
  ],
);
design(
  10,
  -1.25,
  [0.09, 0.01, 5.51, 2.7],
  [
    ['bed', 4.22, -2.76],
    ['bed', 2.51, -2.76],
    ['screens', 1.43, -2.9, 1],
    ['bed', -4.17, -2.84],
    ['chest', 3.65, -1.12],
    ['books', -4.92, 2.85, 1],
    ['bench', -1.4, -1.92],
    ['plants', -4.87, -0.15, 1],
  ],
);
design(
  12,
  1.36,
  [-0.4, -0.37, 4.61, 3.39],
  [
    ['ship', -0.9, -1.03],
    ['press', -3.55, -3.7],
    ['cask', -4.36, -2.54],
    ['tube', 2.62, -2.81, 2],
    ['chest', -4.81, 2.73, 1],
    ['chair', -1.24, -1.98],
    ['bench', -4.57, -0.03, 1],
  ],
);
design(
  13,
  0.47,
  [-2.16, -0.25, 2.65, 5.72],
  [
    ['press', -4.83, 2.85, 1],
    ['press', -4.83, -2.75, 1],
    ['yarn', -4.48, 0.23, 1],
    ['cask', 4.51, -3.32],
    ['cask', 3.58, -3.31],
    ['chest', 3.91, -2.32],
    ['atlas', 0.5, -1.91, 1],
    ['chair', -0.48, -2.52, 1],
  ],
);
design(
  15,
  -0.7,
  [-1.34, -0.6, 4.45, 3.05],
  [
    ['loom', 2.85, -2.74],
    ['yarn', 4.74, -2.82, -1],
    ['chair', 2.9, -1.66, 2],
    ['bed', -4.25, -2.81],
    ['screens', -2.79, -2.63, 1],
    ['plants', -4.74, 2.82, 1],
    ['chest', -3.64, 0.75, 1],
  ],
);
design(
  18,
  0,
  [0.05, -0.18, 3.51, 3.46],
  [
    ['tube', -3.65, 2.87],
    ['atlas', -3.2, -1.77],
    ['chair', -3.38, -2.76],
    ['bed', 4.18, -2.81],
    ['cask', 2.86, -3.39],
    ['books', -3.75, -3.79],
    ['bench', 0.05, -2.86],
    ['chest', 2.83, -2.27, 1],
  ],
);

export function loftPlan(house) {
  return rooms.get(house.id);
}
