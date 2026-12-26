const atlas = "data:image/webp;base64,__PLATE__",
  types = ["Insects", "Birds", "Plants", "Fungi", "Other"],
  swatches = ["#304a85", "#317e80", "#647d39", "#cc872f", "#889d67", "#c04a3e", "#a06e94", "#683e2d"],
  months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const habitatAtlas = "data:image/webp;base64,__ASSET:habitat.webp__";
const entries = [
  [
    "Blue morpho",
    "Morpho",
    "Riverside trail",
    "Blue flashed through the shade. A thin line of white dots followed the dark wing edges.",
    0,
    0,
    "05-18",
  ],
  [
    "Common kingfisher",
    "Alcedo atthis",
    "Willow bend",
    "A flash of orange under the bridge. It returned to the same low branch twice.",
    1,
    1,
    "06-03",
  ],
  [
    "Wood fern",
    "Dryopteris",
    "North woods",
    "Small leaves cast overlapping shadows on the moss.",
    2,
    2,
    "04-25",
  ],
  [
    "Chanterelle",
    "Cantharellus",
    "North woods",
    "Ochre caps in a loose circle below the oaks. Left undisturbed.",
    3,
    3,
    "09-28",
  ],
  [
    "Luna moth",
    "Actias luna",
    "Porch light",
    "Long tails, soft green wings and four eyespots. It rested until dawn.",
    0,
    4,
    "07-14",
  ],
  [
    "Field poppy",
    "Papaver rhoeas",
    "Lane meadow",
    "Petals almost translucent in the late afternoon light.",
    2,
    5,
    "06-12",
  ],
];
const seed = (allPrints = false) => ({
  items: entries
    .slice(0, allPrints ? entries.length : 6)
    .map(([name, latin, place, note, kind, color, date], sample) => ({
      id: "s" + sample,
      name,
      latin,
      place,
      note,
      kind,
      color,
      date: "2025-" + date,
      sample,
      marks: [],
      fav: false,
    })),
});
const cache = new Map();
async function getPhoto(id) {
  if (!id) return;
  if (cache.has(id)) return cache.get(id);
  let image = host ? (await host.media.get({ id }))?.dataUrl : localStorage.getItem(localKey + id);
  if (image) {
    if (cache.size > 18) cache.delete(cache.keys().next().value);
    cache.set(id, image);
  }
  return image;
}
async function putPhoto(dataUrl) {
  if (host) return (await host.media.put({ dataUrl })).id;
  let id = uid();
  localStorage.setItem(localKey + id, dataUrl);
  return id;
}
async function fit(src, max = 900, alpha = true) {
  let img = await imageOf(src),
    scale = Math.min(1, max / Math.max(img.width, img.height));
  return drawCanvas(img.width * scale, img.height * scale, (c, w, h) =>
    c.drawImage(img, 0, 0, w, h),
  ).toDataURL(alpha ? "image/png" : "image/jpeg", 0.86);
}
function plate(item, natural = habitats) {
  let i = item.sample;
  return (
    '<div class="specimen' +
    (natural && i != null ? " natural" : "") +
    '" ' +
    (item.photo
      ? 'data-photo="' + esc(item.photo) + '"'
      : i != null
        ? 'data-atlas="' +
          i +
          '" style="background-position:' +
          (i % 3) * 50 +
          "% " +
          (i % 6 < 3 ? 0 : 100) +
          '%"'
        : "") +
    ">" +
    (!item.photo && i == null
      ? icon(["Fan", "Bird", "Flower2", "TreePine", "Bookmark"][item.kind], 74)
      : "") +
    "</div>"
  );
}
function mount() {
  for (let el of all("[data-atlas]"))
    if (!el.style.backgroundImage)
      el.style.backgroundImage =
        "url(" + artwork(Number(el.dataset.atlas), el.classList.contains("natural")) + ")";
  for (let el of all("[data-photo]"))
    getPhoto(el.dataset.photo)
      .then((src) => {
        if (src && el.isConnected) el.style.backgroundImage = "url(" + src + ")";
        else if (!src) el.textContent = "Photo unavailable";
      })
      .catch(() => (el.textContent = "Photo unavailable"));
}
async function publishCard(item, natural = false) {
  let img = item.photo
    ? await imageOf(await getPhoto(item.photo))
    : item.sample != null
      ? await imageOf(artwork(item.sample, natural))
      : null;
  let c = drawCanvas(1200, 1530, (g) => {
    g.fillStyle = "#f6f1df";
    g.fillRect(0, 0, 1200, 1530);
    g.strokeStyle = "#ac9664";
    g.strokeRect(46, 46, 1108, 1438);
    g.fillStyle = "#193d30";
    g.font = "32px Geist";
    g.fillText("W I L D I N G    /    " + types[item.kind].toUpperCase(), 96, 138);
    if (img) {
      g.globalCompositeOperation = natural ? "source-over" : "multiply";
      if (item.photo) {
        let k = 840 / Math.max(img.width, img.height);
        g.drawImage(
          img,
          600 - (img.width * k) / 2,
          620 - (img.height * k) / 2,
          img.width * k,
          img.height * k,
        );
      } else {
        let i = item.sample;
        g.drawImage(
          img,
          ((i % 3) * img.width) / 3 + (i >= 6 ? 4 : 0),
          (Math.floor((i % 6) / 3) * img.height) / 2 + (i >= 6 ? 4 : 0),
          img.width / 3 - (i >= 6 ? 8 : 0),
          img.height / 2 - (i >= 6 ? 8 : !natural && i === 2 ? 18 : 0),
          150,
          160,
          900,
          900 - (!natural && i === 2 ? 32 : 0),
        );
      }
      g.globalCompositeOperation = "source-over";
    } else {
      g.strokeStyle = swatches[item.color];
      g.fillStyle = swatches[item.color];
      for (let i = 0; i < 12; i++) {
        g.beginPath();
        g.ellipse(600, 615, 260, 349, (i * PI) / 12, 0, TAU);
        g.stroke();
      }
      g.font = "180px Instrument";
      g.textAlign = "center";
      g.fillText(item.name.slice(0, 1), 600, 682);
      g.textAlign = "left";
    }
    g.font = "96px Instrument";
    g.fillText(item.name, 96, 1190, 1010);
    g.font = "italic 56px Instrument";
    g.fillText(item.latin || "Unidentified", 96, 1275, 1010);
    g.font = "29px Geist";
    g.fillText(
      item.date + "    /    " + (item.sample != null ? "Illustrated sample" : "Field observation"),
      96,
      1410,
    );
  });
  await media("Wilding.png", c.toDataURL());
}
// The wing membranes are modeled independently of the printed field specimens.
let study;
// Pairs run from costa to trailing edge on the forewing, from inner to outer margin on
// the hindwing. The coordinates also register the hand-drawn scale maps to the mesh.
function wingProfile(moth, upper) {
  const sections = moth
    ? upper
      ? [
          [4, -44, 4, -29],
          [34, -50, 21, -13],
          [72, -60, 38, 9],
          [109, -68, 65, 31],
          [146, -71, 95, 51],
          [185, -66, 118, 57],
          [218, -54, 141, 51],
          [237, -37, 162, 38],
          [247, -22, 187, 18],
          [249, -13, 211, 7],
          [246, -7, 231, -1],
          [241, -4, 241, -4],
        ]
      : [
          [5, -31, 8, -31],
          [6, -14, 59, -21],
          [8, 3, 113, 0],
          [8, 27, 148, 33],
          [9, 47, 158, 56],
          [12, 66, 154, 75],
          [17, 85, 141, 87],
          [23, 106, 119, 99],
          [30, 127, 91, 109],
          [34, 144, 68, 125],
          [36, 165, 54, 147],
          [35, 179, 49, 173],
          [31, 193, 46, 196],
          [40, 212, 55, 208],
          [65, 226, 73, 218],
          [90, 239, 92, 229],
          [86, 254, 101, 245],
          [88, 269, 108, 254],
          [94, 274, 105, 270],
          [101, 280, 101, 280],
        ]
    : upper
      ? [
          [5, -18, 5, -4],
          [17, -48, 28, -3],
          [38, -78, 55, -3],
          [66, -109, 87, 0],
          [103, -140, 121, 6],
          [137, -159, 148, 8],
          [166, -170, 165, 6],
          [193, -174, 180, -2],
          [214, -173, 190, -18],
          [228, -166, 196, -42],
          [234, -156, 202, -65],
          [235, -146, 212, -90],
          [231, -129, 221, -111],
          [226, -120, 226, -120],
        ]
      : [
          [5, -5, 7, -4],
          [9, 13, 88, -9],
          [15, 38, 136, 0],
          [19, 63, 174, 15],
          [24, 88, 195, 38],
          [33, 116, 198, 62],
          [46, 144, 190, 95],
          [57, 166, 173, 126],
          [73, 182, 149, 155],
          [93, 191, 132, 177],
          [107, 194, 119, 190],
          [113, 193, 113, 193],
        ];
  const box = moth
    ? upper
      ? [-2, -74, 254, 138]
      : [0, -35, 166, 324]
    : upper
      ? [-2, -180, 242, 194]
      : [0, -16, 204, 216];
  // Use cubic interpolation between transverse sections to retain fine scallops at the margins.
  function sample(t) {
    const i = Math.min(sections.length - 2, Math.floor(t * (sections.length - 1))),
      f = t * (sections.length - 1) - i;
    const a = sections[Math.max(0, i - 1)],
      b = sections[i],
      c = sections[i + 1],
      d = sections[Math.min(sections.length - 1, i + 2)];
    let [x, y, X, Y] = b.map(
      (q, k) =>
        q +
        0.5 *
          f *
          (c[k] - a[k] + f * (2 * a[k] - 5 * q + 4 * c[k] - d[k] + f * (3 * (q - c[k]) + d[k] - a[k]))),
    );
    const k = Math.sin(Math.PI * t) ** 0.65,
      fray = 0.24 * Math.sin(471 * t) + 0.16 * Math.sin(729 * t + 1);
    if (upper) {
      let ripple = Math.sin(t * (moth ? 41 : 67) + 1);
      Y += k * (fray + (moth ? 1.3 : 0.6) * ripple);
      X += k * (fray + (moth ? 0.6 : 2.2) * ripple) * Math.min(1, Math.max(0, (t - 0.45) * 5));
    } else {
      let scallop = k * (Math.sin(t * (moth ? 75 : 59) + 2) * 2 + fray);
      if (!moth || t < 0.4) {
        X += scallop;
        Y += scallop * (moth ? 0.4 : 0.65);
      }
      if (!moth) {
        y += scallop * 0.36;
        x -= scallop * 0.6;
      }
    }
    return [x, y, X, Y];
  }
  return { box, sample };
}
function wingSkin(v, moth, upper) {
  const raw = moth
    ? upper
      ? "__ASSET:luna-fore.webp__"
      : "__ASSET:luna-hind.webp__"
    : upper
      ? "__ASSET:morpho-fore.webp__"
      : "__ASSET:morpho-hind.webp__";
  function ready() {
    if (!v.canvas.isConnected || --v.pendingMaps) return;
    v.paint();
    v.canvas.style.opacity = "1";
  }
  const map = new T.TextureLoader().load("data:image/webp;base64," + raw, ready, undefined, () => {
    if (!v.canvas.isConnected) return;
    skin.map = null;
    skin.color.set(moth ? "#bad47c" : "#167dc3");
    skin.needsUpdate = true;
    map.dispose();
    ready();
  });
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = Math.min(4, v.renderer.capabilities.getMaxAnisotropy());
  const skin = new T.MeshPhysicalMaterial({
    map,
    side: T.DoubleSide,
    roughness: moth ? 0.83 : 0.56,
    metalness: moth ? 0.0 : 0.22,
    sheen: moth ? 0.23 : 0.38,
    sheenColor: new T.Color(moth ? "#bec580" : "#46a5eb"),
    sheenRoughness: 0.68,
  });
  // The scales lean progressively farther outward toward the tips. Transform this axis
  // with each hinged membrane, leaving the iridescence anchored to the insect in orbit.
  skin.customProgramCacheKey = () => (moth ? "luna-pearl" : "morpho-blue");
  skin.onBeforeCompile = (shader) => {
    shader.uniforms.plateKey = { value: v.key.position };
    const varying = "varying vec3 vScaleAxis;\nvarying vec2 vPlate;\n";
    shader.vertexShader =
      varying +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vPlate = position.xy;
        vec2 lean = vec2((position.x - 1.15)*.43, .20 + position.y*.094);
        vScaleAxis = normalMatrix * vec3(lean, 1.);
      `,
      );
    shader.fragmentShader =
      varying +
      "uniform vec3 plateKey;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      vec3 Vscale = isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
      vec3 Lscale = normalize(mat3(viewMatrix) * plateKey);
      vec3 Hscale = normalize(Vscale + Lscale + vec3(.0001));
      vec3 axis = normalize(vScaleAxis + .13*normal);
      float alignment = clamp(dot(axis,Hscale),0.,1.);
      float ridge = smoothstep(.953,1.,alignment);
      float needle = smoothstep(.987,1.,alignment);
      float face = smoothstep(.08,.58,dot(axis,Vscale));
      vec3 dye = diffuseColor.rgb;
      vec2 tile = vPlate * vec2(137.,205.);
      vec3 seed = fract(vec3(floor(tile).xyx)*vec3(.1031,.1030,.0973));
      seed += dot(seed,seed.yzx+33.33);
      float fleck = fract((seed.x+seed.y)*seed.z);
      float aa = 1.-smoothstep(.55,2.8,max(fwidth(tile.x),fwidth(tile.y)));
      float sparks = smoothstep(.89,.999,fleck) * aa * needle;
      ` +
          (moth
            ? `
      // Only the green and ivory membranes reflect the pearl luster.
      float membrane = smoothstep(.055,.26,dye.g-dye.b) * smoothstep(-.11,.12,dye.g-dye.r);
      vec3 pearl = mix(vec3(1.,.52,.19),vec3(.27,.84,1.),ridge);
      float strength = (.033+ridge*.16+needle*.185+sparks*.30);
      outgoingLight *= mix(vec3(1.),vec3(.96,.98,.87),membrane);
      outgoingLight += membrane*face*pearl*strength*(.18+.82*dye.g);
      `
            : `
      // Preserve the dark borders, ivory spots and inked veins.
      float blue = smoothstep(.045,.38,dye.b-dye.r);
      float violet = 1.-smoothstep(.69,.975,alignment);
      vec3 substrate = outgoingLight * mix(vec3(.86,.82,1.09),vec3(.64,.17,.60),violet);
      substrate.r += .098*violet*dye.b;
      vec3 reflection = vec3(.02,.28,.40)*ridge + vec3(.09,.26,.21)*needle;
      reflection += vec3(.7,1.,1.)*sparks*.44;
      reflection *= face * (.15 + .85*dye.b) * clamp(1.15 - .58*substrate, .12, 1.);
      outgoingLight = mix(outgoingLight,substrate+reflection,blue);
      `) +
          `
      #include <opaque_fragment>
      `,
      );
  };
  return skin;
}
function membrane(parent, upper, moth, skin) {
  const {
    sample,
    box: [x0, y0, w, h],
  } = wingProfile(moth, upper);
  const rowCount = 180,
    columns = 39,
    index = [],
    pos = [],
    uv = [],
    inside = [],
    outside = [];
  for (let row = 0; row <= rowCount; row++) {
    const t = row / rowCount,
      [x, y, X, Y] = sample(t);
    for (let i = 0; i <= columns; i++) {
      const u = i / columns,
        a = x + (X - x) * u,
        b = y + (Y - y) * u;
      const phi = Math.atan2(b + (moth ? 38 : 5), a),
        radius = Math.hypot(a, b);
      const ridge =
        0.013 * Math.cos(phi * 47 + radius * 0.012) * Math.min(1, radius / 85) + 0.004 * Math.sin(phi * 98);
      const bow = 0.115 * Math.sin(Math.PI * t) * Math.sin(Math.PI * u);
      const twist = moth && !upper ? Math.max(0, (b - 118) / 166) : 0;
      const z =
        (upper ? 0.113 : 0) +
        bow +
        ridge -
        (0.094 * radius) / 250 +
        0.31 * twist * Math.sin(twist * 6.9) +
        twist * 0.011 * (X - x) * Math.sin(twist * 8) * (u - 0.5);
      pos.push(a * 0.01, -b * 0.01, z);
      uv.push((a - x0) / w, 1 - (b - y0) / h);
      if (!i || i === columns) (i ? outside : inside).push(V(a * 0.01, -b * 0.01, z));
      const k = row * (columns + 1) + i;
      if (row && i) index.push(k - columns - 2, k - columns - 1, k, k - columns - 2, k, k - 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  const blade = mesh(parent, g, skin);
  blade.userData.edge = inside.concat(outside.reverse());
}
function wingStudy(moth = false) {
  modal(
    moth ? "Luna moth" : "Blue morpho",
    '<div class="stage" id="study"><div class="viewBar">' +
      btn("study:" + (moth ? 0 : 4), moth ? "Blue morpho" : "Luna moth", "ArrowRightLeft") +
      tool("studyLight", "Sun", "Rotate the light") +
      tool("flutter", "Fan", "Open and close wings") +
      '</div><div class="optics" role="group" aria-label="Detail view">' +
      ["Whole", "Forewing", "Antennae"].map((n, i) => btn("focusWing:" + i, n, "", !i ? "on" : "")).join("") +
      "</div></div>" +
      slider("spread", "Wing angle", 14, 0, 76, "°") +
      '<small id="wingHint"></small>',
    "wide",
  );
  const v = (study = studio($("#study"), {
    pitch: 0.112,
    yaw: 0.055,
    hemi: 0.76,
    key: 2.65,
    rim: 1.32,
    env: 0.47,
  }));
  v.moth = moth;
  v.w = moth ? 5.78 : 5.52;
  v.h = moth ? 5.18 : 4.92;
  v.target.y = moth ? -0.68 : 0.075;
  v.orbit();
  opticalZoom(v);
  touchCamera(v);
  softboxes(v);
  v.key.position.set(-3, 3.6, 7.6);
  v.wings = [];
  const rng = random(82),
    brown = mat(moth ? "#824d2d" : "#211924", { roughness: 0.47 }),
    claw = mat(moth ? "#d08e48" : "#342129");
  const cream = mat(moth ? "#e5cc91" : "#5a5140"),
    hair = mat(moth ? "#fcebc9" : "#1b1620", { roughness: 0.88 }),
    eye = mat("#0d0b11", { roughness: 0.19 });
  function oval(x, y, z, w, h, d, surface) {
    const m = mesh(v.root, new T.SphereGeometry(1, 20, 12), surface, x, y, z);
    m.scale.set(w, h, d);
    return m;
  }
  const head = moth ? 0.49 : 0.38;
  // Segmented abdomen, lateral flecks and a downy thorax.
  for (let j = 0; j < 10; j++) {
    let y = head - 0.48 - j * 0.091,
      d = (moth ? 0.123 : 0.073) * (1 - 0.55 * (j / 9) ** 3);
    oval(0, y, 0.045, d, 0.091, d * 0.8, moth ? cream : brown);
    oval(0, y - 0.026, 0.045, d * 1.01, 0.066, d * 0.83, hair);
    for (const s of [-1, 1]) oval(d * 0.64 * s, y + 0.022, 0.045 + d * 0.59, d * 0.16, 0.015, 0.011, cream);
  }
  oval(0, head - 0.316, 0.096, moth ? 0.157 : 0.114, 0.292, 0.121, hair);
  oval(0, head, 0.104, 0.114, 0.114, 0.106, brown);
  oval(0, head + 0.034, 0.174, 0.055, 0.068, 0.042, hair);
  const fibers = [],
    dye = [];
  function filament(a, b, color) {
    fibers.push(...a, ...b);
    dye.push(color.r * 0.66, color.g * 0.66, color.b * 0.66, color.r, color.g, color.b);
  }
  const coat = (
    moth ? ["#fdf3c5", "#ffe9b9", "#c69d58", "#fffbe8"] : ["#b4977b", "#363646", "#9e8d79", "#2c5c7e"]
  ).map((c) => new T.Color(c));
  for (let i = 0; i < 4300; i++) {
    const s = rng() * TAU,
      t = Math.acos(1 - 2 * rng()),
      x = Math.cos(s) * (moth ? 0.157 : 0.114) * Math.sin(t),
      y = head - 0.316 + 0.292 * Math.cos(t),
      z = 0.096 + 0.121 * Math.sin(t) * Math.sin(s);
    filament(
      [x, y, z],
      [x * (1.08 + 0.3 * rng()), y - (moth ? 0.105 : 0.082) * rng(), z + (z - 0.084) * 0.26],
      coat[Math.floor(rng() * coat.length)],
    );
  }
  // Gently tapered ventral hairs break the silhouette of the individual plates.
  for (let i = 0; i < (moth ? 3850 : 1250); i++) {
    const t = rng(),
      a = rng() * TAU,
      r = (moth ? 0.124 : 0.074) * (1 - 0.68 * t ** 3);
    const x = r * Math.cos(a),
      y = head - 0.48 - t * 0.85,
      z = 0.045 + 0.83 * r * Math.sin(a);
    const length = (moth ? 0.11 : 0.054) * (0.48 + rng() * 0.55);
    filament(
      [x, y, z],
      [x * (0.83 + 0.4 * rng()), y - length, z + 0.01],
      coat[Math.floor(rng() * coat.length)],
    );
  }
  for (let i = 0; i < 440; i++) {
    const t = rng(),
      x = (rng() - 0.5) * 0.115,
      y = head - 0.027 + t * 0.098,
      z = 0.205 - rng() * 0.014;
    filament([x, y, z], [x * 1.2, y + 0.02, z + 0.012], coat[Math.floor(rng() * coat.length)]);
  }
  for (const sign of [-1, 1]) {
    oval(sign * 0.086, head - 0.01, 0.144, 0.056, 0.076, 0.061, eye);
    oval(sign * 0.075, head + 0.045, 0.197, 0.009, 0.013, 0.006, cream);
    oval(sign * 0.043, head - 0.144, 0.18, 0.066, 0.094, 0.032, moth ? brown : hair).rotation.z = sign * 0.27;
    // Moths have comb-like antennae. The butterfly has slender clubbed ends.
    const feeler = new T.CatmullRomCurve3(
      (moth
        ? [
            [0.046, 0.057, 0.125],
            [0.159, 0.206, 0.16],
            [0.403, 0.424, 0.179],
            [0.656, 0.538, 0.158],
          ]
        : [
            [0.043, 0.054, 0.141],
            [0.178, 0.412, 0.197],
            [0.351, 0.678, 0.16],
            [0.532, 0.939, 0.16],
          ]
      ).map(([x, y, z]) => V(sign * x, head + y, z)),
    );
    mesh(v.root, new T.TubeGeometry(feeler, 32, moth ? 0.011 : 0.0065, 7, false), brown);
    if (moth) {
      for (let n = 1; n < 46; n++) {
        let t = n / 46,
          p = feeler.getPointAt(t),
          tan = feeler.getTangentAt(t),
          r = 0.118 * Math.sin(PI * t) ** 0.73;
        for (let side of [-1, 1]) {
          let out = V(-tan.y * side, tan.x * side, 0.23);
          for (let k = 0; k < 3; k++) {
            let q = p.clone().addScaledVector(tan, k * 0.005);
            filament(
              q.toArray(),
              q
                .clone()
                .addScaledVector(out, r)
                .addScaledVector(tan, r * 0.43)
                .toArray(),
              claw.color,
            );
          }
        }
      }
    } else {
      const p = feeler.getPointAt(0.955);
      oval(p.x, p.y, p.z, 0.019, 0.074, 0.019, brown).rotation.z = -sign * 0.54;
      oval(0.529 * sign, head + 0.936, 0.16, 0.011, 0.015, 0.011, cream);
    }
    for (let i = 0; i < 3; i++) {
      let leg = [
        [0.04, head - 0.2 - i * 0.104, 0.04],
        [0.15, head - 0.184 - i * 0.105, -0.118],
        [0.249, head - 0.126 - i * 0.178, -0.203],
        [0.388, head - 0.11 - i * 0.216, -0.258],
        [0.431, head - 0.075 - i * 0.23, -0.295],
      ];
      tube(
        v.root,
        leg.map(([x, y, z]) => [x * sign, y, z]),
        0.01,
        brown,
      );
      for (let j of [1, 2]) oval(leg[j][0] * sign, leg[j][1], leg[j][2], 0.017, 0.025, 0.019, claw);
    }
  }
  const fluff = new T.BufferGeometry();
  fluff.setAttribute("position", new T.Float32BufferAttribute(fibers, 3));
  fluff.setAttribute("color", new T.Float32BufferAttribute(dye, 3));
  v.root.add(
    new T.LineSegments(
      fluff,
      new T.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: moth ? 0.77 : 0.47 }),
    ),
  );
  v.pendingMaps = 2;
  v.canvas.style.opacity = "0";
  if (!reduced) v.canvas.style.transition = "opacity .18s ease-out";
  const skins = [wingSkin(v, moth, false), wingSkin(v, moth, true)];
  for (const side of [-1, 1]) {
    const pivot = group(v.root);
    v.wings.push(pivot);
    pivot.scale.x = side;
    membrane(pivot, false, moth, skins[0]);
    membrane(pivot, true, moth, skins[1]);
  }
  // Project the exact moving contours onto a warm specimen card. Use a single
  // combined silhouette so that overlapping membranes cannot cancel in the shadow.
  const blur = drawCanvas(512, 512),
    shadow = tex(blur);
  mesh(
    v.root,
    new T.PlaneGeometry(9, 9),
    new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false, side: T.DoubleSide }),
    0,
    0,
    -0.365,
  );
  v.penumbra = () => {
    const c = blur.getContext("2d"),
      light = v.key.position,
      k = 512 / 9;
    v.root.updateMatrixWorld(true);
    c.clearRect(0, 0, 512, 512);
    c.save();
    c.fillStyle = "#51341e";
    c.globalAlpha = 0.23;
    c.filter = "blur(" + (3.7 + v.angle * 0.17) + "px)";
    c.beginPath();
    const point = V();
    for (let pivot of v.wings) {
      for (let wing of pivot.children) {
        const edge = wing.userData.edge;
        for (let i = 0; i < edge.length; i++) {
          const j = pivot.scale.x > 0 ? i : edge.length - i - 1;
          point.copy(edge[j]).applyMatrix4(wing.matrixWorld);
          const d = (point.z + 0.365) / light.z,
            x = 256 + k * (point.x - light.x * d),
            y = 256 - k * (point.y - light.y * d);
          if (i === 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
        c.closePath();
      }
    }
    c.fill();
    c.filter = "blur(3px)";
    c.globalAlpha = 0.32;
    c.beginPath();
    c.ellipse(
      256 - (k * light.x * 0.38) / light.z,
      256 + k * (0.21 + (light.y * 0.38) / light.z),
      8,
      43,
      0,
      0,
      TAU,
    );
    c.fill();
    c.restore();
    shadow.needsUpdate = true;
  };
  v.size();
  range("spread", 14);
  focusWing(0, true);
  let observer = new MutationObserver(() => {
    if (v.canvas.isConnected) return;
    v.observer.disconnect();
    v.scene.environment.dispose();
    clearGroup(v.root);
    v.renderer.dispose();
    observer.disconnect();
  });
  observer.observe($("#layer"), { childList: true, subtree: true });
}
// Center on a landmark in model coordinates. Track the moving forewing during a flap.
function focusWing(index, immediate = false) {
  const v = study,
    moth = v.moth;
  const labels = all("#study .optics .btn");
  labels.forEach((b, j) => {
    b.classList.toggle("on", j === index);
    b.setAttribute("aria-pressed", String(j === index));
  });
  $("#wingHint").textContent = [
    phoneView()
      ? "Drag to orbit · Pinch to zoom"
      : "Drag to orbit · Double-click to magnify · Illustrative 3D model",
    moth
      ? "Rotate the light to see the sheen around the eyespot."
      : "Tilt the wing to shift the blue scales toward violet.",
    moth ? "Look for fine branches along both antennae." : "Look at the club-shaped tips of the antennae.",
  ][index];
  const homeY = moth ? -0.68 : 0.075;
  const start = [v.target.x, v.target.y, v.target.z, v.zoom, v.pitch, v.yaw];
  const next = [
    [0, homeY, 0, 1, 0.112, 0.055],
    [moth ? 1.06 : 1.29, moth ? 0.24 : 0.72, 0, 2.32, 0.07, -0.25],
    [0, moth ? 0.71 : 0.76, 0.1, 2.4, 0.14, 0.06],
  ][index];
  const token = (v.move = {});
  v.landmark = index;
  const step = (t) => {
    if (v !== study || !v.canvas.isConnected || token !== v.move) return;
    const f = next.map((x, i) => start[i] + (x - start[i]) * t);
    v.target.set(...f.slice(0, 3));
    if (index === 1) {
      v.target.x += next[0] * (Math.cos((v.angle * PI) / 180) - 1) * t;
      v.target.z += next[0] * Math.sin((v.angle * PI) / 180) * t;
    }
    v.zoom = f[3];
    v.pitch = f[4];
    v.yaw = f[5];
    v.paint();
  };
  if (immediate) {
    v.canvas.addEventListener(
      "pointerdown",
      () => {
        v.move = null;
      },
      { capture: true },
    );
    step(1);
  } else return tween(460, step);
}
function range(k, n) {
  if (k === "spread") {
    study.wings.forEach((w, i) => (w.rotation.y = ((i ? -1 : 1) * n * PI) / 180));
    study.angle = n;
    if (study.landmark === 1) {
      const x = study.moth ? 1.06 : 1.29;
      study.target.x = x * Math.cos((n * PI) / 180);
      study.target.z = x * Math.sin((n * PI) / 180);
    }
    study.penumbra();
    study.paint();
  }
}
function lightStudy() {
  let l = study.key;
  l.position.applyAxisAngle(V(0, 0, 1), PI * 0.53);
  study.penumbra();
  study.paint();
}
async function flutter() {
  let v = study,
    a = v.angle;
  await tween(1330, (k) => {
    if (study === v && v.canvas.isConnected && !dragging && $("#layer [data-range]")) {
      let angle = Math.round(a + ((a > 45 ? 4 : 66) - a) * Math.sin(k * PI));
      nudge($("#layer [data-range]"), angle, false);
    }
  });
}
