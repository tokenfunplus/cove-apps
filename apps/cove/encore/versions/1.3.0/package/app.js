const types = [
    "bistro",
    "bakery",
    "cafe",
    "grill",
    "pasta",
    "noodle",
    "gelato",
    "seafood",
    "taco",
    "tea",
    "pizza",
    "chocolatier",
  ],
  occasions = ["Solo", "Friends", "Date", "Family", "Lunch", "Celebration"],
  weather = ["Dusk", "Rain", "Daylight", "Autumn", "Snowfall", "Lanterns"],
  weatherIcons = ["Sunset", "Rain", "Sun", "Sprout", "TreePine", "Lamp"],
  currencies = ["USD", "EUR", "GBP", "JPY", "CNY", "KRW", "AUD", "CAD"];
const demoData = [
  [
    "Little Ember",
    "bistro",
    "Butter-roasted squash",
    "A seat by the open kitchen. The bread arrived still warm.",
    38,
  ],
  ["Field Day", "bakery", "Apricot tart", "A flake of pastry on every page of my book.", 9],
  ["Blue Hour", "cafe", "Orange cold brew", "Small shaded terrace behind the blue door.", 7],
  ["The Charcoal", "grill", "Smoked mushrooms", "Go just before sunset for the long table outside.", 27],
  [
    "Lemon Club",
    "pasta",
    "Preserved lemon ravioli",
    "We shared one plate and immediately ordered a second.",
    31,
  ],
  ["Steam House", "noodle", "Braised beef noodles", "Great window counter for a rainy day.", 16],
  [
    "Scoop",
    "gelato",
    "Pistachio & strawberry",
    "Two spoons and a long walk past the river. The pistachio had a little salt.",
    8,
  ],
  [
    "Low Tide",
    "seafood",
    "Scallops with lemon",
    "The corner seat faces the harbor. The brown butter made us ask for extra bread.",
    24,
  ],
  ["Sol", "taco", "Lime & corn tacos", "Charred sweet corn and a smoky salsa from a tiny yellow bowl.", 12],
  [
    "The Kettle",
    "tea",
    "Afternoon tea",
    "We lost track of time with a second pot and the last shortbread.",
    11,
  ],
  [
    "Marina",
    "pizza",
    "Margherita",
    "The basil came out of a planter in the courtyard. Order one to split.",
    18,
  ],
  [
    "Cocoa Works",
    "chocolatier",
    "Truffle box",
    "A little box of coffee, praline and bitter chocolate for the train home.",
    14,
  ],
];
const sample = demoData.map(([name, type, dish, memory, amount], i) => ({
  name,
  type,
  id: "sample" + i,
  // Only the fictional street responds to language changes. Real visits keep their original text.
  visits: [
    {
      get dish() {
        return tr(dish);
      },
      get memory() {
        return tr(memory);
      },
      amount,
      currency: "USD",
      day: "2025-07-" + String(10 + i),
      person: "",
    },
  ],
}));
const seed = () => ({ weather: 0, places: [], votes: [], practice: [], occasion: 0, focus: "", list: [] });
let district,
  tab = "walk",
  demo = false,
  chosen,
  pair = [],
  form,
  filter = "",
  sort = 0;
const practice = () => demo || !state.places.length,
  venues = () => (practice() ? sample : state.places),
  current = () => venues().find((s) => s.id === chosen) || venues()[0],
  starred = (v) => state.list.includes(v.id),
  visits = (v) => v.visits[0],
  price = (d) =>
    d.amount === ""
      ? ""
      : d.currency + " " + Number(d.amount).toLocaleString(uiLocale(), { maximumFractionDigits: 2 }),
  counter = (i) => String(i).padStart(2, "0"),
  votes = () => (practice() ? state.practice : state.votes).filter((v) => v.occasion === state.occasion),
  flag = () => tr(practice() ? "Sample street" : "My street"),
  visitCount = (n, label = n) => txt(n === 1 ? "{0} visit" : "{0} visits", label),
  occasionTabs = () =>
    '<div class="options">' +
    occasions.map((s, i) => pick("occasion:" + i, s, state.occasion === i)).join("") +
    "</div>",
  crumb = (v) =>
    '<span class="tag">' +
    esc(tr(v.type)) +
    " · " +
    visitCount(v.visits.length, counter(v.visits.length)) +
    "</span>";
function ranking() {
  const scores = venues().map((v) => ({ v, w: 0, l: 0, elo: 1000 })),
    seen = new Map(scores.map((s) => [s.v.id, s]));
  for (let { win, lose } of votes()) {
    let a = seen.get(win),
      b = seen.get(lose);
    if (!a || !b) continue;
    let p = 24 / (1 + 10 ** ((a.elo - b.elo) / 400));
    a.elo += p;
    b.elo -= p;
    a.w++;
    b.l++;
  }
  return scores.sort((a, b) => b.elo - a.elo || b.v.visits.length - a.v.visits.length);
}
function drawPair(skip = false) {
  const counts = new Map();
  for (let { win, lose } of votes()) {
    let id = [win, lose].sort().join(".");
    counts.set(id, (counts.get(id) || 0) + 1);
  }
  const list = venues(),
    opts = [];
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++) {
      let ids = [list[i].id, list[j].id];
      let key = ids.slice().sort().join(".");
      if (skip && list.length > 2 && pair.every((s) => ids.includes(s)) && pair.length) continue;
      opts.push({ ids, cost: (counts.get(key) || 0) + Math.random() });
    }
  pair = opts.sort((a, b) => a.cost - b.cost)[0]?.ids || [];
}
function summary() {
  if (mealKey && ($("#diningStage") || $("#plateContext"))) return plateSummary();
  return (
    "Encore · " +
    flag() +
    " · " +
    tr(weather[state.weather]) +
    " · " +
    tr(occasions[state.occasion]) +
    "\n" +
    ranking()
      .slice(0, 5)
      .map(
        ({ v, w, l }) =>
          v.name +
          " / " +
          tr(v.type) +
          " / " +
          (visits(v).dish || tr("No dish")) +
          " · " +
          visitCount(v.visits.length) +
          " · " +
          txt("Wins: {0} of {1}", w, w + l),
      )
      .join("\n") +
    "\n" +
    tr(practice() ? "Fictional practice only." : "Based only on recorded visits.")
  );
}
function turn(direction) {
  const options = venues(),
    n = options.length,
    i = options.indexOf(current()),
    index = (i + direction + n) % n;
  if (index === i) return;
  chosen = options[index].id;
  district.focused(n > 6 ? direction : index - i);
  render(true);
}
function hud() {
  head(
    tool("weather", weatherIcons[state.weather], tr(weather[state.weather]) + " · " + tr("Change weather")) +
      tool("zoom", "ZoomIn", "Street close-up"),
  );
  $("#hud").innerHTML = row(
    (strolling ? tool("stroll", "Minimize2", "Exit full street") : "") +
      (venues().length > 1 ? tool("prev", "ChevronLeft", "Previous shop") : "") +
      "<b>" +
      flag() +
      " &nbsp; " +
      counter(venues().indexOf(current()) + 1) +
      " / " +
      counter(venues().length) +
      "</b>" +
      (venues().length > 1 ? tool("next", "ChevronRight", "Next shop") : "") +
      (strolling ? tool("weather", "Lamp", "Change lighting") : tool("new", "Plus", "Add a restaurant")),
    "glass",
  );
}
function listEntry(v, i, sub) {
  return btn(
    "show:" + v.id,
    '<i class="number">' +
      counter(i + 1) +
      '</i><span class="grow"><strong>' +
      esc(v.name) +
      '</strong><span class="sub">' +
      esc(sub) +
      "</span></span>" +
      icon("ChevronRight"),
    "",
    "entry",
  );
}
function draw(reset) {
  let v = current(),
    d = visits(v),
    n = venues().length,
    real = !practice(),
    html = "";
  tabs(
    [
      ["walk", "Street", "Map"],
      ["book", "Places", "BookOpen"],
      ["duel", "Face-off", "ArrowRightLeft"],
      ["rank", "Picks", "Crown"],
    ],
    tab,
  );
  if (tab === "walk") {
    html =
      bar(
        '<div class="grow">' + crumb(v) + '<div class="title">' + esc(v.name) + "</div></div>",
        row(
          (real ? tool("star", "Heart", "Save for later", starred(v) ? "heart" : "") : "") +
            tool("details", "ArrowUpRight", "Open visit history"),
        ),
      ) +
      '<div class="stub">' +
      bar(eyebrow(d.day), eyebrow(price(d) || "Visit")) +
      '<div class="rule"></div>' +
      btn(
        real ? "stamp:" + v.type : "plate:" + v.type,
        real || !MENU[types.indexOf(v.type)]
          ? dishArt(v.type)
          : '<span class="dishWindow"><img alt="" src="' +
              MENU[types.indexOf(v.type)] +
              '"><i>3D ↗</i></span>',
        "",
        "foodIcon",
        real ? "See this style" : "3D table",
      ) +
      '<div class="ticket">' +
      esc(d.dish || tr("First impressions")) +
      "</div>" +
      (d.memory ? '<p class="blurb">' + esc(d.memory) + "</p>" : "") +
      "</div>" +
      row(
        (real ? primary("visit", "Log another visit", "Plus") : primary("new", "Start my street", "Plus")) +
          (real
            ? btn("details", "Visit book", "BookOpen")
            : btn("menu", tr("3D table") + " · 24", "Utensils")),
        "wrap",
      ) +
      '<div class="daybook">' +
      btn("passport", "Passport", "BookOpen") +
      btn("climate", weather[state.weather], weatherIcons[state.weather]) +
      tool("stroll", "Maximize", "Full street") +
      "</div>" +
      '<p class="caption">' +
      tr("Swipe to walk. Tap a shop for its book.") +
      "</p>" +
      row(
        undoTools() +
          tool("shot", "Camera", "Export street view") +
          (state.places.length ? btn("demo", real ? "See sample" : "My street") : ""),
      );
  } else if (tab === "book") {
    const list = venues().filter(
      (v) =>
        (!sort || starred(v)) &&
        [
          v.name,
          v.type,
          tr(v.type),
          ...v.visits.flatMap((x) => [
            x.dish,
            x.memory,
            x.person,
            ...(x.tags || []).map((i) => tr(tasteTags[i])),
          ]),
        ]
          .join(" ")
          .toLowerCase()
          .includes(filter.toLowerCase()),
    );
    html =
      heading(
        "Places",
        tool("find", "Search", "Search your visits") + tool("new", "Plus", "New restaurant", "primary"),
      ) +
      row(
        btn("passport", "Passport", "NotebookPen") +
          btn("menu", "3D table", "Utensils") +
          (real ? pick("short", "Saved", !!sort, "Heart") : "") +
          (filter ? btn("reset", "Clear search", "X") : "") +
          (state.places.length ? btn("demo", real ? "Samples" : "My street") : ""),
        "wrap",
      ) +
      (list.map((v, i) => listEntry(v, i, visits(v).dish || tr(v.type))).join("") ||
        muted("No matches. Try a different dish or place.")) +
      row(undoTools());
  } else if (tab === "duel") {
    if (!pair.length || !pair.every((id) => venues().find((p) => p.id === id))) drawPair();
    html =
      heading("Where next?", undoTools()) +
      occasionTabs() +
      (n < 2
        ? muted("Add one more restaurant to start a face-off.") + primary("new", "Add a place", "Plus")
        : pair
            .map((id) => {
              let p = venues().find((p) => p.id === id);
              return btn(
                "vote:" + id,
                '<span class="dishVote">' +
                  dishArt(p.type) +
                  "</span>" +
                  crumb(p) +
                  '<span class="ticket">' +
                  esc(p.name) +
                  "</span><span>" +
                  esc(visits(p).dish) +
                  "</span>",
                "",
                "choice",
              );
            })
            .join("") +
          row((n > 2 ? btn("skip", "New pair", "Shuffle") : "") + btn("tab:rank", "See picks", "Crown")) +
          muted(
            (real ? "" : tr("Practice only.") + " ") +
              tr("Choose the place you would revisit. Less compared pairs appear first."),
          ));
  } else {
    html =
      heading("Return list", tool("lucky", "Shuffle", "Choose for me")) +
      occasionTabs() +
      muted(
        votes().length
          ? txt(votes().length === 1 ? "{0} decision" : "{0} decisions", votes().length) +
              " · " +
              tr("Ranked by pairwise Elo score.")
          : "No votes yet. Sorted by visit count.",
      ) +
      ranking()
        .map(({ v, w, l, elo }, i) =>
          listEntry(
            v,
            i,
            !w && !l
              ? tr("No votes") + " · " + visitCount(v.visits.length)
              : txt("Wins: {0} of {1}", w, w + l) + " · " + txt("{0} pts", Math.round(elo)),
          ),
        )
        .join("") +
      btn("tab:duel", "Compare two", "ArrowRightLeft");
  }
  panel(html, reset);
  hud();
}
function render(reset = false) {
  if (!district) district = District();
  if (!venues().some((v) => v.id === chosen))
    chosen = venues().some((v) => v.id === state.focus) ? state.focus : venues()[0].id;
  district.sync();
  draw(reset);
}
function details(visitIndex = null, flavor = null) {
  const v = current();
  modal(
    rawCopy(v.name),
    bar(
      crumb(v),
      practice()
        ? eyebrow("Sample")
        : row(tool("rename", "SquarePen", "Edit storefront") + tool("remove", "Trash2", "Remove restaurant")),
    ) +
      (flavor !== null
        ? btn("flavor:" + flavor, "Back", "ArrowLeft")
        : practice()
          ? primary("new", "Start my street", "Plus")
          : primary("visit", "Add a visit", "Plus")) +
      v.visits
        .map((d, i) =>
          visitIndex !== null && visitIndex !== i
            ? ""
            : '<div class="memory">' +
              bar(eyebrow(d.day), practice() ? "" : tool("edit:" + i, "SquarePen", "Edit visit")) +
              '<div class="ticket">' +
              esc(d.dish || tr("Visit")) +
              "</div>" +
              muted(rawCopy([d.person, price(d)].filter(Boolean).join(" · "))) +
              (d.tags?.length
                ? '<div class="tagNote">' + d.tags.map((n) => tr(tasteTags[n])).join(" · ") + "</div>"
                : "") +
              "<p>" +
              esc(d.memory) +
              "</p>" +
              (d.image ? btn("photo:" + i, "View photo", "Camera") : "") +
              "</div>",
        )
        .join(""),
  );
}
const typePicker = () => "<h4>" + tr("Storefront · swipe to browse") + "</h4>" + storefrontPicker();
function editor() {
  const fresh = form.id === null;
  modal(
    fresh
      ? "New storefront"
      : form.rename
        ? "Edit storefront"
        : form.index !== null
          ? "Edit visit"
          : "Another visit",
    (form.rename
      ? ""
      : (has("images.extractText") && (!ctx().phone || has("camera.capture"))
          ? btn("scan", "Read receipt", "ScanLine")
          : "") +
        (has("camera.capture") && has("media.put") ? btn("snap", "Add photo", "Camera") : "") +
        (form.raw
          ? '<div class="paper">' +
            esc(form.raw.slice(0, 380)) +
            "</div>" +
            muted("Check the suggested fields before saving. Raw receipt text is discarded.")
          : "") +
        (form.src
          ? '<img class="image" alt="' +
            esc(tr("Meal preview")) +
            '" src="' +
            form.src +
            '">' +
            btn("detach", "Discard photo", "X")
          : form.image
            ? btn("detach", "Detach photo", "X")
            : "")) +
      (fresh || form.rename
        ? field("name", "Restaurant", form.name, "The corner cafe") + typePicker()
        : muted(rawCopy(form.name))) +
      (form.rename
        ? ""
        : field("dish", "Dish", form.dish, "What would you order again?") +
          row(
            field("day", "Date · YYYY-MM-DD", form.day, "Confirm date") +
              measured("amount", "Amount", form.amount, true),
          ) +
          (form.raw && !form.day ? btn("today", "Use today", "CalendarDays") : "") +
          (form.raw && !form.currency ? muted("Choose the currency if you include a price.") : "") +
          '<div class="row wrap">' +
          currencies.map((k) => pick("unit:" + k, k, form.currency === k)).join("") +
          "</div>" +
          palate() +
          field("person", "With · private", form.person, "Optional") +
          field("memory", "Memory · private", form.memory, "A detail worth keeping…", true)) +
      '<div class="editorSave">' +
      primary("commit", form.src ? "Save visit & photo to Mac" : "Save", "Check") +
      "</div>" +
      (form.index !== null && current().visits.length > 1 ? btn("erase", "Delete visit", "Trash2") : "") +
      (form.src || form.image
        ? muted("Detaching a photo keeps the original in this copy’s Cove media library.")
        : ""),
  );
  const card = $(".lookbook .picked");
  if (card) card.parentElement.scrollLeft = Math.max(0, card.offsetLeft - card.parentElement.offsetLeft - 80);
}
function collect() {
  for (let k of ["name", "dish", "day", "amount", "person", "memory"])
    if ($('[data-key="' + k + '"]')) form[k] = val(k);
}
function startEntry(fresh, index = null, rename = false) {
  const v = current(),
    d =
      index === null
        ? {
            dish: "",
            day: today(),
            amount: "",
            memory: "",
            person: "",
            currency: !fresh ? visits(v).currency : state.unit || "USD",
          }
        : v.visits[index];
  form = {
    id: fresh ? null : v.id,
    index,
    rename,
    name: fresh ? "" : v.name,
    type: fresh ? "bistro" : v.type,
    ...d,
    tags: [...(d.tags || [])],
  };
  editor();
}
function receive(text) {
  if (!editable()) return;
  startEntry(true);
  form.raw = text;
  parseReceipt(text);
}
function parseReceipt(text) {
  collect();
  const result = readReceipt(text);
  for (const [k, x] of Object.entries(result)) if (x && !form[k]) form[k] = x;
  if (form.index === null) {
    form.day = result.day;
    form.currency = result.currency;
  }
  form.raw = text;
  editor();
}
async function commit() {
  writable();
  collect();
  const { id, name, type, dish, amount, person, memory, currency, day, index, image, src, rename } = form;
  must(name && name.length <= 60, "Use a restaurant name of 1 to 60 characters.");
  if (!rename) {
    must(validDate(day), "Confirm the date as YYYY-MM-DD.");
    must(!amount || currencies.includes(currency), "Select the currency for this price.");
    must(
      amount === "" || /^\d{1,8}(\.\d{1,2})?$/.test(amount),
      "Enter a positive amount with up to two decimals.",
    );
    must(
      dish.length <= 140 && memory.length <= 2400 && person.length <= 120,
      "Shorten the dish, memory or companion field.",
    );
  }
  must(
    !state.places.some((s) => s.id !== id && s.name.toLowerCase() === name.toLowerCase()),
    "This place already exists. Add a visit there or include a branch name.",
  );
  let mediaId = image;
  if (src) mediaId = (await host.media.put({ dataUrl: src })).id;
  const entry = { dish, amount, person, memory, currency, day, image: mediaId, tags: form.tags || [] };
  edit(() => {
    let v = state.places.find((v) => v.id === id);
    if (id === null) {
      v = { id: uid(), name, type, visits: [] };
      state.places.push(v);
    }
    must(v, "This restaurant changed. Reopen the editor.");
    if (rename) {
      v.name = name;
      v.type = type;
    } else {
      if (index === null) v.visits.unshift(entry);
      else v.visits[index] = entry;
      v.visits.sort((a, b) => b.day.localeCompare(a.day));
      if (currency) state.unit = currency;
    }
    chosen = state.focus = v.id;
    demo = false;
    ledgerMonth = "";
    tab = "walk";
    sort = 0;
    filter = "";
    pair = [];
  });
  form = null;
  closeModal();
}
async function act(a, [k, visitIndex, flavor], el) {
  const v = current();
  if (a === "tab") {
    tab = k;
    draw(true);
    return;
  }
  if (a === "passport") return ledger();
  if (a === "ledger") {
    ledgerMonth = k || "";
    return ledger();
  }
  if (a === "stamp") {
    if (!opened()) ledgerMonth = "";
    return stamped(k);
  }
  if (a === "taste") {
    form.tags = form.tags.includes(+k) ? form.tags.filter((i) => i !== +k) : [...form.tags, +k];
    el.classList.toggle("picked", form.tags.includes(+k));
    el.setAttribute("aria-pressed", String(form.tags.includes(+k)));
    return;
  }
  if (a === "flavor") return tastingList(+k);
  if (a === "flavorVisit") {
    const d = venues().find((venue) => venue.id === k)?.visits[+visitIndex];
    if (!d?.tags?.includes(+flavor) || !d.day.startsWith(ledgerMonth)) return ledger();
    chosen = k;
    tab = "walk";
    render(true);
    return details(+visitIndex, +flavor);
  }
  if (a === "menuGroup") {
    menuGroup = +k;
    return tableMenu();
  }
  if (a === "menu") {
    menuGroup = 0;
    return tableMenu();
  }
  if (a === "mealCove") return lightingAdvice();
  if (a === "returnPlate") return samplePlate(mealKey, reviewedPose);
  if (a === "tablePin") return saveSetup();
  if (a === "fineLight" || a === "standardLamp") {
    if (a === "fineLight") fineLight = !fineLight;
    else {
      azimuthShift = 0;
      brightness = 100;
      room?.aim();
      syncPin();
    }
    $("#fineLight").innerHTML = detailsLight();
    if (fineLight) $("#fineLight").scrollIntoView({ block: "nearest" });
    return;
  }
  if (a === "selectDish") return restoreSetup(k);
  if (a === "plate") return $("#diningStage") && !plateSaved(k) ? samplePlate(k) : restoreSetup(k);
  if (a === "cloth" || a === "dining") {
    if (a === "cloth") {
      cloth = +k;
      room.decorate();
    } else {
      diningLight = +k;
      room.light();
    }
    $("#styling").innerHTML = tableSettings();
    syncPin();
    return;
  }
  if (a === "overhead" || a === "tighter") {
    room[a]();
    return syncPin();
  }
  if (a === "savePlate") return room.save();
  if (a === "climate") return climate();
  if (a === "season") {
    edit(() => (state.weather = +k));
    closeModal();
    return;
  }
  if (a === "stroll") return toggleStreet();
  if (a === "newStyle") {
    writable();
    startEntry(true);
    form.type = k;
    editor();
    return;
  }
  if (a === "history" || a === "see") {
    closeModal();
    chosen = k;
    tab = "walk";
    render(true);
    if (a === "history") details();
    return;
  }
  if (a === "weather") return edit(() => (state.weather = (state.weather + 1) % weather.length));
  if (a === "zoom") return district.closeup();
  if (a === "prev" || a === "next") return turn(a === "prev" ? -1 : 1);
  if (a === "shot") return takePicture(district.dom);
  if (a === "details") return details();
  if (a === "today") {
    const e = $('[data-key="day"]');
    if (e) e.textContent = today();
    return;
  }
  if (a === "new" || a === "visit" || a === "edit" || a === "rename") {
    writable();
    return startEntry(a === "new", a === "edit" ? +k : null, a === "rename");
  }
  if (a === "style" || a === "unit") {
    form[a === "style" ? "type" : "currency"] = k;
    for (const b of all('.dialog [data-act^="' + a + ':"]')) b.classList.toggle("picked", b === el);
    return;
  }
  if (a === "scan" || a === "snap")
    return waiting(async () => {
      collect();
      let src;
      if (a === "snap" || ctx().phone) {
        const r = await host.camera.capture();
        if (!r) return;
        src = r.photos[0].dataUrl;
      }
      if (a === "snap") {
        form.src = src;
        editor();
        return;
      }
      let r = await host.images.extractText(src ? { image: src } : undefined);
      if (r?.text) parseReceipt(r.text);
    });
  if (a === "detach") {
    collect();
    form.src = form.image = null;
    editor();
    return;
  }
  if (a === "photo")
    return waiting(async () => {
      must(has("media.get"), "Photo library unavailable.");
      const image = await host.media.get({ id: v.visits[+k].image });
      must(image, "Photo unavailable on this device.");
      modal(
        "Meal photo",
        '<img style="width:100%;border-radius:14px" alt="' +
          esc(tr("Meal")) +
          '" src="' +
          image.dataUrl +
          '">' +
          btn("details", "Back", "ArrowLeft"),
      );
    });
  if (a === "commit") return waiting(commit);
  if (a === "erase") {
    edit(() => {
      must(v.visits.length > 1, "Keep at least one visit.");
      v.visits.splice(form.index, 1);
    });
    closeModal();
    return;
  }
  if (a === "remove")
    return modal(
      rawCopy(txt("Remove {0}?", v.name)),
      muted("This removes its visits and pair results. Photos remain in the local library.") +
        primary("confirm", "Remove place", "Trash2"),
    );
  if (a === "confirm") {
    edit(() => {
      state.places = state.places.filter((p) => p !== v);
      state.list = state.list.filter((id) => id !== v.id);
      state.votes = state.votes.filter((b) => b.win !== v.id && b.lose !== v.id);
      chosen = null;
      pair = [];
    });
    closeModal();
    return;
  }
  if (a === "star")
    return edit(
      () => (state.list = starred(v) ? state.list.filter((id) => id !== v.id) : [...state.list, v.id]),
    );
  if (a === "short") {
    sort = !sort;
    draw(true);
    return;
  }
  if (a === "find")
    return modal(
      "Find a place",
      field("query", "Name, dish, note or companion", filter) + primary("search", "Search", "Search"),
    );
  if (a === "search" || a === "reset") {
    filter = a === "reset" ? "" : val("query");
    closeModal();
    draw(true);
    return;
  }
  if (a === "demo") {
    demo = !demo;
    ledgerMonth = "";
    chosen = null;
    pair = [];
    filter = "";
    sort = false;
    render(true);
    return;
  }
  if (a === "show") {
    closeModal();
    chosen = k;
    tab = "walk";
    render(true);
    return;
  }
  if (a === "skip") {
    drawPair(true);
    draw(true);
    return;
  }
  if (a === "occasion")
    return edit(() => {
      state.occasion = +k;
      drawPair();
    });
  if (a === "vote") {
    const other = pair.find((id) => id !== k);
    must(other && pair.includes(k), "Choose the current pair.");
    edit(() => {
      (practice() ? state.practice : state.votes).push({ occasion: state.occasion, win: k, lose: other });
      drawPair(true);
      chosen = k;
    });
    notify(txt("Vote recorded for {0}", tr(occasions[state.occasion])));
    return;
  }
  if (a === "lucky") {
    let top = ranking().slice(0, 3);
    chosen = top[Math.floor(Math.random() * top.length)].v.id;
    render();
    details();
    return;
  }
  if (a === "privateBackup" && !practice())
    return modal(
      "Export private backup?",
      muted(
        "The JSON file includes all visits, amounts, companions, personal notes, flavor tags and photo IDs. Photos are stored separately.",
      ) + row(primary("backup", "Export backup", "Download") + btn("cove", "Back", "ArrowLeft"), "wrap"),
    );
  if (a === "cove")
    return covePanel(
      (practice() ? "" : btn("privateBackup", "Export book", "Download")) +
        btn("shot", "Save street", "Camera"),
      "Recommend a restaurant for this occasion from the supplied list. Explain the trade-off in two sentences.",
    );
}
new MutationObserver(() => {
  if (!opened()) form = null;
}).observe($("#layer"), { childList: true });
start();
