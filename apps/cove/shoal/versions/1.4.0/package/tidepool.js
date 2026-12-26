// The editorial card and live aquarium share the same species order.
Object.assign(fieldNotes, {
  lionfish: [
    "Lionfish",
    "A fan of quills",
    "View from above to see the pectoral fans open on either side of the striped body.",
  ],
  regal: [
    "Regal angelfish",
    "Painted ribbons",
    "Follow the white arcs as they curve toward the back of the blue and yellow flank.",
  ],
  ray: [
    "Blue-spotted ray",
    "Flight over sand",
    "Look down across the blue spots and follow the rippling edges of the disc.",
  ],
  zebra: [
    "Zebra danio",
    "Lines in motion",
    "Watch the parallel stripes turn and flash as this small swimmer changes direction.",
  ],
  ram: [
    "Blue ram",
    "Flecks of light",
    "Turn the flank toward the light to pick out blue points alongside the dark markings.",
  ],
  arowana: [
    "Golden arowana",
    "Liquid gold",
    "Rotate this long surface swimmer to catch the sheen on the rows of large scales.",
  ],
});
Object.assign(fishLengths, { lionfish: 1.22, regal: 1.15, ray: 1.84, zebra: 0.6, ram: 0.81, arowana: 1.78 });
collections.push(
  ["Flooded grove", "A golden arowana patrols the stems above a weathered stone lantern."],
  [
    "Sunken pottery",
    "An old clay vessel sits among the corals. Look for rays gliding across the white sand.",
  ],
  ["Volcanic shelf", "Stripes and spines appear in pools of blue light around the volcanic arch."],
  ["Quartz garden", "Little schools move between crystal outcrops. Try rose quartz under the ice light."],
);
lampSet.push(
  ["#061d22", "#d9e273", "#ffde9f", 0.93, "#ffb071"],
  ["#020e2a", "#117e97", "#77edff", 0.54, "#9a7aff"],
  ["#181338", "#cdccff", "#e5e9ff", 0.94, "#ea94ee"],
);
function buildReserve(n, items, add, r) {
  const [school, substrate, canopy, walls, plants] = [
    [
      { arowana: 1, ram: 4, zebra: 9 },
      0,
      ["bamboo", "grass", "bamboo"],
      ["stone", "root", "moss"],
      ["fern", "grass", "red"],
    ],
    [
      { ray: 2, regal: 3, tang: 2 },
      2,
      ["fan", "kelp", "stone"],
      ["table", "brain", "stone"],
      ["tube", "shell", "anemone"],
    ],
    [
      { lionfish: 2, butterfly: 3, mandarin: 3 },
      1,
      ["fan", "stone", "arch"],
      ["lava", "stone", "table"],
      ["anemone", "brain", "tube"],
    ],
    [
      { ram: 5, zebra: 8, guppy: 3 },
      3,
      ["red", "grass", "lotus"],
      ["crystal", "stone", "root"],
      ["crystal", "fern", "moss"],
    ],
  ][n - 8];
  for (let sign of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const edge = i / 12;
      add(
        canopy[i % 3],
        sign * (0.1 + 0.86 * edge),
        -0.83 + r() * 0.18,
        (n === 8 ? 3.7 : 2.43) * (0.37 + 0.38 * r() + 0.44 * edge),
        r() * 50 - 25,
      );
      add(
        walls[(i + 1) % 3],
        sign * (0.23 + 0.76 * edge),
        -0.58 + r() * 0.54,
        0.7 + 1.08 * edge * r(),
        r() * 80 - 40,
      );
      add(plants[i % 3], sign * (0.23 + 0.76 * edge), 0.06 + 0.58 * r(), 0.17 + 0.57 * r(), r() * 70 - 35);
    }
  }
  const pieces = [
    [
      ["pagoda", -0.24, 0.03, 1.9, 14],
      ["bamboo", 0.36, -0.16, 3.7, -28],
      ["root", 0.32, 0.12, 1.22, -30],
    ],
    [
      ["amphora", -0.3, -0.01, 2.06, 12],
      ["arch", 0.46, -0.2, 2.46, -20],
      ["shell", 0.26, 0.28, 0.85, -6],
    ],
    [
      ["cave", -0.28, -0.25, 2.63, 16],
      ["brain", 0.24, 0.23, 1.1, 12],
      ["fan", 0.42, -0.25, 2.8, -34],
    ],
    [
      ["crystal", -0.31, -0.04, 1.84, 28],
      ["cave", 0.37, -0.18, 1.94, -16],
      ["crystal", 0.23, 0.29, 0.94, 12],
    ],
  ];
  pieces[n - 8].forEach((p) => add(...p));
  return { theme: n, items, fish: school, sand: substrate };
}
function plankton() {
  const random = rng(194),
    points = [];
  for (let i = 0; i < 320; i++)
    points.push(14 * random() - 7, Math.pow(random(), 1.8) * 5 + 0.35, random() * 5.6 - 3.2);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  const glow = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms: { t: { value: 0 }, gain: { value: 0 } },
      vertexShader:
        "uniform float t; varying float b;void main(){float i=position.x*27.+position.z*61.;vec3 q=position+.15*vec3(sin(t*.63+i),cos(t*.84+i),sin(t+i));vec4 p=modelViewMatrix*vec4(q,1.);b=.25+.75*pow(.5+.5*sin(1.5*t+i),4.);gl_Position=projectionMatrix*p;gl_PointSize=clamp((110.+80.*b)/-p.z,4.,36.);}",
      fragmentShader:
        "uniform float gain;varying float b;void main(){vec2 p=gl_PointCoord-.5;float d=dot(p,p);float a=exp(-d*64.)*.4+exp(-d*670.);gl_FragColor=vec4(.08,.93,.92,a*gain*b);}",
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  return glow;
}
function lightingDeck() {
  return (
    '<div class="clockBand">' +
    btn("cycle", state.cycle ? "Day cycle on" : "Day cycle", "Clock3", state.cycle ? "lit" : "") +
    btn("plankton", "Sea sparks", "Sparkles", state.sparks ? "lit" : "") +
    "</div>" +
    (state.cycle ? muted("A day in 90 seconds. Pick a light to stop the cycle.") : "")
  );
}
function fishCard(k) {
  const n = state.fish[k] || 0;
  return (
    '<article class="fishCard' +
    (n ? " stocked" : "") +
    '">' +
    btn(
      "study:" + k,
      thumb(k) + "<strong>" + esc(tr(labels[k])) + "</strong>" + icon("ArrowUpRight", 14),
      "",
      "fishLook",
    ) +
    '<div class="stockstep">' +
    (n
      ? tool("stock:" + k + ":-1", "Minus", txt("Remove {0}", tr(labels[k])))
      : '<span class="tool unavailable">' + icon("Minus") + "</span>") +
    "<b>" +
    n +
    "</b>" +
    (population() < 28
      ? tool("stock:" + k + ":1", "Plus", txt("Add {0}", tr(labels[k])))
      : '<span class="tool unavailable">' + icon("Plus") + "</span>") +
    "</div></article>"
  );
}
let fishSection = "allFish";
function fishGroups() {
  return {
    allFish: [...species.slice(18), ...species.slice(0, 18)],
    inside: species.filter((k) => state.fish[k]),
    fresh: [
      "cory",
      "rainbow",
      "arowana",
      "ram",
      "zebra",
      "tetra",
      "angel",
      "discus",
      "koi",
      "goldfish",
      "guppy",
      "betta",
    ],
    ocean: [
      "seahorse",
      "jelly",
      "banggai",
      "emperor",
      "ray",
      "lionfish",
      "regal",
      "tang",
      "clown",
      "mandarin",
      "moorish",
      "butterfly",
    ],
  };
}
function fishBook() {
  const groups = fishGroups();
  return (
    '<div class="groupTabs">' +
    Object.keys(groups)
      .map((k, i) =>
        pick("section:" + k, ["All fish", "In tank", "Freshwater", "Marine"][i], fishSection === k),
      )
      .join("") +
    "</div>" +
    '<div class="fishGrid">' +
    (groups[fishSection].map(fishCard).join("") || muted("No swimmers here yet.")) +
    "</div>"
  );
}
