// Atlas order is immutable. Existing notes refer to specimen numbers and view-specific coordinates.
const folios = [
  ["Field notes", "Follow a color", "Six encounters in changing light", 0, habitatAtlas, atlas],
  [
    "Woodland",
    "Under the oaks",
    "Look for repeating textures",
    7,
    "data:image/webp;base64,__ASSET:wood-field.webp__",
    "data:image/webp;base64,__ASSET:wood-plate.webp__",
  ],
  [
    "Seashore",
    "At low tide",
    "Trace spirals and symmetry",
    12,
    "data:image/webp;base64,__ASSET:shore-field.webp__",
    "data:image/webp;base64,__ASSET:shore-plate.webp__",
  ],
  [
    "Pond",
    "Still water",
    "Find shapes on the surface",
    18,
    "data:image/webp;base64,__ASSET:pond-field.webp__",
    "data:image/webp;base64,__ASSET:pond-plate.webp__",
  ],
];
const volume = (n) => Math.floor(n / 6);
const artwork = (i, natural) => folios[volume(i)][natural ? 4 : 5];

entries.push(
  [
    "Red squirrel",
    "Sciurus vulgaris",
    "Pine hollow",
    "A cone turned between two small paws. The long hairs along the tail caught the sun.",
    4,
    7,
    "10-03",
  ],
  [
    "Tawny owl",
    "Strix aluco",
    "Old oak",
    "Two dark eyes in a wreath of fine feathers. On the branch below, a pale patch of lichen.",
    1,
    7,
    "11-18",
  ],
  [
    "Oak acorns",
    "Quercus",
    "Old oak",
    "Two smooth nuts in rough little cups. Each leaf curled at a different angle.",
    2,
    7,
    "09-16",
  ],
  [
    "Fly agaric",
    "Amanita muscaria",
    "Birch path",
    "A scarlet dome with scattered pale flecks. The smallest cap barely cleared the moss.",
    3,
    5,
    "10-11",
  ],
  [
    "Stag beetle",
    "Lucanidae",
    "Fallen trunk",
    "Curved mahogany jaws against split bark. A fine seam ran down the back.",
    0,
    7,
    "07-03",
  ],
  [
    "Amethyst deceiver",
    "Laccaria amethystina",
    "Beech hollow",
    "Three violet caps stood above the dry leaves. A low view revealed the ridges underneath.",
    3,
    6,
    "10-21",
  ],
  [
    "Sea star",
    "Asteroidea",
    "West pool",
    "The surface looked almost granular. Five arms fitted into hollows in the rock.",
    4,
    3,
    "04-19",
  ],
  [
    "Oystercatcher",
    "Haematopus ostralegus",
    "Sand flats",
    "A vivid bill above a mirror of wet sand. Its reflection broke into pieces at each step.",
    1,
    5,
    "02-04",
  ],
  [
    "Whelk shell",
    "Buccinidae",
    "Strand line",
    "A spiral of cream and russet. Thin lines crossed the darker bands near the opening.",
    4,
    7,
    "03-22",
  ],
  [
    "Shore crab",
    "Brachyura",
    "West pool",
    "Two pincers framed a small patch of bare stone. Gold flecks broke up the olive shell.",
    4,
    2,
    "08-23",
  ],
  [
    "Sea anemone",
    "Actiniaria",
    "Rock ledge",
    "A soft ring of lavender shifted in the current. The tips were paler than the center.",
    4,
    6,
    "05-27",
  ],
  [
    "Bladderwrack",
    "Fucus vesiculosus",
    "Harbor rocks",
    "The frond forked again and again. Little golden bubbles sat in pairs along its length.",
    4,
    3,
    "09-07",
  ],
  [
    "Mandarin duck",
    "Aix galericulata",
    "Reed bed",
    "Two orange sails rose above a narrow wake. The water held an upside-down wash of copper.",
    1,
    3,
    "03-05",
  ],
  [
    "Red dragonfly",
    "Anisoptera",
    "Reed bed",
    "The wings seemed to vanish whenever the light shifted. A scarlet line remained.",
    0,
    5,
    "08-07",
  ],
  [
    "Water lily",
    "Nymphaea",
    "South pond",
    "Petals overlapped in loose rings. A wedge of dark water interrupted the round pad.",
    2,
    4,
    "06-16",
  ],
  [
    "Tree frog",
    "Anura",
    "Willow pool",
    "The smallest points of contact were almost circular. A dark line ran through the eye.",
    4,
    2,
    "05-13",
  ],
  [
    "Yellow iris",
    "Iris pseudacorus",
    "Marsh edge",
    "Three yellow folds drooped over upright leaves. Fine brown strokes met near the throat.",
    2,
    3,
    "05-30",
  ],
  [
    "Crested grebe",
    "Podiceps cristatus",
    "South pond",
    "A black crest stood up in the wind. Ripples made the white neck look longer in reflection.",
    1,
    7,
    "04-08",
  ],
);

// Crop centers are percentages within each field illustration, never coordinates from a user's photo.
const clues = [
  [
    31,
    41,
    "Follow the dark lines through the blue.",
    "Find a surface that changes color when you take one step sideways.",
  ],
  [
    52,
    25,
    "A white dash sits between orange and blue.",
    "Watch a bird from a distance. Which colors disappear when it turns?",
  ],
  [
    26,
    64,
    "Look for a spiral beside repeating leaflets.",
    "Find the youngest leaf on a plant. Sketch its outline with a single stroke.",
  ],
  [
    55,
    46,
    "Trace the folds beneath the golden rim.",
    "Look for a repeating line in the shade. Does it branch or stay parallel?",
  ],
  [
    70,
    38,
    "Look for a small ring on pale green.",
    "Where do you see a pair of matching marks? Compare their edges.",
  ],
  [
    52,
    41,
    "Dark dots circle a green center.",
    "Study a flower against the sky. Where does the light pass through?",
  ],
  [
    76,
    57,
    "Scales meet a set of tiny curved fingers.",
    "Look for signs left by a feeding animal. Describe the marks without guessing who made them.",
  ],
  [
    45,
    23,
    "Feathers form arcs around two dark pools.",
    "Find a face-like pattern in bark or foliage. What makes it look familiar?",
  ],
  [
    49,
    46,
    "Look for a rough cup over a smooth oval.",
    "Compare two fallen seeds in place. What texture appears on just one?",
  ],
  [
    54,
    22,
    "Raised pale flecks sit on a scarlet dome.",
    "Count pale and dark patches in a small area. Observe fungi without touching them.",
  ],
  [
    31,
    22,
    "Notice the inward points along a curved edge.",
    "Follow a beetle with your eyes. Which part moves first when it turns?",
  ],
  [
    53,
    30,
    "Violet lines fan out from a central stem.",
    "Observe a shape from two heights. What appeared only in the lower view?",
  ],
  [
    49,
    44,
    "Rows of pale bumps spread from a center.",
    "Find a radial pattern and count its arms from where you stand.",
  ],
  [
    78,
    30,
    "A sharp orange wedge projects from black.",
    "Look at a shorebird from afar. Compare bill length with the width of its head.",
  ],
  [
    32,
    31,
    "Pale stripes wrap around a narrowing spiral.",
    "Follow a spiral from the outside in. Which gap is widest?",
  ],
  [
    35,
    61,
    "A jointed limb ends in two dark points.",
    "Watch a moving animal without approaching it. Which way does its body face as it moves?",
  ],
  [
    57,
    42,
    "Curved lilac tips surround a hollow.",
    "Watch a submerged shape through one ripple. What changes when the water settles?",
  ],
  [
    52,
    38,
    "Notice the paired amber beads beside a branching ribbon.",
    "Trace one fork in a floating frond. How many tips can you see beyond it?",
  ],
  [
    29,
    52,
    "An orange sail rises beside a pale stripe.",
    "Trace a bird’s wake. Where does its reflection first break apart?",
  ],
  [
    49,
    38,
    "A red bar divides transparent panes.",
    "Look through a translucent surface. Record which lines stay visible.",
  ],
  [
    52,
    42,
    "A cluster of gold sits within several white rings.",
    "Count layers of petals from a distance. How do the outer petals differ?",
  ],
  [
    54,
    69,
    "Look for round pads at the end of narrow toes.",
    "Find a leaf carrying a tiny weight. Does its edge bend?",
  ],
  [
    48,
    56,
    "Dark strokes run along a folded yellow surface.",
    "Choose a flower and follow one line from the edge toward its center.",
  ],
  [
    63,
    30,
    "Black spikes rise above a chestnut ruff.",
    "Watch a waterbird turn. Which details in its outline change most?",
  ],
];
let drawer = -1,
  cabinet = [],
  round,
  observationPrompt = "";
const progress = (n) => !!state.matches?.includes(n);
const stops = (route) => Array.from({ length: 6 }, (_, i) => route * 6 + i);
const matched = (route) => stops(route).filter(progress).length;
const walkCount = () => clues.filter((_, i) => progress(i)).length;
const specimen = (sample) => ({ sample, name: entries[sample][0], kind: entries[sample][4] });

// Keep new prints virtual until edited, so a nearly full 1.3 notebook can still open.
function browseIndex() {
  const ids = new Set(state.items.map((q) => q.id));
  const newest = (q) => q.sample >= 6;
  cabinet = state.items
    .filter((q) => !newest(q))
    .concat(
      state.items
        .filter(newest)
        .concat(
          seed(true)
            .items.slice(6)
            .filter((q) => !ids.has(q.id) && !state.hiddenPrints?.includes(q.id)),
        )
        .sort((a, b) => a.sample - b.sample),
    );
}
function retain(q) {
  const i = state.items.findIndex((v) => v.id === q.id);
  if (i >= 0) state.items[i] = q;
  else if (q.sample != null) state.items.push(q);
  else state.items.unshift(q);
}
function routeRibbon() {
  const featured = drawer < 0 ? 1 : drawer;
  return (
    '<div class="folioBar">' +
    btn(
      "walks",
      '<span class="seal">' +
        plate(specimen(folios[featured][3]), false) +
        "</span><span><small>FIELD WALKS &nbsp; / &nbsp; " +
        walkCount() +
        " OF 24</small><strong>Match the detail</strong></span>" +
        icon("ChevronRight", 16),
      "",
      "walkInvite",
    ) +
    '<div class="drawers">' +
    ["All", ...folios.map((r) => r[0])]
      .map((n, j) => btn("drawer:" + (j - 1), n, "", drawer === j - 1 ? "on" : ""))
      .join("") +
    "</div></div>"
  );
}
function walks() {
  modal(
    "Field walks",
    '<div class="row between"><small>Match a close-up to its printed plate.</small><b>' +
      walkCount() +
      ' / 24</b></div><div class="trailGrid">' +
      folios
        .map(([place, title, sub, image], i) =>
          btn(
            "walk:" + i,
            plate(specimen(image), true) +
              "<span><small>0" +
              (i + 1) +
              " &nbsp; / &nbsp; " +
              place +
              "</small><strong>" +
              title +
              "</strong><span>" +
              sub +
              '</span><span class="punches">' +
              stops(i)
                .map((n) => '<i class="' + (progress(n) ? "punched" : "") + '"></i>')
                .join("") +
              "<b>" +
              matched(i) +
              "/6</b></span></span>",
            "",
            "walkTicket",
          ),
        )
        .join("") +
      "</div><small>Illustrated studies for close looking. Your personal records stay separate.</small>",
    "wide",
  );
  mount();
}
function startMatch(route, repeat = false) {
  const pending = stops(route).filter((n) => !progress(n));
  const order = repeat || !pending.length ? stops(route) : pending;
  round = { route, order, step: 0, results: [], attempts: [] };
  deal();
}
function deal() {
  const { route, order, step } = round,
    n = order[step];
  const rest = stops(route).filter((v) => v !== n);
  const take = () => rest.splice(Math.floor(Math.random() * rest.length), 1)[0];
  round.options = [take(), take()];
  round.options.splice(Math.floor(Math.random() * 3), 0, n);
  round.attempts = [];
  showMatch();
}
function showMatch() {
  const { route, order, step, options, attempts } = round,
    n = order[step],
    [x, y, hint, prompt] = clues[n],
    correct = attempts.includes(n);
  const lens =
    '<div class="glass ' +
    (correct ? "reveal" : "") +
    '" style="--cx:' +
    x +
    "%;--cy:" +
    y +
    '%">' +
    plate(specimen(n), true) +
    "</div>";
  const buttons = options
    .map((v) =>
      btn(
        "guess:" + v,
        plate(specimen(v), false) + "<span>" + entries[v][0] + "</span>",
        "",
        "pick" + (attempts.includes(v) ? " missed" : ""),
      ),
    )
    .join("");
  modal(
    folios[route][1],
    '<div class="stepLine">' +
      btn("walks", "Walks", "ArrowLeft", "ghost") +
      '<span class="grow"></span><small>' +
      (step + 1) +
      " / " +
      order.length +
      "</small></div>" +
      '<div class="studyDesk">' +
      lens +
      '<div class="question">' +
      (correct
        ? "<h2>" +
          entries[n][0] +
          "</h2><em>" +
          entries[n][1] +
          "</em><p>" +
          entries[n][3] +
          '</p><div class="exercise"><h4>On your next walk</h4>' +
          prompt +
          '</div><div class="row wrap">' +
          btn("fieldnote:" + n, "Observe", "Plus") +
          btn(
            "nextMatch",
            step + 1 === order.length ? "Finish" : "Next detail",
            "ChevronRight",
            "primary grow",
          ) +
          "</div>"
        : '<h3>Which plate fits?</h3><p role="status">' +
          (attempts.length ? hint : "Look closely at the colors, edges and textures.") +
          '</p><div class="picks">' +
          buttons +
          "</div>") +
      "</div></div>",
    "wide",
  );
  mount();
  for (const v of attempts) $(".pick[data-act='guess:" + v + "']")?.setAttribute("aria-disabled", "true");
}
function guess(n) {
  const { order, step, attempts, options } = round,
    target = order[step];
  if (!options.includes(n) || attempts.includes(n) || attempts.includes(target)) return;
  if (n === target) {
    if (!progress(n) && editable()) edit(() => (state.matches ??= []).push(n));
    round.results.push(n);
  }
  attempts.push(n);
  showMatch();
}
function finishWalk() {
  const { route, results } = round;
  modal(
    "Walk complete",
    '<div class="bookEnd"><h4>' +
      folios[route][1] +
      " &nbsp; / &nbsp; " +
      results.length +
      ' matched</h4><div class="stamps">' +
      results
        .map((n) => btn("fieldnote:" + n, plate(specimen(n), false), "", "seal", entries[n][0]))
        .join("") +
      "</div><p>" +
      (editable()
        ? "Choose a print for your next field note."
        : "Read-only session. Matches are not saved.") +
      "</p></div>" +
      btn("drawer:" + route, "Browse this collection", "BookOpen", "primary") +
      btn("walks", "Choose another walk", "ArrowLeft") +
      btn("replay:" + route, "Practice all six", "RefreshCw", "ghost"),
  );
  mount();
}
async function walkAction(a, i) {
  if (a === "walks") return walks();
  if (a === "drawer") {
    const wanted = +i,
      comparing = compareKey;
    resetFilters();
    compareKey = comparing;
    drawer = wanted;
    tab = "cabinet";
    closeModal();
    render();
    return;
  }
  if (a === "walk" || a === "replay") return startMatch(+i, a === "replay");
  if (a === "guess") return guess(+i);
  if (a === "nextMatch" && round?.attempts.includes(round.order[round.step])) {
    if (++round.step === round.order.length) return finishWalk();
    return deal();
  }
  if (a === "prompt") {
    captureForm();
    return waiting(async () => {
      const suggestion = await host.ai.generateLocal(
        "Write one short, precise observation exercise for a nature walk. Use only sight and sound. Do not recommend contact, collecting or consumption. Explore this idea from another angle: " +
          clues[form.inspiredBy][3],
      );
      if (!suggestion || !$("[data-act=saveitem]")) return;
      observationPrompt = suggestion.trim().slice(0, 300);
      editor();
    });
  }
  if (a === "fieldnote") {
    observationPrompt = clues[+i][3];
    form = { inspiredBy: +i, kind: entries[+i][4], color: entries[+i][5], date: today(), marks: [] };
    return editor();
  }
}
