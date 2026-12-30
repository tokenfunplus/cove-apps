const pt = (x, z) => ({ x, z });
export function lanePaths({ W, H, starts, bridges, riverX, id }) {
  const mirror = (p) => pt(W - p.x, H - p.z);
  const laneIds = [0, 1, 2];
  const bends = {
    vale: [
      [
        [17, 35],
        [21, 28],
        [23, 15],
      ],
      [[29, 41]],
      [
        [23, 59],
        [32, 60],
      ],
    ],
    reach: [
      [
        [16, 52],
        [16, 27],
        [29, 15],
        [46, 13],
      ],
      [
        [36, 77],
        [51, 58],
      ],
      [
        [29, 99],
        [50, 99],
      ],
    ],
    frost: [
      [
        [14, 49],
        [16, 16],
      ],
      [
        [34, 68],
        [42, 49],
      ],
      [
        [29, 84],
        [45, 80],
      ],
    ],
    cinder: [
      [
        [16, 40],
        [24, 20],
        [44, 16],
      ],
      [
        [33, 62],
        [44, 44],
      ],
      [
        [30, 77],
        [46, 72],
      ],
    ],
  }[id];
  const crossings = [bridges[0], bridges[Math.floor(bridges.length / 2)], bridges.at(-1)];
  const west = laneIds.map((i) => {
    const z = crossings[i];
    return [pt(starts[0].x, starts[0].z), ...bends[i].map(([x, y]) => pt(x, y)), pt(riverX(z) - 5, z)];
  });
  return laneIds.map((i) => [
    ...west[i],
    pt(riverX(crossings[i]), crossings[i]),
    ...west[2 - i].map(mirror).reverse(),
  ]);
}

export function storyPaths({ id, starts }) {
  const road = (...points) => points.map(([x, z]) => pt(x, z));
  const { x, z } = starts[0];
  if (id === 'vale')
    return [
      road([x, z], [25, 31], [31, 35], [40, 37], [45, 37], [51, 37], [65, 43]),
      road([25, 31], [15.5, 34.5], [31, 35]),
      road([25, 31], [45, 37]),
    ];
  if (id === 'frost')
    return [
      road([x, z], [20, 65], [37, 69], [53, 48], [58, 48], [64, 48], [95, 33]),
      road([20, 65], [53, 48]),
    ];
  if (id === 'cinder')
    return [road([x, z], [44, 44], [60, 44], [66, 44], [72, 44]), road([44, 44], [49, 58], [60, 44])];
  return [];
}

export const laneColors = ['#67e4af', '#78c9ff', '#ffcb62'];
export const laneNames = ['Top', 'Middle', 'Bottom'];
export const laneBenefits = ['Heal +20', 'XP +5', 'Gold +4'];
export const laneHints = [
  'Nearby wave kills restore 20 health.',
  'Nearby wave kills grant 5 extra XP.',
  'Nearby wave kills grant 4 extra gold.',
];
export function pathsFor(g) {
  return (
    g?.lanes?.paths ??
    (g?.story
      ? storyPaths({ id: g.map, starts: [{ x: 15, z: { vale: 53, frost: 75, cinder: 67 }[g.map] }] })
      : [])
  );
}
