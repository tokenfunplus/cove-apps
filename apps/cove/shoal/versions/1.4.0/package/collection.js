const fieldNotes = {
  tetra: [
    "Neon tetra",
    "Blue horizon",
    "Turn the fish a quarter turn. The bright lateral stripe flashes against a translucent belly.",
  ],
  angel: [
    "Angelfish",
    "A vertical sail",
    "Look for the long trailing pelvic fins below the body. Compare their motion with the high dorsal fin.",
  ],
  clown: [
    "Clownfish",
    "White saddles",
    "The white bands narrow over the back. Watch the orange pectoral fins fan independently.",
  ],
  tang: [
    "Blue tang",
    "A palette in blue",
    "Trace the dark sweep from the eye to the tail. The bright yellow triangle is easiest to see in profile.",
  ],
  discus: [
    "Discus",
    "Living contour lines",
    "The fine markings bend around the circular flank. Rotate to see how little width the body has.",
  ],
  koi: [
    "Koi",
    "Paint on silk",
    "Look under the chin for the small barbels. Watch the changing reflections across the scales.",
  ],
  betta: [
    "Betta",
    "A train of silk",
    "Watch the folds in the tail catch the light as they ripple away from the body.",
  ],
  guppy: [
    "Guppy",
    "A mosaic fan",
    "The tail opens into a spotted fan. Compare its span with the narrow base of the tail.",
  ],
  goldfish: [
    "Fancy goldfish",
    "A double veil",
    "Look from behind to separate the two flowing lobes. Notice the short deep body.",
  ],
  butterfly: [
    "Copperband",
    "Copper stripes",
    "The long narrow snout and the false eye near the rear make a striking pair.",
  ],
  moorish: [
    "Moorish idol",
    "A white pennant",
    "Follow the dorsal streamer as it trails behind the striped body.",
  ],
  mandarin: [
    "Mandarinfish",
    "A map in miniature",
    "Follow the blue borders around patches of orange. The two sides reveal new shapes at each angle.",
  ],
};
const collections = [
  ["Planted river", "Glass-clear water, miniature gardens and ribbons of neon."],
  ["Woodland creek", "Turn amber water into a lantern for wandering discus."],
  ["Stone river", "Polished slate and a quiet passage for ornamental koi."],
  ["Coral garden", "Warm sponges, branching sea fans and pairs of clowns."],
  ["Lily pond", "Sunlit lily pads shelter a slow procession of goldfish."],
  ["Tidal forest", "Follow the streamers among swaying kelp and weathered rock."],
  ["Pearl lagoon", "A bright shelf of table corals and iridescent clams."],
  ["Forest spring", "Fine green stems frame a veil of blue and red."],
];
const lampSet = [
  ["#082f38", "#71e6d1", "#fff2d0", 1, "#98efff"],
  ["#281426", "#fb955a", "#ffba7d", 0.74, "#ff8491"],
  ["#050f2a", "#3878a9", "#8abdff", 0.25, "#70b7ff"],
  ["#251434", "#eba5a8", "#ffd1b6", 0.82, "#df91ff"],
  ["#051028", "#2044b9", "#a6bcff", 0.48, "#9d60ff"],
  ["#0e2b31", "#96b8ac", "#ecfbff", 0.63, "#8cd3de"],
];
const fishLengths = {
  tetra: 0.55,
  angel: 1.24,
  tang: 1.03,
  discus: 1.13,
  koi: 1.46,
  clown: 0.79,
  betta: 1.39,
  guppy: 0.79,
  goldfish: 1.24,
  butterfly: 1.12,
  moorish: 1.15,
  mandarin: 1.05,
};
function shapeGarden(n, add, r) {
  const layouts = [
    ["lotus", "stone", "lotus", "grass", "red", "moss", "root", "fern"],
    ["kelp", "arch", "kelp", "stone", "kelp", "shell", "kelp", "grass"],
    ["fan", "table", "tube", "shell", "anemone", "table", "fan", "arch"],
    ["red", "root", "fern", "lotus", "grass", "root", "lava", "moss"],
  ];
  const set = layouts[n - 4];
  for (const side of [-1, 1]) {
    for (let j = 0; j < 10; j++) {
      const k = n === 4 ? (j % 4 === 3 ? "lotus" : j % 2 ? "grass" : "fern") : j % 3 === 0 ? set[2] : set[0];
      add(
        k,
        side * (0.19 + j * 0.084),
        -0.9 + 0.24 * r(),
        (n === 6 ? 1.45 : n === 4 ? 2.37 : 2.68) * (0.54 + 0.71 * r() + 0.16 * (side < 0)),
        r() * 76 - 38,
      );
    }
    for (let j = 0; j < 10; j++) {
      const x = (0.13 + j * 0.085) * side;
      add(
        j % 4 === 0 ? set[3] : j % 3 === 1 ? set[5] : n === 6 ? "table" : n === 7 ? "lava" : "stone",
        x,
        -0.61 + r() * 0.71,
        0.52 + r() * 0.92,
        r() * 88 - 44,
      );
      add([set[4], set[7], set[5], set[4]][j % 4], x, 0.04 + r() * 0.65, 0.29 + r() * 0.5, r() * 70 - 35);
    }
  }
  if (n === 4) {
    add("lotus", -0.38, -0.16, 3.18, -24);
    add("lotus", 0.54, -0.22, 3.15, 36);
    add("root", 0.47, -0.25, 1.75, 136);
  } else if (n === 5) {
    add("arch", -0.14, -0.4, 2.41, -9);
    add("kelp", -0.39, -0.21, 3.52, 14);
    add("kelp", 0.53, 0.12, 3.22, -18);
  } else if (n === 6) {
    add("table", -0.35, -0.18, 1.95, -15);
    add("arch", 0.45, -0.52, 2, 23);
    add("shell", 0.16, 0.38, 1.04, -21);
    add("anemone", -0.23, 0.46, 0.94, 15);
  } else {
    add("root", -0.38, -0.3, 2.93, 34);
    add("lotus", 0.48, -0.46, 3.2, -20);
    add("grass", 0.43, 0.02, 1.86, 25);
  }
}
const habitatTag = (i) => '<span class="sequence">' + String(i + 1).padStart(2, "0") + "</span>";
function habitatCard(i, full = false) {
  const k = state.theme === i,
    card =
      '<img src="' +
      (PLATES[i] || SWATCHES[species[i]]) +
      '" alt="" draggable="false">' +
      habitatTag(i) +
      '<span class="sceneCopy"><strong>' +
      esc(tr(habitats[i])) +
      "</strong>" +
      (full ? "<i>" + esc(tr(collections[i][0])) + "</i>" : "") +
      "</span>";
  return btn("preview:" + i, card, "", "habitatTile " + (k ? "current" : ""));
}
function previewHabitat(i) {
  const choice = habitat(i);
  modal(
    habitats[i],
    '<img class="habitatArt" alt="" src="' +
      PLATES[i] +
      '">' +
      eyebrow(tr(collections[i][0]) + " · " + tr(lights[habitatLight[i]])) +
      muted(collections[i][1]) +
      row(
        Object.entries(choice.fish)
          .map(([k, n]) => '<div class="swimmer">' + thumb(k) + esc(tr(labels[k])) + " × " + n + "</div>")
          .join(""),
      ) +
      muted("This replaces the scape, fish and light. Your care log and dimensions stay.") +
      row(primary("theme:" + i, "Use habitat", "Check") + btn("rack", "Save mine first", "Save"), "wrap"),
  );
}
function saveRack() {
  const saved = state.rack || [];
  modal(
    "My aquariums",
    muted(
      "Save a copy of this scape, its swimmers and light settings. The journal stays shared across tanks.",
    ) +
      field("saveAs", "Tank name", tr(habitats[state.theme])) +
      primary("pinTank", "Save current tank", "Save") +
      saved
        .map(
          (t, i) =>
            '<div class="drawer">' +
            bar(
              '<div class="grow"><h3>' +
                esc(t.name) +
                "</h3>" +
                eyebrow(rawCopy(tr(habitats[t.scape.theme]) + " · " + t.date)) +
                "</div>",
              row(
                tool("openTank:" + i, "ArrowUpRight", "Open saved tank") +
                  tool("dropTank:" + i, "Trash2", "Delete saved tank"),
              ),
            ) +
            "</div>",
        )
        .join(""),
  );
}
function copyTank() {
  let config = clone(state);
  for (let key of ["logs", "gear", "rack", "language"]) delete config[key];
  return config;
}
let inspectorFish = null,
  portraitLamp = 0,
  portraitZoom = false;
function viewSpecimen(k) {
  inspectorFish = null;
  portraitZoom = false;
  const idx = species.indexOf(k),
    section = fishGroups()[fishSection],
    cursor = section.indexOf(k),
    navigate = (step, iconName, title) =>
      section.length > 1 && cursor !== -1
        ? tool("study:" + section[(cursor + section.length + step) % section.length], iconName, title)
        : "",
    [name, sub, desc] = fieldNotes[k];
  modal(
    name,
    '<div class="theatre"><div id="plinth"></div><div class="specNum">' +
      eyebrow(txt("SPECIMEN {0} / 24", String(idx + 1).padStart(2, "0"))) +
      '</div><div class="specLight">' +
      tool("portraitShot", "Camera", "Save picture") +
      tool("closeLook", "ZoomIn", "Close look") +
      tool("portrait", ["Sun", "Sunset", "Moon"][portraitLamp], "Change study light") +
      '</div><span class="rotateHint">' +
      tr("Drag to rotate") +
      "</span></div>" +
      bar(
        navigate(-1, "ChevronLeft", "Previous species"),
        "<h2>" + esc(tr(sub)) + "</h2>",
        navigate(1, "ChevronRight", "Next species"),
      ) +
      muted(desc) +
      row(
        (population() < 28 ? primary("introduce:" + k, "Add to tank", "Plus") : muted("Tank full")) +
          btn("backFish", "Fish list", "Fish"),
        "wrap",
      ),
    "guide",
  );
  const el = $("#plinth");
  const sc = new T.Scene(),
    camera = new T.PerspectiveCamera(33, 1, 0.05, 9);
  let rr;
  try {
    rr = portraitRenderer || (portraitRenderer = new T.WebGLRenderer({ alpha: true, antialias: true }));
  } catch {
    el.innerHTML = thumb(k);
    $(".specLight").hidden = $(".rotateHint").hidden = true;
    inspectorFish = null;
    return;
  }
  el.append(rr.domElement);
  const model = Marine.make(k, idx + 7),
    hemi = new T.HemisphereLight(0xdffff9, 0x97b0b5, 1.6),
    key = new T.DirectionalLight(0xffeed6, 3.1),
    rim = new T.DirectionalLight(0x7feafe, 2.3);
  key.position.set(-3, 4, 3);
  rim.position.set(3, 5, -3);
  sc.add(model, hemi, key, rim);
  const bounds = new T.Box3().setFromObject(model),
    span = bounds.getSize(new T.Vector3());
  const shift = bounds.getCenter(new T.Vector3());
  let th = Math.PI + 0.17,
    tilt = k === "ray" ? 0.72 : 0,
    press,
    start = performance.now(),
    moving = !reduced,
    stopped = false;
  const size = () => {
    const w = el.clientWidth,
      h = el.clientHeight;
    if (!w || !h) return;
    rr.setSize(w, h, false);
    rr.setPixelRatio(Math.min(devicePixelRatio, 2));
    camera.aspect = w / h;
    camera.position.set(0, shift.y, Math.max((span.y + 0.15) * 2.12, 2.1 / camera.aspect));
    camera.updateProjectionMatrix();
  };
  const resize = new ResizeObserver(size);
  resize.observe(el);
  size();
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    if (moving) th = model.rotation.y;
    press = [e.clientX, e.clientY, th, tilt];
    moving = false;
  };
  el.onpointermove = (e) => {
    if (!press) return;
    th = press[2] + (e.clientX - press[0]) * 0.017;
    tilt = clamp(press[3] + (e.clientY - press[1]) * 0.01, -1.26, 1.26);
  };
  el.onlostpointercapture = () => (press = null);
  let last = -100,
    prior = "";
  const renderFrame = (t) => {
    if (!el.isConnected) {
      if (!stopped) {
        stopped = true;
        resize.disconnect();
        freeTree(model);
        inspectorFish = $("#plinth") ? inspectorFish : null;
      }
      return;
    }
    const stamp = [el.clientWidth, el.clientHeight, th, tilt, portraitLamp, portraitZoom].join("/");
    if (document.hidden || ((reduced || t - last < 31) && stamp === prior)) {
      requestAnimationFrame(renderFrame);
      return;
    }
    last = t;
    prior = stamp;
    let sec = (t - start) * 0.001;
    model.rotation.set(tilt, th + (moving ? Math.sin(sec * 0.68) * 0.57 : 0), 0, "XYZ");
    Marine.animate(model, reduced ? 0 : sec, 0.55);
    key.color.set([0xfff1c9, 0xffb176, 0x8bbafe][portraitLamp]);
    rim.color.set([0x8ae9ff, 0xf98170, 0x907fff][portraitLamp]);
    hemi.intensity = [1.65, 1.1, 0.73][portraitLamp];
    const z = portraitZoom ? 1.59 : 1;
    if (camera.zoom !== z) {
      camera.zoom = z;
      camera.updateProjectionMatrix();
    }
    rr.render(sc, camera);
    requestAnimationFrame(renderFrame);
  };
  inspectorFish = k;
  requestAnimationFrame(renderFrame);
}
let portraitRenderer;
