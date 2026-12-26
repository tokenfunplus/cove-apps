// Each studio card is rendered from the actual orbit model. Only explicitly opened
// demos enter the garage. A personal copy always starts with blank books.
const portraits = [
  "data:image/webp;base64,__ASSET:bay0.webp__",
  "data:image/webp;base64,__ASSET:bay1.webp__",
  "data:image/webp;base64,__ASSET:bay2.webp__",
  "data:image/webp;base64,__ASSET:bay3.webp__",
  "data:image/webp;base64,__ASSET:bay4.webp__",
  "data:image/webp;base64,__ASSET:bay5.webp__",
];
const bodies = ["gt", "estate", "pickup", "electric"];
const models = [
  [
    "Vector GT",
    "Sport coupé",
    "GT-08",
    0,
    24860,
    2400,
    "Weekend drives",
    "Coast road, early morning. A long hood, rear wing and low driving position.",
    ["Sport seats", 640, "Wheel finish", 380],
  ],
  [
    "Alpine 71",
    "Touring wagon",
    "AL-71",
    1,
    46281,
    1600,
    "Long weekends",
    "An estate with a glass roof and twin luggage rails, packed for mountain roads.",
    ["Roof carriers", 224, "Cargo divider", 144],
  ],
  [
    "Ridge 12",
    "Pickup",
    "R-12",
    7,
    31840,
    2200,
    "Field work",
    "Short cab, deep ribbed bed and raised wheel arches for long days on the farm.",
    ["Bed drawer", 685, "Tie-down kit", 129],
  ],
  [
    "Ion 05",
    "Electric hatch",
    "EV-05",
    3,
    12861,
    950,
    "City commute",
    "Compact wheelbase and a contrasting roof. Follow home charging and away days separately.",
    ["Cable case", 58, "All-weather liners", 134],
  ],
  [
    "Ember 02",
    "Motorcycle",
    "NM-02",
    4,
    8412,
    1050,
    "Sunday rides",
    "A single round headlight, stitched saddle and exposed engine for early starts.",
    ["Canvas panniers", 245, "Touring screen", 167],
  ],
  [
    "Pine 39",
    "Road bicycle",
    "IC-39",
    5,
    2381,
    420,
    "Canal rides",
    "A light frame for the river path. Track workshop visits, parts and the small extras.",
    ["Frame bag", 78, "Light set", 122],
  ],
];
const demoHistory = [
  [],
  [
    [0, 58.28, "Return from the pass", 38],
    [4, 18, "Lake ferry"],
    [0, 65.91, "Mountain approach", 43],
    [2, 186, "Roof carrier fitting"],
    [0, 52.6, "Weekend fill", 35],
    [3, 93, "Rear cargo liner"],
    [0, 63.12, "Fuel stop", 42],
    [2, 126, "Workshop visit"],
    [4, 39, "Station parking"],
    [0, 61.22, "Valley road", 41],
  ],
  [
    [0, 89.16, "Farm delivery", 55],
    [3, 108, "Cargo straps"],
    [2, 220, "Wheel bearing service"],
    [0, 74.13, "Gravel circuit", 48],
    [4, 37, "Weigh station"],
    [0, 78.4, "Depot stop", 49],
    [3, 145, "Work lamps"],
    [0, 86.17, "West field", 53],
    [2, 115, "Bed liner repair"],
    [4, 23.4, "Haul permit"],
  ],
  [
    [1, 9.14, "Home · night rate", 39],
    [1, 21.74, "Rapid charge · northbound", 44],
    [4, 11.7, "Downtown parking"],
    [1, 5.89, "Home · night rate", 29],
    [2, 76, "Seasonal inspection"],
    [1, 13.92, "Office garage", 40],
    [3, 48, "Charge port cover"],
    [1, 8.71, "Home · night rate", 38],
    [4, 16, "Airport parking"],
    [1, 12, "Library charger", 32],
  ],
  [
    [0, 18.76, "Morning loop", 11],
    [3, 77, "New grips"],
    [0, 15.4, "Summit road", 10],
    [2, 126, "Chain and sprocket service"],
    [4, 19, "Ferry crossing"],
    [0, 19.55, "Weekend ride", 12],
    [3, 151, "Saddle repair"],
    [0, 14.04, "South ridge", 9],
    [2, 82, "Workshop check"],
    [0, 15.7, "River circuit", 10],
  ],
  [
    [3, 14, "Bar tape"],
    [2, 45, "Wheel truing"],
    [4, 28, "Ride entry"],
    [3, 20, "Two tubes"],
    [2, 62, "Hub service"],
    [3, 38, "New chain"],
    [4, 14, "Rail transfer"],
    [2, 21, "Brake tuning"],
    [3, 24, "Bottle cages"],
    [4, 9, "Bicycle ferry"],
  ],
];
const maintenance = [
  [],
  ["Seasonal check", "Rack fitting review"],
  ["Workshop appointment", "Cargo anchor review"],
  ["Cabin filter review", "Charging cable check"],
  ["Chain inspection", "Annual workshop visit"],
  ["Wheel check", "Review brake wear"],
];
function bodyIndex(v) {
  return v.type === "Motorcycle" ? 4 : v.type === "Bicycle" ? 5 : Math.max(0, bodies.indexOf(v.body));
}
function setBody(v, i) {
  v.type = i === 4 ? "Motorcycle" : i === 5 ? "Bicycle" : "Car";
  v.body = bodies[i] || "";
}
function loadExample(i) {
  if (i === 0) return seed().cars[0];
  const [name, , plate, paint, km, budget, , , plans] = models[i];
  const v = vehicleData();
  setBody(v, i);
  Object.assign(v, { name, plate, paint, km, budget, demo: true, edition: i });
  const ages = [1, 7, 13, 22, 38, 57, 77, 98, 122, 151];
  v.logs = demoHistory[i].map(([kind, cost, title, qty], k) => ({
    id: uid(),
    title,
    cost,
    kind,
    qty: qty || 0,
    km: km - Math.round(ages[k] * [0, 29, 43, 36, 11, 5][i]),
    date: day(-ages[k]),
    note: "",
  }));
  v.plans = [0, 2].map((j) => ({ id: uid(), title: plans[j], cost: plans[j + 1] }));
  v.tasks = maintenance[i].map((title, k) => ({
    id: uid(),
    title,
    date: day(k ? 48 + i : 4 + i),
    km: k ? 0 : km + 150 + i * 43,
  }));
  return v;
}
const existingDemo = (i) => state.cars.find((c) => c.demo && (c.edition ?? 0) === i);
const fleetLinks = () =>
  '<div class="fastLane">' +
  btn("fleet", icon("LayoutGrid", 15) + "Collection") +
  btn("trips", icon("Navigation", 15) + "Roadbook") +
  btn("balance", icon("ChartNoAxesColumn", 15) + "Insights") +
  "</div>";
function tile(i) {
  const v = existingDemo(i);
  const [name, kind, , paint, , , context] = models[i];
  return btn(
    "demo:" + i,
    '<span class="folioNo">0' +
      (i + 1) +
      " / " +
      kind +
      '</span><img alt="" src="' +
      portraits[i] +
      '"><span class="modelLabel"><i style="background:' +
      paints[paint] +
      '"></i>' +
      esc(v?.name || name) +
      icon("ArrowUpRight", 16) +
      "</span><small>" +
      context +
      " · " +
      (v ? v.logs.length : i ? 10 : 5) +
      " entries</small>",
    "",
    "vehicleTile" + (v === vehicle() ? " chosen" : ""),
  );
}
function fleetBook() {
  modal(
    "Studio collection",
    '<p class="muted">Open a demo with its own costs, service queue and wishlist. Use a clean copy for your own records.</p><div class="vehicleGrid">' +
      models.map((_, i) => tile(i)).join("") +
      '</div><div class="row wrap">' +
      btn("garage", "My garage", "ArrowLeft") +
      btn("balance:demo", "Compare", "ChartNoAxesColumn", "primary grow") +
      "</div>",
    "wide collectionBook",
  );
}
function sampleBar(v) {
  const i = v.edition ?? 0;
  return (
    '<div class="sampleBar"><div class="row between">' +
    tool("demo:" + ((i + 5) % 6), "ChevronLeft", "Previous demo", "ghost") +
    btn("fleet", "<b>0" + (i + 1) + " / 06</b> " + models[i][6], "", "ghost grow") +
    tool("demo:" + ((i + 1) % 6), "ChevronRight", "Next demo", "ghost") +
    "</div><p>" +
    models[i][7] +
    "</p>" +
    btn("own", "Start a clean copy", "Plus", "ghost") +
    "</div>"
  );
}
function launchDemo(i) {
  const v = existingDemo(i) || loadExample(i);
  page = "overview";
  period = 0;
  if (phoneView()) window.scrollTo(0, 0);
  if (state.id === v.id) return closeModal();
  save(() => {
    if (!existingDemo(i)) state.cars.push(v);
    state.id = v.id;
  });
}
const money = (v, n) => new Intl.NumberFormat("en-US", { style: "currency", currency: v.currency }).format(n);
function monthTotals(v) {
  const start = today().slice(0, 7);
  return Array.from({ length: 6 }, (_, j) => {
    const d = new Date(start + "-01T00:00:00Z");
    d.setUTCMonth(d.getUTCMonth() - 5 + j);
    const ym = d.toISOString().slice(0, 7);
    return {
      label: d.toLocaleString("en-US", { month: "short", timeZone: "UTC" }),
      cost: sum(v.logs.filter((l) => l.date.slice(0, 7) === ym && l.date <= today())),
    };
  });
}
function statsFor(v, windowDays) {
  const records = v.logs.filter((l) => l.date <= today() && (!windowDays || l.date >= day(1 - windowDays)));
  const kms = records.map((l) => l.km);
  const span = kms.length ? Math.max(...kms) - Math.min(...kms) : 0;
  const spend = sum(records);
  const buckets = kinds
    .map((title, kind) => ({ title, cost: sum(records.filter((l) => l.kind === kind)) }))
    .sort((a, b) => b.cost - a.cost);
  return { spend, span, entries: records.length, buckets, per: span ? spend / span : null };
}
function balance(mode, windowDays = 90) {
  const v = vehicle(),
    demos = mode ? mode === "demo" : !!v.demo;
  const list = demos
    ? models.map((m, i) => existingDemo(i) || loadExample(i))
    : state.cars.filter((c) => !c.demo);
  const s = statsFor(v, windowDays);
  const months = monthTotals(v),
    peak = Math.max(1, ...months.map((m) => m.cost));
  const subtitle = windowDays ? windowDays + " days" : "All records";
  const share = (m) =>
    '<span class="costBand">' +
    kinds
      .map(
        (_, i) =>
          '<i style="width:' +
          100 * (m.buckets.find((b) => b.title === kinds[i]).cost / (m.spend || 1)) +
          "%;background:" +
          ["#ff783a", "#7cc2e1", "#f5c56e", "#96c0a9", "#a7a4af"][i] +
          '"></i>',
      )
      .join("") +
    "</span>";
  modal(
    "Running costs",
    '<div class="row between wrap"><h4>' +
      (demos ? "Demo comparison" : "Personal comparison") +
      '</h4><div class="periods">' +
      [30, 90, 0]
        .map((n) =>
          btn(
            "range:" + [demos ? "demo" : "mine", n].join(":"),
            n ? n + "d" : "All",
            "",
            n === windowDays ? "on" : "ghost",
          ),
        )
        .join("") +
      "</div></div>" +
      '<div class="comparison">' +
      list
        .map((c, i) => {
          const t = statsFor(c, windowDays);
          return btn(
            demos ? "demo:" + i : "select:" + c.id,
            "<span><b>" +
              esc(c.name) +
              "</b><small>" +
              t.entries +
              " bills · " +
              distance(t.span) +
              " km span</small></span><span><b>" +
              money(c, t.spend) +
              "</b><small>" +
              (t.per == null ? "—" : money(c, t.per * 100) + " / 100 km") +
              "</small></span>" +
              share(t),
            "",
            "comparisonRow" + (c === v ? " current" : ""),
          );
        })
        .join("") +
      '</div><div class="legend">' +
      kinds
        .map(
          (k, i) =>
            '<small><i style="background:' +
            ["#ff783a", "#7cc2e1", "#f5c56e", "#96c0a9", "#a7a4af"][i] +
            '"></i>' +
            k +
            "</small>",
        )
        .join("") +
      "</div>" +
      "<small>" +
      subtitle +
      " · Cost per 100 km uses all bills divided by the span between recorded readings. A dash means there are fewer than two distinct readings. Each vehicle uses its own currency.</small>" +
      (!!v.demo === demos
        ? '<div class="ledger"><h4>' +
          esc(v.name) +
          " / Last six calendar months · " +
          v.currency +
          '</h4><div class="histogram">' +
          months
            .map(
              (m) =>
                "<div><b>" +
                Math.round(m.cost) +
                '</b><i style="height:' +
                Math.max(2, (80 * m.cost) / peak) +
                'px"></i>' +
                m.label +
                "</div>",
            )
            .join("") +
          "</div><small>" +
          (s.spend
            ? "Largest category · " +
              s.buckets[0].title +
              " · " +
              cash(s.buckets[0].cost) +
              " (" +
              subtitle +
              ")"
            : "No expenses in this period") +
          "</small></div>"
        : "") +
      '<div class="row wrap">' +
      btn("garage", "Garage", "ArrowLeft", "grow") +
      (!!v.demo === demos && has("ai.generateLocal")
        ? btn("explain:" + windowDays, "Review totals locally", "Sparkles", "primary grow")
        : "") +
      "</div>",
    "wide balance",
  );
}

// Fictional examples are starting points. No map service, route inference or GPS.
const outings = [
  [
    "Coastal morning",
    118,
    "Old pier",
    "Cliff road",
    "Lighthouse bend",
    "Harbor café",
    "Catch the light before the waterfront gets busy.",
    "M12 78 C46 74 21 25 75 30 S111 82 147 70 S165 15 209 22 S249 69 290 31",
  ],
  [
    "Lake weekend",
    264,
    "Station square",
    "Pine lookout",
    "Lake house",
    "Valley market",
    "Pack the roof box and leave room for the market haul.",
    "M12 69 Q62 5 93 49 T157 62 C199 25 140 12 218 18 S237 76 290 49",
  ],
  [
    "Ridge supply run",
    76,
    "Depot",
    "Sawmill",
    "Upper field",
    "Tool shed",
    "Pick up stock on the way out and tools on the return.",
    "M12 74 L51 45 L87 53 L109 17 L142 26 L135 67 L178 71 L209 31 L247 46 L290 21",
  ],
  [
    "City circuit",
    42,
    "Home",
    "Library",
    "Public charger",
    "Studio",
    "Compare the planned stops with your actual charging receipts.",
    "M12 78 H71 V28 H119 V68 H190 V20 H246 V56 H290",
  ],
  [
    "Sunday switchbacks",
    136,
    "South bridge",
    "Stone arch",
    "Summit café",
    "Old town",
    "Bring a camera for a quiet stop at the summit.",
    "M12 73 C81 72 143 49 72 41 S161 0 144 31 S152 83 203 64 S176 30 236 24 L290 31",
  ],
  [
    "Canal loop",
    28,
    "Quay",
    "Willow lock",
    "Towpath bakery",
    "Footbridge",
    "A short waterside ride with a bakery stop.",
    "M12 50 C43 0 94 17 105 41 S150 86 177 63 S256 12 290 58",
  ],
];
const tripList = () => vehicle().trips || [];
const tripById = (id) => tripList().find((t) => t.id === id);
const finished = (t) => t.stops.every((_, i) => t.visited.includes(i));
const journeyNumber = () => bodyIndex(vehicle());
function diagram(i, ratio = 0) {
  const path = outings[i][7];
  return (
    '<svg class="itinerary" viewBox="0 0 302 96" aria-hidden="true"><path d="' +
    path +
    '" pathLength="100" fill="none" stroke="#879398" stroke-width="2" stroke-dasharray="1.1 1.1"/><path d="' +
    path +
    '" pathLength="100" fill="none" stroke="#ff7d43" stroke-linecap="round" stroke-width="3" stroke-dasharray="' +
    ratio +
    ' 100"/></svg>'
  );
}
function roadbook() {
  const routes = tripList(),
    done = routes.filter(finished),
    km = done.reduce((a, t) => a + t.km, 0);
  modal(
    "Roadbook",
    "<h4>" +
      esc(vehicle().name) +
      " &nbsp; / &nbsp; " +
      done.length +
      " complete · " +
      distance(km) +
      " km planned</h4>" +
      btn("routeForm", "New trip", "Plus", "primary") +
      routes
        .map(
          (t) =>
            btn(
              "itinerary:" + t.id,
              '<span class="grow"><b>' +
                esc(t.title) +
                "</b><small>" +
                t.visited.length +
                " / " +
                t.stops.length +
                " stops · " +
                distance(t.km) +
                " km</small></span>",
              finished(t) ? "Check" : "Navigation",
              "journeyRow",
            ) + "",
        )
        .join("") +
      '<div class="row between"><h3>Route ideas</h3><small>Fictional · edit before saving</small></div>' +
      '<div class="routeGrid">' +
      outings
        .map((_, k) => {
          const i = (journeyNumber() + k) % 6,
            r = outings[i];
          return btn(
            "example:" + i,
            '<span class="between row"><b>0' +
              (i + 1) +
              "</b>" +
              r[1] +
              " km</span>" +
              diagram(i, 100) +
              "<b>" +
              r[0] +
              "</b><small>" +
              r[2] +
              " → " +
              r[5] +
              "</small>",
            "",
            "routeCard",
          );
        })
        .join("") +
      "</div><small>Plans and check-ins do not change the odometer or expenses. Diagrams show stop order only.</small>",
    "wide",
  );
}
let routeDraft;
function routeForm(t) {
  routeDraft = t;
  modal(
    t.id ? "Edit trip" : "Plan a trip",
    field("title", "Trip name", t.title, "Saturday drive") +
      field("km", "Planned distance · km", t.km || "") +
      field("stops", "Stops in order · one per line", t.stops.join("\n"), "Start\nFinish", true) +
      field("note", "Private trip notes", t.note, "Packing list or highlights", true) +
      (t.id && t.visited.length
        ? "<small>Changing stop names or order resets check-ins. Your trip notes stay here.</small>"
        : "") +
      '<div class="row">' +
      btn(t.id ? "itinerary:" + t.id : "trips", "Back", "ArrowLeft") +
      btn("saveRoute", "Save trip", "Check", "primary grow") +
      "</div>",
  );
}
function itinerary(t) {
  const firstOpen = t.stops.findIndex((s, i) => !t.visited.includes(i));
  const ratio = firstOpen < 0 ? 1 : Math.max(0, firstOpen - 1) / (t.stops.length - 1);
  modal(
    t.title,
    '<div class="tripMap">' +
      diagram(t.shape, ratio * 100) +
      '<div class="row between"><b>' +
      distance(t.km) +
      " km</b><span>" +
      t.visited.length +
      " / " +
      t.stops.length +
      " checked in</span></div></div>" +
      '<div class="routeStops">' +
      t.stops
        .map((s, n) =>
          btn(
            "visit:" + t.id + ":" + n,
            "<span>" + (t.visited.includes(n) ? icon("Check") : n + 1) + "</span><b>" + esc(s) + "</b>",
            "",
            "stop" + (t.visited.includes(n) ? " done" : ""),
          ),
        )
        .join("") +
      "</div>" +
      (t.note ? '<p class="paper">' + esc(t.note) + "</p>" : "") +
      "<small>Progress sketch · no GPS. Mileage and costs are logged separately.</small>" +
      '<div class="row tripActions">' +
      btn("trips", "Roadbook", "ArrowLeft", "grow") +
      btn("routeForm:" + t.id, "Edit", "SquarePen") +
      tool("dropTrip:" + t.id, "Trash2", "Remove trip") +
      "</div>" +
      (has("ai.generateLocal")
        ? btn("tripIdeas:" + t.id, "Local packing ideas", "Sparkles") +
          "<small>Uses vehicle type, distance and stop count only.</small>"
        : ""),
  );
  markStops(t);
  for (const b of all(".routeStops .stop"))
    b.setAttribute("aria-pressed", String(b.classList.contains("done")));
}
async function fleetAction(a, i, j) {
  const v = vehicle(),
    t = tripById(i);
  switch (a) {
    case "fleet":
      return fleetBook();
    case "demo":
      return launchDemo(+i);
    case "own":
      tmp = {
        ...vehicleData(v.type),
        id: "",
        body: v.body || "gt",
        paint: v.paint,
        name: "",
        currency: v.currency,
      };
      return custom();
    case "body":
      stash();
      setBody(tmp, +i);
      return custom();
    case "balance":
    case "range":
      return balance(i, j == null ? 90 : +j);
    case "trips":
      return roadbook();
    case "example": {
      const r = outings[+i];
      return routeForm({ title: r[0], km: r[1], stops: r.slice(2, 6), note: r[6], visited: [], shape: +i });
    }
    case "routeForm":
      return routeForm(
        t ? clone(t) : { title: "", km: 0, stops: [], note: "", visited: [], shape: journeyNumber() },
      );
    case "saveRoute": {
      const title = val("title"),
        km = numeric("km"),
        note = val("note"),
        stops = $("[data-key=stops]")
          .innerText.split(/\n/)
          .map((s) => s.trim())
          .filter(Boolean);
      if (!title || title.length > 52 || km <= 0 || km > 99999 || note.length > 1800)
        throw Error("Enter a name (1–52 characters), 0.001–99,999 km and up to 1,800 characters of notes.");
      if (stops.length < 2 || stops.length > 16 || stops.some((s) => s.length > 64))
        throw Error("Enter 2 to 16 stops, up to 64 characters each.");
      const copy = { ...routeDraft, id: routeDraft.id || uid(), title, km, stops, note };
      if (JSON.stringify(stops) !== JSON.stringify(routeDraft.stops)) copy.visited = [];
      edit(() => {
        const old = tripById(copy.id);
        if (old) Object.assign(old, copy);
        else (v.trips ??= []).unshift(copy);
      });
      return itinerary(copy);
    }
    case "itinerary":
      return itinerary(t);
    case "visit": {
      const offset = $(".dialog").scrollTop;
      edit(() => {
        if (t.visited.includes(+j)) t.visited = t.visited.filter((n) => n !== +j);
        else t.visited.push(+j);
      });
      itinerary(t);
      $(".dialog").scrollTop = offset;
      return;
    }
    case "dropTrip":
      return modal(
        "Remove trip?",
        "<p>" +
          esc(t.title) +
          " and its check-ins will leave the roadbook.</p>" +
          btn("itinerary:" + i, "Keep trip") +
          btn("removeTrip:" + i, "Remove", "Trash2", "primary"),
      );
    case "removeTrip":
      edit(() => (v.trips = v.trips.filter((r) => r.id !== i)));
      return roadbook();
    case "tripIdeas":
    case "explain": {
      const stats = a === "explain" ? statsFor(v, +i) : null;
      const prompt = stats
        ? "Give two brief observations about this expense mix. Do not diagnose faults. " +
          (+i ? i + " days" : "All time") +
          " in " +
          v.currency +
          " " +
          JSON.stringify(stats.buckets)
        : "Suggest five short packing ideas for a " +
          v.type +
          " trip of " +
          t.km +
          " km with " +
          t.stops.length +
          " stops. Do not guess a destination.";
      return waiting(async () => {
        const answer = await host.ai.generateLocal(prompt);
        modal(
          "On-device notes",
          '<div class="paper">' +
            esc(answer) +
            "</div>" +
            btn(
              stats ? "range:" + (v.demo ? "demo" : "mine") + ":" + i : "itinerary:" + i,
              "Back",
              "ArrowLeft",
            ),
        );
      });
    }
  }
}

// Suggestions are editable names. No service interval, price or due date is inferred.
const workshop = [
  [
    ["Tire wear review", "Brake inspection", "Suspension check"],
    ["Seat retrim", "Wheel finish", "Track camera"],
  ],
  [
    ["Roof rack inspection", "Tailgate check", "Cabin filter review"],
    ["Roof carriers", "Cargo divider", "Fold-out table"],
  ],
  [
    ["Bed liner inspection", "Anchor point review", "Trailer socket check"],
    ["Bed drawer", "Tie-down kit", "Task lights"],
  ],
  [
    ["Charging cable check", "Cabin filter review", "Tire wear review"],
    ["Cable case", "All-weather liners", "Cargo organizer"],
  ],
  [
    ["Chain inspection", "Brake inspection", "Workshop visit"],
    ["Canvas panniers", "Touring screen", "Grips"],
  ],
  [
    ["Wheel truing", "Chain wear check", "Brake pad inspection"],
    ["Frame bag", "Light set", "Bar tape"],
  ],
];
function workshopShelf(v, build) {
  const i = bodyIndex(v);
  return (
    '<div class="workshopShelf"><h4>' +
    models[i][1] +
    " / " +
    (build ? "Build ideas" : "Reminder ideas") +
    '</h4><div class="row wrap">' +
    workshop[i][build ? 1 : 0]
      .map((name, j) => btn((build ? "quotePart:" : "suggestTask:") + j, esc(name), "Plus", "ghost"))
      .join("") +
    "</div><small>" +
    (build
      ? "Enter your own estimate before adding a part."
      : "Use your manual for the appropriate date or mileage.") +
    "</small></div>"
  );
}
function markStops(t) {
  const path = $(".tripMap path"),
    len = path.getTotalLength(),
    svg = path.ownerSVGElement;
  // Place a dot at the exact fraction for each stop. A skipped stop stays hollow.
  t.stops.forEach((_, i) => {
    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle"),
      p = path.getPointAtLength((i * len) / (t.stops.length - 1));
    const on = t.visited.includes(i);
    for (const [key, value] of Object.entries({
      cx: p.x,
      cy: p.y,
      r: on ? 6 : 4,
      fill: on ? "#ff793d" : "#19232a",
      stroke: on ? "#ffcc98" : "#b5c3c7",
      "stroke-width": 1.5,
    }))
      dot.setAttribute(key, value);
    svg.append(dot);
  });
}
