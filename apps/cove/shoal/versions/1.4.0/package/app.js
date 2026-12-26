const habitatLight = [0, 1, 5, 0, 3, 0, 0, 4, 6, 0, 7, 8, 0, 10, 0, 11];
const habitats = [
    "Green haven",
    "Amber creek",
    "Stone pass",
    "Ribbon reef",
    "Lotus pond",
    "Kelp inlet",
    "Pearl lagoon",
    "Silk spring",
    "Bamboo reach",
    "Amphora bay",
    "Blue grotto",
    "Prism pools",
    "Wreck bay",
    "Moon nursery",
    "Lily creek",
    "Sunken court",
  ],
  lights = [
    "Daylight",
    "Sunset",
    "Moonlight",
    "Dawn",
    "Actinic",
    "Mist",
    "Honey",
    "Lagoon",
    "Ice",
    "Sea glass",
    "Midnight",
    "Apricot",
  ],
  plants = [
    "fern",
    "stone",
    "root",
    "grass",
    "moss",
    "red",
    "lava",
    "fan",
    "tube",
    "arch",
    "lotus",
    "kelp",
    "anemone",
    "table",
    "shell",
    "bamboo",
    "pagoda",
    "cave",
    "brain",
    "amphora",
    "crystal",
    "galleon",
    "pillar",
    "lotusflower",
    "sword",
    "whip",
    "barrel",
  ],
  species = [
    "tetra",
    "angel",
    "discus",
    "clown",
    "tang",
    "koi",
    "betta",
    "guppy",
    "goldfish",
    "butterfly",
    "moorish",
    "mandarin",
    "lionfish",
    "regal",
    "ray",
    "zebra",
    "ram",
    "arowana",
    "seahorse",
    "jelly",
    "banggai",
    "emperor",
    "rainbow",
    "cory",
  ];
const labels = {
  galleon: "Shipwreck",
  pillar: "Pillar",
  lotusflower: "Water lily",
  sword: "Sword plant",
  whip: "Sea whip",
  barrel: "Barrel sponge",
  fern: "Anubias",
  stone: "Slate",
  root: "Bogwood",
  grass: "Ribbon",
  moss: "Moss",
  red: "Ludwigia",
  lava: "Ochre",
  fan: "Sea fan",
  tube: "Sponge",
  tetra: "Neon tetra",
  angel: "Angelfish",
  discus: "Discus",
  clown: "Clownfish",
  tang: "Blue tang",
  koi: "Koi",
  arch: "Sea arch",
  lotus: "Lily pads",
  kelp: "Kelp",
  anemone: "Anemone",
  table: "Acropora",
  shell: "Giant clam",
  pagoda: "Stone lantern",
  amphora: "Amphora",
  cave: "Cave",
  brain: "Brain coral",
  bamboo: "Bamboo",
  crystal: "Amethyst",
  ...Object.fromEntries(Object.entries(fieldNotes).map(([k, v]) => [k, v[0]])),
};
let pool,
  tab = "garden",
  selected,
  zen = false,
  paused = reduced,
  proposal = 0,
  reference = "",
  mode = "design";
const thumb = (k) => '<img draggable="false" alt="" src="' + SWATCHES[k] + '">',
  item = () => state.items.find((d) => d.id === selected),
  population = () => Object.values(state.fish).reduce((a, b) => a + b, 0),
  liters = () => +(state.size.reduce((a, b) => a * b, 1) / 1000).toFixed(1),
  makeItem = (kind, x, z, size, angle = 0) => ({
    kind,
    x,
    z,
    size,
    angle,
    id: uid(),
    seed: Math.floor(Math.random() * 30000),
  });
function habitat(n) {
  const random = rng(88 + n),
    items = [],
    reef = n === 3;
  function add(k, x, z, size, a = 0) {
    const d = makeItem(
      k,
      clamp(x + (random() - 0.46) * 0.115, -0.98, 0.98),
      clamp(z + (random() - 0.5) * 0.24, -1, 1),
      size * (x < 0 ? 1.12 : 0.84),
      a + random() * 21 - 10,
    );
    d.seed = Math.floor(random() * 21000);
    items.push(d);
  }
  if (n >= 12) return vista(n, items, add, random);
  if (n >= 8) return buildReserve(n, items, add, random);
  if (n >= 4) {
    shapeGarden(n, add, random);
    return {
      theme: n,
      items,
      fish: [
        { goldfish: 5, koi: 2 },
        { moorish: 2, butterfly: 3, tang: 2 },
        { mandarin: 3, clown: 4, butterfly: 2 },
        { betta: 1, guppy: 7, tetra: 6 },
      ][n - 4],
      sand: [0, 1, 2, 0][n - 4],
    };
  }
  for (let side of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      let x = side * (0.28 + i * 0.09);
      add(
        [
          ["grass", "red", "grass", "fern"],
          ["red", "grass", "root", "lava"],
          ["stone", "stone", "grass", "moss"],
          ["fan", "tube", "stone", "fan"],
        ][n][i % 4],
        x,
        -0.9 + 0.18 * random(),
        1.14 + random() * 2.1 + 0.46 * (side > 0),
        random() * 40 - 20,
      );
      add(
        reef ? "stone" : n === 1 ? "lava" : "stone",
        side * ((side < 0 ? 0.165 : 0.255) + i * 0.1),
        -0.43 + random() * 0.38,
        0.46 + random() * 1.22,
        random() * 144,
      );
    }
    if (n < 2 && side === -1)
      add("root", side * 0.47, -0.15, side === -1 ? 2.77 : 1.16, side === -1 ? 5 : 158);
    if (n === 2) add("stone", side * 0.41, -0.3, side === 1 ? 3.4 : 2.6, 12);
    if (reef) add("fan", side * 0.36, -0.07, 2.26, 27);
    for (let i = 0; i < 12; i++)
      add(
        (reef
          ? ["tube", "fan", "stone"]
          : n === 2
            ? ["moss", "stone", "stone"]
            : ["moss", "fern", n === 1 ? "red" : "grass"])[i % 3],
        side * (0.16 + i * 0.064),
        0.08 + random() * 0.61,
        0.24 + random() * 0.68,
        random() * 40,
      );
  }
  for (let j = 0; j < 14; j++)
    add(
      j % 4 === 0 ? "stone" : reef ? "tube" : "moss",
      (j % 2 ? 1 : -1) * (0.11 + random() * 0.45),
      0.3 + random() * 0.52,
      0.16 + 0.28 * random(),
      (j * 29) % 154,
    );
  return {
    theme: n,
    items,
    fish: [{ tetra: 9, angel: 2, discus: 2 }, { tetra: 6, discus: 4 }, { koi: 5 }, { clown: 6, tang: 3 }][n],
    sand: 0,
  };
}
function seed() {
  return { ...habitat(12), light: 0, size: [90, 42, 38], air: true, logs: [], gear: "" };
}
function tankCapacity() {
  return state.size.join(" × ") + " cm · " + txt("{0} L gross", liters());
}
function summary() {
  const group = (k) => state.items.filter((d) => d.kind === k).length;
  const names = (keys, count) =>
    keys
      .filter(count)
      .map((k) => txt("{0} {1}", count(k), tr(labels[k])))
      .join(["zh", "ja"].includes(uiLocale()) ? "、" : ", ");
  return [
    "Shoal · " + tr(habitats[state.theme]) + " · " + tr(state.cycle ? "Day cycle" : lights[state.light]),
    tankCapacity(),
    ...(state.backdrop ? [tr("Beyond the glass") + " · " + tr(depths[state.backdrop])] : []),
    tr("Virtual stock") + " · " + (names(species, (k) => state.fish[k]) || tr("none")),
    tr("Scape") + " · " + (names(plants, group) || tr("empty")),
    tr("Care entries") + " · " + state.logs.length,
  ].join("\n");
}
function choose(id) {
  selected = id;
  tab = "garden";
  drawPanel(true);
}
function drawPanel(reset) {
  document.body.classList.toggle("placing", !!item() && tab === "garden");
  tabs(
    [
      ["garden", "Scape", "Sprout"],
      ["fish", "Fish", "Fish"],
      ["tank", "Tank", "Water"],
      ["care", "Care", "NotebookPen"],
    ],
    tab,
  );
  let d = item(),
    content = "";
  if (tab === "garden" && d) {
    content =
      heading(
        labels[d.kind],
        tool("erase", "Trash2", "Remove") + tool("deselect", "Check", "Done", "primary"),
      ) +
      '<div class="tip">' +
      tr("Drag in the water to place. Move down to bring closer.") +
      "</div>" +
      slider("size", "Size", d.size, 0.24, 4.2, "×", 0.02) +
      slider("angle", "Turn", d.angle, -180, 180, "°") +
      slider("x", "Across", d.x, -0.95, 0.95, "", 0.01) +
      slider("z", "Depth", d.z, -1, 1, "", 0.01) +
      row(btn("duplicate", "Duplicate", "Copy") + undoTools());
  } else if (tab === "garden") {
    content =
      heading(habitats[state.theme], tool("rack", "LibraryBig", "My aquariums") + undoTools()) +
      '<div class="scenes">' +
      habitats.map((_, i) => habitatCard(i)).join("") +
      "</div>" +
      bar(eyebrow("Specimens · 27"), btn("gallery", "All habitats", "LayoutGrid", "subtle")) +
      '<div class="catalog">' +
      [...plants.slice(21), ...plants.slice(0, 21)]
        .map((k) => btn("add:" + k, thumb(k) + esc(tr(labels[k])), "", "sample"))
        .join("") +
      "</div>" +
      row(
        btn("rack", "My tanks", "LibraryBig") +
          btn("list", txt("All {0}", state.items.length), "ListFilter") +
          tool("clear", "Trash2", "Clear scape"),
        "wrap",
      );
  } else if (tab === "fish") {
    content =
      heading(txt("{0} swimmers", population()), undoTools()) +
      muted("Tap a specimen to rotate it under three lights. This is a virtual collection.") +
      fishBook();
  } else if (tab === "tank") {
    content =
      heading("The water", tool("spec", "Settings2", "Tank dimensions")) +
      muted(tankCapacity()) +
      lightingDeck() +
      backdropDeck() +
      '<div class="skyList">' +
      lights
        .map((l, i) =>
          btn(
            "time:" + i,
            '<i style="background:linear-gradient(140deg,' +
              lampSet[i][1] +
              "," +
              lampSet[i][0] +
              ')"></i>' +
              tr(l),
            "",
            !state.cycle && state.light === i ? "lit" : "",
          ),
        )
        .join("") +
      "</div>" +
      "<h4>" +
      esc(tr("Lighting & water")) +
      "</h4>" +
      slider("lamp", "Key light", state.lamp ?? 100, 10, 160, "%") +
      slider("beams", "Light shafts", state.beams ?? 78, 0, 135, "%") +
      slider("refraction", "Caustics", state.refraction ?? 92, 0, 165, "%") +
      slider("clarity", "Water clarity", state.clarity ?? 72, 0, 100, "%") +
      btn("restoreLight", "Reset lighting", "RotateCcw") +
      "<h4>" +
      esc(tr("Substrate")) +
      "</h4>" +
      '<div class="floorTiles">' +
      ["River", "Basalt", "Shell", "Rose quartz"]
        .map((v, i) =>
          btn(
            "sand:" + i,
            '<img alt="" src="' + Strata.preview(i) + '"><span>' + esc(tr(v)) + "</span>",
            "",
            state.sand === i ? "lit" : "",
          ),
        )
        .join("") +
      "</div>" +
      "<h4>" +
      esc(tr("Atmosphere")) +
      "</h4>" +
      row(
        pick("air", state.air ? "Air on" : "Air off", state.air, "Water") +
          btn("freeze", paused ? "Resume" : "Pause", paused ? "Play" : "Pause") +
          btn("gallery", "Habitats", "LayoutGrid"),
        "wrap",
      ) +
      muted("The view adapts to the screen. Dimensions set the working width and gross volume.");
  } else {
    content =
      heading(
        "Care journal",
        tool("gear", "Settings2", "Equipment") + tool("log", "Plus", "New entry", "primary"),
      ) +
      (state.gear
        ? '<p class="paper">' + esc(state.gear) + "</p>"
        : muted("Keep notes about your real aquarium here.")) +
      row(btn("log", "New entry", "NotebookPen") + btn("gear", "Equipment", "SlidersHorizontal"), "wrap") +
      state.logs
        .map(
          (l, i) =>
            '<div class="spec">' +
            bar(eyebrow(rawCopy(l.day)) + tool("log:" + i, "SquarePen", "Edit entry")) +
            "<p>" +
            esc(l.text) +
            "</p></div>",
        )
        .join("");
  }
  const prior = $(".scenes")?.scrollLeft;
  panel(content, reset);
  const strip = $(".scenes");
  if (strip)
    strip.scrollLeft =
      reset ||
      prior == null ||
      !$(".current", strip) ||
      $(".current", strip).offsetLeft < prior ||
      $(".current", strip).offsetLeft > prior + strip.clientWidth
        ? Math.max(0, $(".current", strip).offsetLeft - 40)
        : prior;
}
function hud() {
  document.body.classList.toggle("calm", zen);
  head(
    tool(
      "light",
      state.cycle
        ? "Clock3"
        : [
            "Sun",
            "Sunset",
            "Moon",
            "Sun",
            "Sparkles",
            "Water",
            "Sunset",
            "Moon",
            "Drop",
            "Water",
            "Moon",
            "Sunset",
          ][state.light],
      txt("{0} · Change light", tr(state.cycle ? "Day cycle" : lights[state.light])),
    ) + tool("watch", "Maximize", "Observe"),
  );
  if (pool.dive.active) {
    $("#hud").innerHTML = pool.dive.overlay();
    return;
  }
  $("#hud").innerHTML = zen
    ? tool("watch", "Minimize2", "Return to editing", "exit") +
      btn("dive", pool.tracking() ? "Fish view" : "Dive in", "Mask", "enterTank fromWatch")
    : '<div class="glass">' +
      btn("dive", "Dive in", "Mask", "enterTank") +
      btn("feed", "Feed", "Fish") +
      tool("zoom", "ZoomIn", "Cycle zoom") +
      tool("photo", "Camera", "Save picture") +
      tool("freeze", paused ? "Play" : "Pause", paused ? "Resume" : "Pause") +
      "</div>";
}
function render() {
  if (!pool) pool = Pool();
  if (!item()) selected = null;
  pool.sync(state);
  hud();
  drawPanel();
}
function range(k, v, end) {
  if (["lamp", "beams", "refraction", "clarity", "parallax"].includes(k)) {
    state[k] = v;
    pool.setMode(state);
    return;
  }
  let d = item();
  if (!d) return;
  d[k] = v;
  pool.locate(d);
  if (end) badge();
}
function gallery() {
  modal(
    "Choose a habitat",
    muted("Switch habitats or save your current design first. Dimensions and care notes stay.") +
      '<div class="allHabitats">' +
      habitats.map((_, i) => habitatCard(i, true)).join("") +
      "</div>" +
      btn("rack", "My aquariums", "LibraryBig") +
      (has("images.recognize") ? btn("vision", "Design from photo", "Camera") : ""),
  );
}
function receive(text) {
  reference = text.slice(0, 450);
  proposal = /wreck|ship|banggai|沉船|帆船|沈没船|난파선/i.test(text)
    ? 12
    : /jelly|水母|クラゲ|해파리/i.test(text)
      ? 13
      : /rainbow|cory|彩虹鱼|鼠鱼|コリドラス|레인보우/i.test(text)
        ? 14
        : /seahorse|pillar|海马|石柱|タツノオトシゴ|해마/i.test(text)
          ? 15
          : /pagoda|bamboo|arowana|竹|龙鱼|アロワナ|대나무/i.test(text)
            ? 8
            : /amphora|stingray|陶罐|鳐|エイ|가오리/i.test(text)
              ? 9
              : /lionfish|cave|狮子鱼|洞窟|ミノカサゴ|동굴/i.test(text)
                ? 10
                : /quartz|crystal|水晶|紫晶|クォーツ|수정/i.test(text)
                  ? 11
                  : /kelp|海带|海藻|コンブ|昆布|다시마/i.test(text)
                    ? 5
                    : /lotus|lil(y|ies)|睡莲|荷花|睡蓮|スイレン|수련|연꽃/i.test(text)
                      ? 4
                      : /clam|lagoon|砗磲|潟湖|シャコガイ|ラグーン|대왕조개|석호/i.test(text)
                        ? 6
                        : /betta|guppy|斗鱼|孔雀鱼|ベタ|グッピー|베타|구피/i.test(text)
                          ? 7
                          : /reef|coral|saltwater|珊瑚|海水|サンゴ|산호|바닷물/i.test(text)
                            ? 3
                            : /rock|stone|koi|岩|石|锦鲤|錦鯉|바위|비단잉어/i.test(text)
                              ? 2
                              : /wood|creek|amber|沉木|溪|琥珀|流木|小川|유목|개울|호박빛/i.test(text)
                                ? 1
                                : 0;
  review();
}
function review() {
  modal(
    "Photo & text study",
    '<div class="paper">' +
      esc(reference) +
      "</div>" +
      muted("Choose a starting scene. This will replace the current fish and scape.") +
      row(habitats.map((s, i) => pick("propose:" + i, s, proposal === i)).join(""), "wrap") +
      "<h4>" +
      esc(tr("Proposed stock")) +
      "</h4>" +
      row(
        Object.keys(habitat(proposal).fish)
          .map((k) => '<div style="width:65px">' + thumb(k).replace("<img", '<img width="65"') + "</div>")
          .join(""),
      ) +
      primary("theme:" + proposal, txt("Apply {0}", tr(habitats[proposal])), "Check"),
  );
}
async function act(a, [k, v]) {
  if (a.startsWith("dive") || a === "ride") return pool.dive.action(a, k);
  if (a === "section") {
    fishSection = k;
    drawPanel(true);
    return;
  }
  if (a === "study") return viewSpecimen(k);
  if (a === "portraitShot") return takePicture($("#plinth canvas"));
  if (a === "closeLook") {
    portraitZoom = !portraitZoom;
    const b = $("[data-act=closeLook]");
    b.setAttribute("aria-pressed", String(portraitZoom));
    b.innerHTML = icon(portraitZoom ? "ZoomOut" : "ZoomIn");
    return;
  }
  if (a === "portrait") {
    portraitLamp = (portraitLamp + 1) % 3;
    $(".specLight [data-act=portrait]").innerHTML = icon(["Sun", "Sunset", "Moon"][portraitLamp]);
    return;
  }
  if (a === "backFish") return closeModal();
  if (a === "introduce") {
    writable();
    must(population() < 28, "This tank supports up to 28 animated fish.");
    edit(() => (state.fish[k] = (state.fish[k] || 0) + 1));
    closeModal();
    notify(txt("{0} added", tr(labels[k])));
    return;
  }
  if (a === "rack") return saveRack();
  if (a === "pinTank") {
    const name = val("saveAs");
    must(name && name.length <= 48, "Give the tank a name of 1 to 48 characters.");
    edit(() => {
      state.rack ??= [];
      must(state.rack.length < 10, "Your shelf holds ten tanks. Remove a copy first.");
      state.rack.unshift({ name, date: today(), scape: copyTank() });
    });
    return saveRack();
  }
  if (a === "preview") return previewHabitat(+k);
  if (a === "dropTank")
    return modal(
      "Remove saved tank?",
      muted(rawCopy(txt("Remove {0} from your shelf? Your current aquarium stays.", state.rack[+k].name))) +
        row(primary("dropYes:" + k, "Remove", "Trash2") + btn("rack", "Cancel")),
    );
  if (a === "dropYes") {
    edit(() => state.rack.splice(+k, 1));
    return saveRack();
  }
  if (a === "openTank") {
    edit(() => {
      const c = clone(state.rack[+k].scape);
      delete c.language;
      Object.assign(
        state,
        {
          backdrop: 0,
          parallax: 75,
          lamp: 100,
          beams: 78,
          refraction: 92,
          clarity: 72,
          cycle: false,
          sparks: false,
        },
        c,
      );
      selected = null;
      tab = "garden";
      pool.view(0);
    });
    closeModal();
    drawPanel(true);
    return;
  }
  if (a === "tab") {
    selected = null;
    tab = k;
    drawPanel(true);
    return;
  }
  if (a === "watch") {
    zen = !zen;
    if (zen) {
      paused = false;
      notify("Tap a fish to follow · Tap open water to feed");
    }
    selected = null;
    hud();
    drawPanel();
    return;
  }
  if (a === "freeze") {
    paused = !paused;
    hud();
    drawPanel();
    return;
  }
  if (a === "zoom") {
    notify(txt("{0}% · Drag open water to pan", Math.round(pool.zoom() * 100)));
    return;
  }
  if (a === "feed") {
    paused = false;
    pool.feed();
    hud();
    drawPanel();
    return;
  }
  if (a === "photo") return takePicture(pool.glass);
  if (a === "deselect") return choose(null);
  if (a === "list")
    return modal(
      "In the tank",
      state.items.map((d, i) => btn("locate:" + d.id, i + 1 + " · " + esc(tr(labels[d.kind])))).join("") ||
        muted("Tap a specimen to add it."),
    );
  if (a === "locate") {
    closeModal();
    choose(k);
    pool.view(item().x);
    return;
  }
  if (a === "gallery") return gallery();
  if (a === "cove")
    return covePanel(
      (has("images.recognize") ? btn("vision", "Design from photo", "Camera") : "") +
        btn("backup", "Export project", "Download"),
      "Suggest three compositional adjustments to this virtual aquarium. Do not give real animal care instructions.",
    );
  if (a === "vision")
    return waiting(async () => {
      let opts = {
        prompt: tr(
          "Describe the main aquascape layout in one sentence. Begin with the nearest of PLANTED, CREEK, STONE, REEF.",
        ),
      };
      if (ctx().phone) {
        must(has("camera.capture"), "Open on Mac to select an image.");
        let p = await host.camera.capture();
        if (!p) return;
        opts.image = p.photos[0].dataUrl;
      }
      let r = await host.images.recognize(opts);
      if (r?.text) receive(r.text);
    });
  if (a === "propose") {
    proposal = +k;
    return review();
  }
  if (a === "spec")
    return modal(
      "Tank dimensions",
      muted("Outside measurements in centimeters.") +
        row(
          ["Length", "Depth", "Height"]
            .map((label, i) => measured("side" + i, label, state.size[i]))
            .join(""),
        ) +
        primary("dimensions", "Set dimensions", "Check"),
    );
  if (a === "gear")
    return modal(
      "Equipment",
      field("work", "Filters, lights and supplies", state.gear, "LED bar · spare pads", true) +
        primary("equipment", "Save equipment", "Check"),
    );
  if (a === "log")
    return modal(
      k ? "Edit care entry" : "New care entry",
      field("day", "Date", state.logs[k]?.day || today()) +
        field(
          "work",
          "Task and observation",
          state.logs[k]?.text || "",
          "Trim, filter clean, water test…",
          true,
        ) +
        primary("entry:" + (k || ""), "Save entry", "Check") +
        (k ? btn("delete:" + k, "Delete", "Trash2") : ""),
    );
  if (a === "clear")
    return modal(
      "Clear all planting?",
      muted("The fish, equipment and log will stay.") + primary("empty", "Clear scape", "Trash2"),
    );
  writable();
  edit(() => {
    if (a === "add" || a === "duplicate") {
      must(state.items.length < 100, "Remove a specimen first. The limit is 100.");
      let d =
        a === "duplicate"
          ? { ...item(), x: clamp(item().x + 0.1, -0.92, 0.92), id: uid() }
          : makeItem(k, pool.center(), 0.43, 1.16);
      state.items.push(d);
      selected = d.id;
    }
    if (a === "erase") {
      state.items = state.items.filter((d) => d.id !== selected);
      selected = null;
    }
    if (a === "empty") {
      state.items = [];
      selected = null;
    }
    if (a === "stock") {
      if (+v < 0 && !state.fish[k]) return;
      must(+v < 0 || population() < 28, "This tank supports up to 28 animated fish.");
      state.fish[k] = Math.max(0, (state.fish[k] || 0) + Number(v));
    }
    if (a === "theme") {
      Object.assign(state, { backdrop: 0, parallax: 75 }, habitat(+k), {
        light: habitatLight[+k],
        cycle: false,
        sparks: +k === 10 || +k === 13,
        lamp: 100,
        beams: 78,
        refraction: 92,
        clarity: 72,
      });
      selected = null;
      tab = "garden";
      pool.view(0);
    }
    if (a === "depth") state.backdrop = +k;
    if (a === "plankton") state.sparks = !state.sparks;
    if (a === "cycle") {
      state.cycle = !state.cycle;
      if (state.cycle) paused = false;
    }
    if (a === "light" || a === "time") state.cycle = false;
    if (a === "light") state.light = (state.light + 1) % lights.length;
    if (a === "time") state.light = +k;
    if (a === "sand") state.sand = +k;
    if (a === "restoreLight") Object.assign(state, { lamp: 100, beams: 78, refraction: 92, clarity: 72 });
    if (a === "air") state.air = !state.air;
    if (a === "dimensions") state.size = [0, 1, 2].map((i) => num("side" + i, 10, 500));
    if (a === "equipment") {
      must(val("work").length <= 2000, "Keep equipment notes under 2,000 characters.");
      state.gear = val("work");
    }
    if (a === "delete") state.logs.splice(+k, 1);
    if (a === "entry") {
      const l = { text: val("work"), day: val("day") };
      must(validDate(l.day) && l.text, "Enter a date as YYYY-MM-DD and a note.");
      if (k) state.logs[+k] = l;
      else state.logs.unshift(l);
      state.logs.sort((x, y) => y.day.localeCompare(x.day));
    }
  });
  closeModal();
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && zen && !pool?.dive.active && !e.defaultPrevented) run("watch");
});
start();

function plateCount() {
  return habitats.length;
}
function setPlate(i) {
  Object.assign(state, { backdrop: 0 }, habitat(i), { light: habitatLight[i], sparks: i === 13 || i === 10 });
  render();
}
