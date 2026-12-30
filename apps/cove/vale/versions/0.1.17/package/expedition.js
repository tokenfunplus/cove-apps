// A seeded road network with five possible starting towns on each bank.
// Only the roads mirror. Occupation, trade, monsters and forests are sampled
// independently so the enemy cannot be found by rotating the home position.
const W = 176,
  H = 132;
const sq = (x) => x * x;
const dist = (a, b) => sq(a.x - b.x) + sq(a.z - b.z);
const nearby = (sites, p, r) => sites.some((q) => dist(p, q) < sq(r));
const offset = (p, x, z) => ({ x: p.x + x, z: p.z + z });
const reverse = (p) => ({ ...p, x: W - p.x, z: H - p.z });

function randomStream(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let n = Math.imul(state ^ (state >>> 15), 1 | state);
    n ^= n + Math.imul(n ^ (n >>> 7), 61 | n);
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}

// Measure clearance from the same cubic curves that the terrain paints.
// Adjacent samples are less than two units apart. The small safety margin
// keeps resting monsters out of aggro range as a column follows the road.
function trailDistance(roads) {
  const samples = [];
  for (const [, x, z, ...rest] of roads) {
    let a = x,
      b = z;
    for (let i = 0; i < rest.length; i += 6) {
      const [c, d, e, f, g, h] = rest.slice(i, i + 6);
      for (let j = 0; j <= 32; j++) {
        const t = j / 32,
          u = 1 - t;
        samples.push({
          x: u * u * u * a + 3 * u * u * t * c + 3 * u * t * t * e + t * t * t * g,
          z: u * u * u * b + 3 * u * u * t * d + 3 * u * t * t * f + t * t * t * h,
        });
      }
      a = g;
      b = h;
    }
  }
  return (p) => {
    let best = Infinity;
    for (const q of samples) best = Math.min(best, dist(p, q));
    return Math.sqrt(best);
  };
}

export function expedition(seed, road) {
  const random = randomStream(seed);
  const int = (a, b) => a + Math.floor(random() * (b - a + 1));
  const north = int(11, 16),
    pass = int(37, 43);
  const bridges = [north, pass, H / 2, H - pass, H - north];
  const bow = int(4, 7) * (random() < 0.5 ? 1 : -1),
    bend = int(37, 52);
  const riverX = (z) =>
    W / 2 + bow * Math.sin(((z - H / 2) * Math.PI) / bend) + 1.1 * Math.sin(((z - H / 2) * Math.PI) / 17);
  const outside = bridges.map((_, i) => [int(19, 25), 20 + 23 * i + int(-2, 2)]);
  const inside = bridges.map((z) => [int(47, 55), z + int(-4, 4)]);
  const roads = [road(0.78, ...outside), road(0.68, ...inside)];
  bridges.forEach((z, i) => {
    const x = riverX(z);
    const [a, b] = outside[i],
      [c, d] = inside[i];
    roads.push(
      road(
        i === 2 ? 1.15 : 0.91,
        [a, b],
        [(a + c) / 2, (b + d) / 2 + int(-3, 3)],
        [c, d],
        [(x + c) / 2, (z + d) / 2 + int(-4, 4)],
        [x - 8, z],
        [x, z],
      ),
    );
  });
  // One of the two riverside trails is shorter, making the faster flank
  // different from game to game. The opposite bank mirrors the shortcut.
  const flank = int(0, 3);
  roads.push(
    road(
      0.59,
      inside[flank],
      [riverX(bridges[flank]) - 14, bridges[flank] + 6],
      [riverX(bridges[flank + 1]) - 12, bridges[flank + 1] - 5],
      inside[flank + 1],
    ),
  );
  const regions = [
    [int(55, 117), 14, int(50, 80), int(22, 34), '#c3e4ec'],
    [int(56, 122), 118, int(52, 79), int(22, 34), '#3d8379'],
    [88, 66, int(23, 42), int(9, 22), '#bf873b'],
    [int(20, 47), int(38, 92), int(11, 28), int(16, 32), '#ca9441'],
    [int(48, 99), int(79, 108), int(9, 18), int(8, 15), '#bc7633'],
    [int(124, 151), int(33, 95), int(12, 29), int(14, 32), '#ce993d'],
  ];

  const clearance = trailDistance(roads);
  const land = [];
  for (let z = 5; z <= H - 5; z += 2) {
    for (let x = 5; x < riverX(z) - 9; x += 2) {
      const gap = clearance({ x, z });
      if (gap >= 4) land.push({ x, z, gap });
    }
  }
  const dens = land.filter((p) => p.gap >= 8.1);

  function settle() {
    const [x, z] = outside[int(0, outside.length - 1)];
    const home = { x, z },
      mines = [offset(home, -7, -5)],
      camps = [],
      shops = [];
    const woods = [];
    const taken = [home, ...mines];
    function pick(pool, valid, score) {
      let best,
        cost = Infinity;
      for (const p of pool) {
        if (!valid(p)) continue;
        const n = score(p);
        if (n < cost) {
          best = { x: p.x, z: p.z };
          cost = n;
        }
      }
      return best;
    }
    function add(list, p) {
      list.push(p);
      taken.push(p);
    }
    const post = pick(
      land,
      (p) => p.x > 58 && p.gap >= 5.5,
      (p) => dist(p, { x: 69, z: pass + 12 }) + random() * 80,
    );
    taken.push(post);

    // Preserve the campaign engine's conventions. The first camp is for
    // scouting; the second protects an expansion mine. The rival builds an
    // outpost three units across and six units down in local coordinates.
    const scout = pick(
      dens,
      (p) => dist(home, p) >= sq(17) && !nearby(taken, p, 10),
      (p) => sq(Math.sqrt(dist(home, p)) - 20) + sq(Math.max(0, x + 11 - p.x)) + random() * 12,
    );
    add(camps, { ...scout, tier: 1 });
    const expansion = pick(
      dens,
      (p) => p.x >= 11 && p.z < H - 13 && dist(home, p) >= sq(33) && !nearby(taken, p, 15),
      (p) => sq(Math.sqrt(dist(home, p)) - 43) + sq(Math.max(0, p.x - 41)) + random() * 150,
    );
    add(camps, { ...expansion, tier: 2 });
    add(mines, offset(expansion, -6, 0));
    taken.push(offset(mines[1], 3, 6));
    // Merchants stand just off the roadside at home and on two distant
    // approaches. A merchant never blocks either the path or a building site.
    for (const target of [offset(home, 6, -13), { x: 64, z: 23 }, { x: 64, z: 106 }]) {
      const shop = pick(
        land,
        (p) => dist(home, p) >= sq(12) && !nearby(taken, p, 9),
        (p) => dist(target, p) + sq(p.gap - 4) * 2 + random() * 30,
      );
      add(shops, shop);
    }

    // Distribute different grades of den across the bank. The nearest extra
    // groups are easier, while the most valuable dens guard the river.
    for (const tier of [3, 1, 1, 2, 2, 3, 2, 1, 2, 3, 1, 2]) {
      const target = { x: tier === 3 ? int(55, 77) : int(8, 57), z: int(6, 126) };
      const den = pick(
        dens,
        (p) => dist(p, home) >= sq(tier === 1 ? 18 : 29) && !nearby(taken, p, 12),
        (p) => dist(target, p) + random() * 52,
      );
      add(camps, { ...den, tier });
    }
    for (const z of [19, 52, 82, 113]) {
      const target = { x: int(7, 64), z };
      const mine = pick(
        land,
        (p) => !nearby(taken, p, 9) && !nearby(mines, p, 21) && dist(home, p) > sq(21),
        (p) => dist(target, p) + random() * 70,
      );
      add(mines, mine);
    }
    // Keep starting harvest rates consistent. Beyond the town, trees grow
    // in staggered groups with soft edges and leave building pads clear.
    for (const [dx, dz] of [
      [-5, 6],
      [-7.5, 4.3],
      [-10, 6],
      [-7.5, 7.6],
      [-5, 9.2],
      [-10, 9.2],
    ]) {
      const tree = offset(home, dx, dz);
      if (clearance(tree) > 3.2 && !nearby(taken, tree, 4.7)) woods.push(tree);
    }
    for (let i = 0; i < 260 && woods.length < 109; i++) {
      const origin = land[int(0, land.length - 1)];
      if (nearby(woods, origin, 6) || nearby(taken, origin, 5)) continue;
      const spin = random() * 2 * Math.PI;
      for (let j = 0; j <= 6; j++) {
        const t = spin + (j * Math.PI) / 3,
          r = j ? 2.65 + random() * 0.5 : 0;
        const p = offset(origin, Math.cos(t) * r, Math.sin(t) * r);
        if (
          dist(home, p) < sq(14) ||
          nearby(taken, p, 5) ||
          nearby(woods, p, 2.5) ||
          clearance(p) < 3.35 ||
          p.x > riverX(p.z) - 5
        )
          continue;
        woods.push(p);
      }
    }
    return { home, post, mines, camps, woods, shops };
  }
  const prospects = outside.map(([x, z]) => reverse({ x, z })).reverse();
  const west = settle(),
    east = settle();
  const pair = (key) => [west[key], reverse(east[key])];
  const mix = (key) => west[key].flatMap((p, i) => [p, reverse(east[key][i])]);
  return {
    W,
    H,
    prospects,
    starts: pair('home'),
    posts: pair('post'),
    shops: mix('shops'),
    mines: mix('mines'),
    camps: mix('camps'),
    woods: [...west.woods, ...east.woods.map(reverse)],
    bridges,
    riverX,
    roads,
    regions,
  };
}
