// Second courses belong to the twelve fictional storefronts. They never generate visits.
const specials = [
  [
    "dumpling",
    "Steamed dumplings",
    "The lid came off in a cloud of steam. We counted the pleats before taking the first bite.",
  ],
  ["pancake", "Blueberry pancakes", "A cold square of butter slid through a pool of maple syrup."],
  ["parfait", "Berry parfait", "The long spoon reached every layer in the glass."],
  ["steak", "Steak with rosemary", "The little potatoes picked up all the juices from the board."],
  ["lasagna", "Lasagna al ragù", "I asked for the corner piece. Twice as many crisp edges."],
  [
    "tempura",
    "Prawn tempura udon",
    "I ate one prawn while it was crisp and let the other soak up the broth.",
  ],
  [
    "sundae",
    "Chocolate waffle sundae",
    "We broke the waffle into pieces to scoop up the last of the ice cream.",
  ],
  ["sushi", "Nigiri assortment", "A row of little brushstrokes on a glazed plate."],
  ["nachos", "Avocado nachos", "We both reached for the same chip, the one with all the corn."],
  ["matcha", "Matcha cream roll", "A green spiral and the first strawberries of the season."],
  ["focaccia", "Rosemary focaccia", "The olive oil collected in every dimple of the warm bread."],
  ["tiramisu", "Tiramisu & espresso", "I drew a tiny heart in the cocoa with the tip of my spoon."],
];
const courses = () => [...types, ...specials.map((p) => p[0])];
function dishOf(k) {
  const idx = courses().indexOf(k);
  const v = sample[idx % types.length],
    d = visits(v);
  const special = specials[idx - types.length];
  return { v, idx, name: special ? tr(special[1]) : d.dish, note: special ? tr(special[2]) : d.memory };
}
let menuGroup = 0,
  mealKey,
  azimuthShift = 0,
  brightness = 100,
  fineLight = false;
const plateSaved = (k) => state.tables?.[k];
let reviewedPose;
function tablePose() {
  return { cloth, light: diningLight, turn: azimuthShift, power: brightness, ...room?.pose() };
}
function matchesSetup(key, pose) {
  const remembered = plateSaved(key);
  return remembered && Object.keys(pose).every((k) => remembered[k] === pose[k]);
}
function syncPin() {
  const pin = $(".setupButton");
  if (!pin || !room) return;
  const mode = plateSaved(mealKey) ? (matchesSetup(mealKey, tablePose()) ? "remove" : "update") : "add";
  if (pin.dataset.mode === mode) return;
  const active = pin.contains(document.activeElement);
  pin.innerHTML = photoAction(mealKey, mode === "update");
  pin.dataset.mode = mode;
  if (active) pin.firstElementChild.focus({ preventScroll: true });
}
function plateSummary() {
  const pose = $("#plateContext") ? reviewedPose : room?.pose();
  return [
    "Encore · " + dishOf(mealKey).name,
    tr("Fictional practice only."),
    tr(textiles[cloth]) + " · " + tr(lighting[diningLight]),
    tr("Light angle") + " " + azimuthShift + "° · " + tr("Brightness") + " " + brightness + "%",
    pose?.topDown
      ? tr("Overhead view")
      : tr("Camera elevation") + " " + Math.round(((pose?.pitch ?? 0.75) * 180) / Math.PI) + "°",
    pose?.magnify ? tr("Detail view") : "",
  ]
    .filter(Boolean)
    .join("\n");
}
function lightingAdvice() {
  reviewedPose = room?.pose();
  covePanel(
    '<div id="plateContext">' + btn("returnPlate", "Back", "ArrowLeft") + "</div>",
    "Suggest one adjustment to the light or camera using the supplied table settings. You cannot see the photo.",
    "returnPlate",
  );
}
function photoAction(k, changed = false) {
  const saved = plateSaved(k);
  return tool(
    "tablePin",
    changed ? "RefreshCw" : saved ? "CheckCheck" : "Bookmark",
    changed ? "Update setup" : saved ? "Remove setup" : "Save setup",
    saved && !changed ? "kept" : "",
  );
}
function saveSetup() {
  if (!room) return;
  const key = mealKey;
  const next = tablePose();
  const same = matchesSetup(key, next);
  edit(() => {
    state.tables ??= {};
    if (same) delete state.tables[key];
    else state.tables[key] = next;
  }, false);
  syncPin();
  notify(same ? "Setup removed" : "Setup saved");
}
function restoreSetup(k) {
  const s = plateSaved(k);
  if (s) {
    cloth = s.cloth;
    diningLight = s.light;
    azimuthShift = s.turn;
    brightness = s.power;
  } else {
    cloth = -1;
    diningLight = -1;
    azimuthShift = 0;
    brightness = 100;
  }
  samplePlate(k, s);
}
function detailsLight() {
  return (
    bar(
      btn("fineLight", "Light controls", "SlidersHorizontal", fineLight ? "picked" : ""),
      btn(
        "plate:" +
          (specials.some((p) => p[0] === mealKey)
            ? types[specials.findIndex((p) => p[0] === mealKey)]
            : specials[types.indexOf(mealKey)][0]),
        "Other dish",
        "ArrowRightLeft",
      ),
    ) +
    (fineLight
      ? '<div class="lampControls">' +
        slider("turn", "Light angle", azimuthShift, -180, 180, "°", 5) +
        slider("power", "Brightness", brightness, 30, 145, "%", 5) +
        btn("standardLamp", "Reset light", "RotateCcw") +
        "</div>"
      : "")
  );
}
function range(key, v) {
  if (key === "turn") azimuthShift = v;
  if (key === "power") brightness = v;
  room?.aim();
  syncPin();
}
function tableMenu() {
  const names = ["All dishes", "Specials", "Saved setups"];
  const keys = courses().filter((k, i) => menuGroup === 0 || (menuGroup === 1 ? i >= 12 : plateSaved(k)));
  const featured = keys
    .map((k) => {
      const { v, idx, name } = dishOf(k);
      return btn(
        "selectDish:" + k,
        '<img alt="" draggable="false" loading="lazy" src="' +
          (MENU[idx] || Dishes.art(v.type)) +
          '">' +
          (plateSaved(k) ? '<i class="pinned">' + icon("Bookmark", 14) + "</i>" : "") +
          "<div>" +
          eyebrow(counter(idx + 1) + " / " + v.name) +
          "<b>" +
          esc(name) +
          "</b></div>",
        "",
        "menuCard",
      );
    })
    .join("");
  modal(
    "Table for one",
    '<div class="menuTabs">' +
      names.map((n, i) => pick("menuGroup:" + i, tr(n), i === menuGroup)).join("") +
      "</div>" +
      (featured
        ? '<div class="menuCards">' + featured + "</div>"
        : muted("Tap the bookmark on a dish to save its lighting, table and camera angle.")),
    "diningRoom",
  );
}
function samplePlate(k, pose) {
  const { v, idx: i, name, note } = dishOf(k);
  const keys = courses();
  mealKey = k;
  if (cloth < 0) cloth = [0, 1, 2, 0, 3, 0, 2, 1, 3, 1, 0, 2, 3, 5, 4, 4, 1, 3, 2, 4, 5, 3, 0, 1][i];
  if (diningLight < 0)
    diningLight = [0, 2, 2, 1, 0, 0, 2, 0, 2, 0, 0, 3, 4, 0, 5, 4, 2, 0, 5, 5, 2, 5, 4, 0][i];
  modal(
    name,
    '<div class="tablePic"><div id="diningStage"></div><div class="shotBar"><span class="setupButton">' +
      photoAction(k) +
      "</span>" +
      tool("overhead", "Focus", "Overhead view") +
      tool("tighter", "ZoomIn", "Detail view") +
      tool("savePlate", "Camera", "Save picture") +
      '</div><span class="handNote">' +
      esc(tr("Drag to turn")) +
      "</span></div>" +
      bar(
        tool("plate:" + keys[(i + keys.length - 1) % keys.length], "ChevronLeft", "Previous dish"),
        btn("menu", counter(i + 1) + " / " + keys.length + " · " + esc(v.name), "Grid2X2", "tableNav"),
        tool("plate:" + keys[(i + 1) % keys.length], "ChevronRight", "Next dish"),
      ) +
      '<div id="styling">' +
      tableSettings() +
      '</div><div id="fineLight">' +
      detailsLight() +
      "</div>" +
      muted(rawCopy(note)) +
      row(
        (practice() ? primary("see:" + v.id, "Visit this shop", "ArrowUpRight") : "") +
          btn("mealCove", "Cove", "Sparkles") +
          btn("passport", "Passport", "BookOpen"),
        "wrap",
      ),
    "diningRoom",
  );
  room?.dispose();
  const container = $("#diningStage");
  try {
    room = platedScene(k, container, pose);
    syncPin();
  } catch (e) {
    container.innerHTML = MENU[i] ? '<img class="plate" src="' + MENU[i] + '" alt="">' : dishArt(v.type);
    $(".shotBar").hidden = $(".handNote").hidden = $("#styling").hidden = $("#fineLight").hidden = true;
    console.error(e.message);
  }
}
// One small panoramic studio serves every dish. Window strips shape the specular
// reflections on glaze, ice, sauce and silver without a network request.
let studioMap;
function tableStudio() {
  if (studioMap) return studioMap;
  const panorama = drawCanvas(768, 384, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    for (const [x, c] of [
      [0, "#e6e1d7"],
      [0.22, "#716861"],
      [0.27, "#baaaa0"],
      [0.42, "#524741"],
      [0.48, "#242426"],
      [0.56, "#544139"],
      [0.8, "#98785d"],
      [1, "#604a3e"],
    ])
      g.addColorStop(x, c);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (const x of [43, 450, 603]) {
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 2; j++) {
          ctx.fillStyle = x === 603 ? "#a9c6dd" : "#fffbeb";
          ctx.fillRect(x + i * 29, 67 + j * 55, 26, 51);
        }
      ctx.fillStyle = "#272321";
      ctx.fillRect(x + 89, 60, 13, 123);
    }
    for (const x of [227, 310, 352, 706]) {
      const l = ctx.createRadialGradient(x, 127, 0, x, 127, 18);
      l.addColorStop(0, "#fff1b7");
      l.addColorStop(0.22, "#ffcc7f");
      l.addColorStop(1, "#ffbc5900");
      ctx.fillStyle = l;
      ctx.fillRect(x - 18, 109, 36, 36);
    }
  });
  studioMap = new T.CanvasTexture(panorama);
  studioMap.mapping = T.EquirectangularReflectionMapping;
  studioMap.colorSpace = T.SRGBColorSpace;
  return studioMap;
}
