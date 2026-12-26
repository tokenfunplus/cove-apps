// The habitat order is a persistent identifier. New scenes append to the shelf.
Object.assign(fieldNotes, {
  seahorse: [
    "Seahorse",
    "A small anchor",
    "Look between the bony rings. A tiny dorsal fin flutters as the tail curls inward.",
  ],
  jelly: [
    "Moon jelly",
    "Pulses of light",
    "Follow the ripples from the center of the bell to the long, soft arms below.",
  ],
  banggai: [
    "Banggai cardinalfish",
    "Stars on black",
    "Look for white pearls on the dark fin rays. These little swimmers hover together.",
  ],
  emperor: [
    "Emperor angelfish",
    "An indigo mask",
    "Follow the yellow ribbons toward the eye. A dark mask breaks the pattern at the head.",
  ],
  rainbow: [
    "Boeseman’s rainbowfish",
    "Two halves",
    "Turn the fish to see cool blue scales give way to a warm orange tail.",
  ],
  cory: [
    "Panda cory",
    "A sandy trail",
    "Look for the tiny barbels as this little catfish scoots along the bottom.",
  ],
});
Object.assign(fishLengths, {
  seahorse: 1.14,
  jelly: 1.67,
  banggai: 0.92,
  emperor: 1.32,
  rainbow: 1.1,
  cory: 0.75,
});
lampSet.push(
  ["#092340", "#61ebcc", "#ffeaca", 1.06, "#4effd4"],
  ["#010822", "#2d388f", "#9ba3f7", 0.4, "#35cfff"],
  ["#251829", "#f9a778", "#ffd093", 0.93, "#ff83b5"],
);
collections.push(
  ["The lost ship", "Look past the cardinalfish to find a broken mast among the scarlet corals."],
  ["A moonlit drift", "Slow pulses of translucent bells above a bed of basalt and glowing plankton."],
  [
    "A flooded garden",
    "Follow the rainbowfish beneath a canopy of water lilies. Search the gravel for a panda cory.",
  ],
  ["An underwater court", "Find the tiny seahorses floating between carved stone pillars."],
);
const depths = ["Open water", "Rock shelf", "Pinnacles", "Roots", "Grotto"];
function backdropDeck() {
  const id = state.backdrop ?? 0;
  return (
    "<h4>" +
    tr("Beyond the glass") +
    '</h4><div class="depths">' +
    depths
      .map((title, i) =>
        btn(
          "depth:" + i,
          (i ? '<img alt="" src="' + HORIZONS[i - 1][1] + '">' : "<i></i>") +
            "<span>" +
            esc(tr(title)) +
            "</span>",
          "",
          i === id ? "lit" : "",
        ),
      )
      .join("") +
    "</div>" +
    (id ? slider("parallax", "Backdrop depth", state.parallax ?? 75, 10, 100, "%") : "")
  );
}
function vista(n, items, add, r) {
  const [fish, sand, backdrop, back, base, front] = [
    [
      { emperor: 1, banggai: 5, tang: 1 },
      2,
      1,
      ["whip", "kelp", "fan"],
      ["table", "stone", "barrel"],
      ["anemone", "shell", "tube"],
    ],
    [
      { jelly: 5 },
      1,
      4,
      ["lava", "whip", "stone"],
      ["stone", "lava", "crystal"],
      ["brain", "crystal", "tube"],
    ],
    [
      { rainbow: 5, cory: 4, zebra: 3 },
      0,
      3,
      ["sword", "grass", "red"],
      ["sword", "moss", "root"],
      ["grass", "fern", "moss"],
    ],
    [
      { seahorse: 3, banggai: 3 },
      2,
      2,
      ["kelp", "whip", "fan"],
      ["brain", "stone", "barrel"],
      ["tube", "shell", "anemone"],
    ],
  ][n - 12];
  for (const side of [-1, 1])
    for (let j = 0; j < 10; j++) {
      const x = 0.16 + j * 0.091;
      const reach = n === 13 ? 0.39 : 1;
      add(back[j % 3], side * x, -0.93 + r() * 0.15, reach * (0.63 + r() * 0.55 + x * 1.92), r() * 48 - 24);
      add(
        base[j % 3],
        side * (x + 0.07),
        -0.49 + r() * 0.38,
        (0.36 + r() * 0.74 + x * 0.29) * reach,
        r() * 106 - 53,
      );
      if (j > 0) add(front[j % 3], side * x, 0.1 + r() * 0.56, 0.16 + r() * 0.39, r() * 54 - 27);
    }
  const pieces = [
    [
      ["galleon", -0.055, -0.23, 1.51, 13],
      ["whip", -0.39, -0.18, 1.44, -16],
      ["barrel", 0.34, 0.09, 1.15, -20],
      ["table", -0.28, 0.18, 0.82, 25],
    ],
    [
      ["arch", 0.64, -0.54, 1.77, 4],
      ["whip", -0.52, -0.43, 0.98, 15],
      ["barrel", -0.33, 0.03, 0.87, 5],
      ["crystal", 0.23, 0.22, 0.64, 3],
    ],
    [
      ["lotusflower", -0.26, -0.18, 2.22, -16],
      ["lotusflower", 0.42, -0.19, 2.25, 30],
      ["sword", 0.33, 0.24, 0.92, 7],
      ["root", -0.36, 0.12, 1.17, 76],
    ],
    [
      ["pillar", -0.31, -0.56, 2.44, -11],
      ["pillar", 0.31, -0.48, 1.72, 36],
      ["pillar", 0.53, -0.72, 2.88, 4],
      ["amphora", 0.21, 0.18, 1.25, -27],
      ["whip", -0.19, -0.07, 0.96, 14],
    ],
  ];
  for (const p of pieces[n - 12]) add(...p);
  return { theme: n, items, fish, sand, backdrop };
}
// Texture channels describe far silhouettes, near rock and the sunlight response.
function distantWater(U, redraw) {
  const empty = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  empty.needsUpdate = true;
  Object.assign(U, {
    land: { value: empty },
    depthMix: { value: 0 },
    reach: { value: new T.Vector3(1, 0, 0) },
  });
  let selected = -1,
    current,
    loading = 0;
  return (s) => {
    const id = s.backdrop || 0;
    if (id === selected) return;
    selected = id;
    const token = ++loading;
    U.land.value = empty;
    current?.dispose();
    current = null;
    if (!id) return;
    new T.TextureLoader().load(HORIZONS[id - 1][0], (map) => {
      if (loading !== token) {
        map.dispose();
        return;
      }
      current = map;
      U.land.value = map;
      redraw();
    });
  };
}
function driftLane(f, p, t, s, goal) {
  const { cos, sin } = Math;
  switch (f.kind) {
    case "jelly": {
      const pulse = t * 2.4 + s;
      goal.set(
        0.16 * sin(t * 0.47 + s) - 0.085 * p.x,
        0.48 * (2.44 + 1.08 * cos(t * 0.43 + s) - p.y) + 0.26 * sin(pulse),
        0.45 * (0.43 + 0.81 * sin(t * 0.32 + s) - p.z),
      );
      break;
    }
    case "seahorse":
      goal.set(
        0.13 * sin(t * 0.52 + s) - 0.08 * p.x,
        0.62 * (2.08 + 0.65 * sin(t * 0.73 + s) - p.y),
        0.69 * (0.97 + 0.27 * cos(t * 0.46 + s) - p.z),
      );
      break;
    case "banggai":
      goal.multiplyScalar(0.63);
      goal.x *= 0.65;
      break;
    case "emperor":
      goal.y = 0.57 * (2.95 + 0.56 * sin(t * 0.45 + s) - p.y);
      goal.z += 0.28;
      goal.x *= 0.74;
      break;
    case "cory":
      goal.y = 2 * (0.66 + 0.15 * cos(t * 1.4 + s) - p.y);
      goal.x *= 0.17 + 1.74 * Math.max(0, sin(t * 2.1 + s)) ** 3;
      goal.z = 1.22 * (1.3 + 0.13 * sin(t * 0.88 + s) - p.z);
      break;
    case "rainbow":
      goal.y += 0.33;
      goal.x *= 1.3;
      break;
  }
}
function stageLife(m, k, i) {
  if (k === "jelly") {
    m.scale.multiplyScalar([1.13, 0.74, 0.64, 0.92, 0.64][i % 5]);
    if (i < 5)
      m.position.set(
        ...[
          [-0.39, 2.98, 1.15],
          [1.15, 3.53, 0.46],
          [-1.46, 1.96, 0.48],
          [0.85, 1.58, 0.68],
          [-1.62, 4.19, -0.1],
        ][i],
      );
  }
  if (k === "seahorse" && i < 3) m.position.set((i - 1) * 1.04, [1.45, 2.36, 3.14][i], 1.17 - 0.23 * i);
  if (k === "emperor" && !i) m.position.set(-0.47, 3.37, 0.86);
  if (k === "cory") m.position.set(m.position.x, 0.79, 1.09 + 0.25 * Math.sin(i));
  if (k === "banggai" && i < 5)
    m.position.set(1.35 - 0.63 * i, 2.12 + 0.46 * Math.sin(2 + i * 2), 0.91 - 0.21 * i);
}
