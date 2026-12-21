"use strict";
const $ = (s) => document.querySelector(s);
const root = $("#app"),
  modal = $("#modal"),
  inline = document.body.classList.contains("inline");
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const button = (id, img, rawLabel, style = "") => {
  const label = /^(pick|cmp-edit|seed)-/.test(id) ? rawLabel : t(rawLabel);
  return (
    '<button type="button" data-do="' +
    id +
    '" class="' +
    style +
    '" title="' +
    esc(label) +
    '" aria-label="' +
    esc(label) +
    '">' +
    (img ? icon(img) : "") +
    (style.includes("square") ? "" : "<span>" + esc(label) + "</span>") +
    "</button>"
  );
};
const examples = [
  [
    "Team retreat",
    "mountain",
    [
      "People = 8",
      "Nights = 3",
      "# Expenses",
      "Cabin = $480 × Nights",
      "Train = $95 × People",
      "Meals = $45 × People × (Nights + 1)",
      "Activities = $320",
      "# Split the bill",
      "Total = Cabin + Train + Meals + Activities",
      "Per person = Total ÷ People",
    ],
  ],
  [
    "Design quote",
    "pen",
    [
      "Hours = 32",
      "Rate = $85",
      "# Estimate",
      "Design = Hours × Rate",
      "Assets = $250",
      "Subtotal = Design + Assets",
      "Buffer = Subtotal × 10%",
      "Quote = Subtotal + Buffer",
    ],
  ],
  [
    "Subscriptions",
    "stack",
    [
      "Seats = 12",
      "Monthly rate = $29",
      "Months = 12",
      "# Annual plan",
      "Full price = Seats × Monthly rate × Months",
      "Discount = Full price × 20%",
      "Annual cost = Full price − Discount",
    ],
  ],
  [
    "Dinner split",
    "food",
    [
      "Friends = 5",
      "Dinner = $184",
      "Tip = Dinner × 18%",
      "Total = Dinner + Tip",
      "Each = Total ÷ Friends",
    ],
  ],
];
const templates = [
  ...examples,
  [
    "Sale price",
    "sale",
    [
      "Price = ¥299.80",
      "Discount = 15%",
      "Items = 3",
      "# Order summary",
      "Subtotal = Price × Items",
      "Savings = Subtotal × Discount",
      "Pay = Subtotal − Savings",
    ],
  ],
  [
    "Time budget",
    "chart",
    [
      "Meetings = 4",
      "Duration = 45 min",
      "Breaks = 30 min",
      "# Today",
      "Booked = Meetings × Duration + Breaks to h",
      "Available = 8 h − Booked",
    ],
  ],
  [
    "Unit conversions",
    "ruler",
    [
      "Distance = 5 km",
      "Weight = 2.5 kg",
      "# Quick conversions",
      "Weight to lb",
      "2 h + 45 min to min",
      "16 GB to GiB",
      "Distance to mi",
    ],
  ],

  [
    "Monthly budget",
    "stack",
    [
      "Income = $4800",
      "Rent = $1650",
      "Groceries = $580",
      "Transport = $210",
      "Other = $420",
      "# This month",
      "Spending = sum(Rent, Groceries, Transport, Other)",
      "Remaining = Income - Spending",
    ],
  ],
  [
    "Break-even",
    "chart",
    [
      "Price = $45",
      "Unit cost = $18",
      "Fixed costs = $2300",
      "# Minimum sales",
      "Margin = Price - Unit cost",
      "Units = ceil(Fixed costs / max(Margin, $0))",
    ],
  ],
  [
    "Shopping comparison",
    "sale",
    [
      "Small price = $12",
      "Large price = $21",
      "Small packs = 8",
      "Large packs = 16",
      "# Cost per item",
      "Small = Small price / Small packs",
      "Large = Large price / Large packs",
      "Best price = min(Small, Large)",
    ],
  ],
  [
    "Freelance rate",
    "pen",
    [
      "Target = $6400",
      "Days = 18",
      "Hours = 6",
      "Expenses = $720",
      "Billable = Days * Hours",
      "Hourly rate = ceil((Target + Expenses) / Billable)",
    ],
  ],
  [
    "Savings goal",
    "mountain",
    [
      "Monthly = $450",
      "Target = $12000",
      "Saved = $3200",
      "Remaining = max(Target - Saved, $0)",
      "Months = ceil(Remaining / Monthly)",
    ],
  ],
];
const exampleNames = {
  "Quick conversions": [
    "\u5feb\u901f\u6362\u7b97",
    "\u30af\u30a4\u30c3\u30af\u63db\u7b97",
  ],
  "Split the bill": ["\u8d39\u7528\u5206\u644a", "\u5272\u308a\u52d8"],
  "Order summary": ["\u8ba2\u5355\u6c47\u603b", "\u6ce8\u6587\u6982\u8981"],
  "Minimum sales": [
    "\u6700\u4f4e\u9500\u91cf",
    "\u6700\u4f4e\u8ca9\u58f2\u6570",
  ],
  "Cost per item": [
    "\u5355\u4ef6\u6210\u672c",
    "\u4e00\u500b\u5f53\u305f\u308a",
  ],
  "Monthly rate": ["\u6708\u5355\u4ef7", "\u6708\u984d\u5358\u4fa1"],
  "Annual plan": ["\u5e74\u5ea6\u65b9\u6848", "\u5e74\u9593\u30d7\u30e9\u30f3"],
  "Annual cost": ["\u5e74\u8d39", "\u5e74\u9593\u8cbb\u7528"],
  "Fixed costs": ["\u56fa\u5b9a\u6210\u672c", "\u56fa\u5b9a\u8cbb"],
  "Small price": ["\u5c0f\u5305\u88c5\u4ef7\u683c", "\u5c0f\u888b\u4fa1\u683c"],
  "Large price": ["\u5927\u5305\u88c5\u4ef7\u683c", "\u5927\u888b\u4fa1\u683c"],
  "Small packs": ["\u5c0f\u5305\u88c5\u6570\u91cf", "\u5c0f\u888b\u500b\u6570"],
  "Large packs": ["\u5927\u5305\u88c5\u6570\u91cf", "\u5927\u888b\u500b\u6570"],
  "Hourly rate": ["\u6bcf\u5c0f\u65f6\u62a5\u4ef7", "\u6642\u9593\u5358\u4fa1"],
  Activities: ["\u6d3b\u52a8\u8d39", "\u6d3b\u52d5\u8cbb"],
  "Per person": ["\u4eba\u5747", "\u4e00\u4eba\u5f53\u305f\u308a"],
  "Full price": ["\u539f\u4ef7", "\u5b9a\u4fa1"],
  "This month": ["\u672c\u6708", "\u4eca\u6708"],
  "Best price": ["\u6700\u4f4e\u5355\u4ef7", "\u6700\u4f4e\u5358\u4fa1"],
  Available: ["\u5269\u4f59\u65f6\u95f4", "\u7a7a\u304d\u6642\u9593"],
  Groceries: ["\u98df\u6750", "\u98df\u6599\u54c1"],
  Transport: ["\u4ea4\u901a", "\u4ea4\u901a\u8cbb"],
  Remaining: ["\u4f59\u989d", "\u6b8b\u984d"],
  "Unit cost": ["\u5355\u4f4d\u6210\u672c", "\u539f\u4fa1"],
  Expenses: ["\u652f\u51fa", "\u7d4c\u8cbb"],
  Estimate: ["\u4f30\u4ef7", "\u898b\u7a4d\u3082\u308a"],
  Subtotal: ["\u5c0f\u8ba1", "\u5c0f\u8a08"],
  Discount: ["\u6298\u6263", "\u5272\u5f15"],
  Meetings: ["\u4f1a\u8bae\u573a\u6b21", "\u4f1a\u8b70\u6570"],
  Duration: ["\u5355\u6b21\u65f6\u957f", "\u6240\u8981\u6642\u9593"],
  Distance: ["\u8ddd\u79bb", "\u8ddd\u96e2"],
  Spending: ["\u652f\u51fa", "\u652f\u51fa"],
  Billable: ["\u8ba1\u8d39\u5de5\u65f6", "\u8acb\u6c42\u6642\u9593"],
  Friends: ["\u4eba\u6570", "\u4eba\u6570"],
  Savings: ["\u8282\u7701\u91d1\u989d", "\u7bc0\u7d04\u984d"],
  Monthly: ["\u6bcf\u6708\u5b58\u5165", "\u6bce\u6708\u306e\u8caf\u91d1"],
  People: ["\u4eba\u6570", "\u4eba\u6570"],
  Nights: ["\u665a\u6570", "\u6cca\u6570"],
  Design: ["\u8bbe\u8ba1\u8d39", "\u30c7\u30b6\u30a4\u30f3\u6599"],
  Assets: ["\u7d20\u6750\u8d39", "\u7d20\u6750\u8cbb"],
  Buffer: ["\u9884\u7559\u8d39\u7528", "\u4e88\u5099\u8cbb"],
  Months: ["\u6708\u6570", "\u6708\u6570"],
  Dinner: ["\u665a\u9910", "\u5915\u98df"],
  Breaks: ["\u4f11\u606f", "\u4f11\u61a9"],
  Booked: ["\u5df2\u5b89\u6392", "\u4e88\u5b9a\u6e08\u307f"],
  Weight: ["\u91cd\u91cf", "\u91cd\u91cf"],
  Income: ["\u6536\u5165", "\u53ce\u5165"],
  Margin: ["\u5355\u4ef6\u5229\u6da6", "\u5358\u4f4d\u5229\u76ca"],
  Target: ["\u76ee\u6807", "\u76ee\u6a19"],
  Cabin: ["\u6c11\u5bbf", "\u5bbf\u6cca\u8cbb"],
  Train: ["\u706b\u8f66\u7968", "\u96fb\u8eca\u4ee3"],
  Meals: ["\u9910\u8d39", "\u98df\u8cbb"],
  Total: ["\u603b\u8ba1", "\u5408\u8a08"],
  Hours: ["\u5de5\u65f6", "\u4f5c\u696d\u6642\u9593"],
  Quote: ["\u62a5\u4ef7", "\u898b\u7a4d\u984d"],
  Seats: ["\u5e2d\u4f4d\u6570", "\u5e2d\u6570"],
  Price: ["\u5355\u4ef7", "\u5358\u4fa1"],
  Items: ["\u4ef6\u6570", "\u500b\u6570"],
  Today: ["\u4eca\u5929", "\u4eca\u65e5"],
  Other: ["\u5176\u4ed6", "\u305d\u306e\u4ed6"],
  Units: ["\u9500\u91cf", "\u8ca9\u58f2\u6570"],
  Small: ["\u5c0f\u5305\u88c5", "\u5c0f\u888b"],
  Large: ["\u5927\u5305\u88c5", "\u5927\u888b"],
  Saved: ["\u5df2\u5b58", "\u8caf\u91d1\u6e08\u307f"],
  Rate: ["\u65f6\u85aa", "\u6642\u7d66"],
  Each: ["\u4eba\u5747", "\u4e00\u4eba\u5f53\u305f\u308a"],
  Rent: ["\u623f\u79df", "\u5bb6\u8cc3"],
  Days: ["\u5929\u6570", "\u65e5\u6570"],
  Tip: ["\u5c0f\u8d39", "\u30c1\u30c3\u30d7"],
  Pay: ["\u5e94\u4ed8", "\u652f\u6255\u984d"],
};
const examplePattern = new RegExp(
  "\\b(" + Object.keys(exampleNames).join("|") + ")\\b",
  "g",
);
function localizeExample(line) {
  if (language === "en") return line;
  return line.replace(
    examplePattern,
    (name) => exampleNames[name][language === "ja" ? 1 : 0],
  );
}
function isBreakEven(line) {
  const formula = templates.find(([title]) => title === "Break-even")[2].at(-1);
  return (
    line === formula ||
    [0, 1].some(
      (i) =>
        line === formula.replace(examplePattern, (n) => exampleNames[n][i]),
    )
  );
}
const mark = '<img width="30" height="30" alt="" src="icon.svg">';
let shareOriginal = false,
  previewChanges = null,
  comparison = null;
let custom = [];
let sheets = [],
  active = 0,
  card = false,
  tab = "sheet",
  changes = {},
  timer,
  saveQueue = Promise.resolve(),
  version = 0;
const sheet = () => sheets[active];
const lines = () => sheet().lines;
const title = () => sheet().title.trim() || t("Untitled");
const cardMode = () => inline || card;
const result = (rows) => rows.findLast((r) => !r.note);
function notice(text) {
  $("#message").textContent = t(text);
  clearTimeout(timer);
  timer = setTimeout(() => ($("#message").textContent = ""), 3500);
}
let stored = null,
  saveStatus = "Saved locally";
function status(text) {
  saveStatus = text;
  const el = $("#status");
  if (el)
    el.innerHTML =
      (text === "Saved locally" ? icon("tick") : "") + esc(t(text));
}
function fits(items, templates) {
  const data = JSON.stringify({
    sheets: items,
    active,
    language,
    custom: templates,
  });
  return new TextEncoder().encode(JSON.stringify([{ data }])).length <= 240000;
}
function save() {
  const state = JSON.stringify({ sheets, active, language, custom });
  const seq = ++version;
  status("Saving…");
  // Only replace the copy we actually loaded. Other windows may have saved since.
  saveQueue = saveQueue
    .then(async () => {
      if (
        new TextEncoder().encode(JSON.stringify([{ data: state }])).length >
        240000
      )
        throw Error("Notebook full. Shorten a sheet to save.");
      const saved =
        stored === null
          ? await cove.sql.execute(
              "INSERT OR IGNORE INTO notebook (id, data) VALUES (1, ?)",
              [state],
            )
          : await cove.sql.execute(
              "UPDATE notebook SET data = ? WHERE id = 1 AND data = ?",
              [state, stored],
            );
      if (saved.changes === 0)
        throw Error(
          "Another window changed this notebook. Copy your edits before reopening.",
        );
      stored = state;
      if (seq === version) status("Saved locally");
    })
    .catch((e) => {
      if (seq === version) {
        status("Unsaved");
        notice(
          /^(Another window|Notebook full)/.test(e.message)
            ? e.message
            : "Save failed. Keep this sheet open and retry.",
        );
      }
    });
}
async function start() {
  await cove.ready;
  if (inline) {
    const read = (context) => {
      const items = context.snapshot?.items;
      if (!items?.length || sheets.length) return;
      try {
        if (items.length > 3) throw Error("Too many sheets");
        sheets = items.map(Plans.snapshot);
        setLanguage(sheets[0].language);
        if (sheets.length > 1) comparison = CompareUI.session(sheets);
        render();
        Cards.measure();
      } catch {
        root.textContent = "This saved sheet is unavailable.";
      }
    };
    root.textContent = "No saved calculation selected.";
    cove.ui.onContextChange(read);
    read(cove.ui.getContext());
    return;
  }
  await cove.sql.migrate([
    [
      {
        sql: "CREATE TABLE notebook (id INTEGER PRIMARY KEY, data TEXT NOT NULL)",
        params: [],
      },
    ],
  ]);
  const [record] = await cove.sql.query(
    "SELECT data FROM notebook WHERE id = 1",
    [],
  );
  if (record) {
    stored = record.data;
    const data = JSON.parse(stored);
    ({ sheets, active } = data);
    custom = data.custom ?? [];
    setLanguage(data.language);
  } else
    sheets = examples.map(([title, symbol, lines]) => ({
      title,
      symbol,
      lines: [...lines],
    }));

  cove.actions.register("sheets.prepare", ({description}) => {
    if (modal.open) throw Error("Close the current sheet dialog first.");
    DraftUI.open();
    const input = document.getElementById("description");
    if (!input || input.readOnly) throw Error("Open the draft view with AI available.");
    input.value = description;
    input.dispatchEvent(new Event("input", {bubbles:true}));
    return {text:"Comparison prepared. Review it in Calca before generating."};
  });
cove.actions.register("sheets.current", reviewedSheets);
  render();
  Handoff.listen();
}
function trialSheet() {
  const rows = CalcaMath.run(lines());
  return {
    ...sheet(),
    lines: withValues(rows, changes),
    knobs: controls(rows).map((r) => r.name),
  };
}
function sharingChoice() {
  return (
    '<div id="sharing" hidden><span>' +
    icon("chat") +
    t("Share in Chat") +
    "</span><div>" +
    button("share-base", null, "Original") +
    button("share-trial", null, "Trial") +
    "</div></div>"
  );
}
function updateChoice(base, next, dirty) {
  const area = $("#sharing");
  if (!area) return;
  area.hidden = !dirty;
  if (!dirty) {
    shareOriginal = false;
    return;
  }
  for (const [id, label, row, chosen] of [
    ["base", "Original", base, shareOriginal],
    ["trial", "Trial", next, !shareOriginal],
  ]) {
    const btn = area.querySelector('[data-do="share-' + id + '"]');
    const text = t(label) + " · " + (row.display || "—");
    btn.textContent = text;
    btn.title = text;
    btn.setAttribute("aria-label", text);
    btn.setAttribute("aria-pressed", String(chosen));
    btn.disabled = !!row.error;
  }
}
function reviewedSheets() {
  const items = [];
  const conditions = comparison
    ? Plans.conditions(comparison.plans.map(Plans.inspect))
    : [];
  const dirty =
    !comparison && Object.keys(previewChanges?.pending ?? changes).length > 0;
  const trial = dirty && !shareOriginal;
  for (const data of comparison?.plans ?? [trial ? trialSheet() : sheet()]) {
    const { rows, last, error } = Plans.inspect(data);
    if (error) return { text: t("Fix the calculations before sharing.") };
    const options = available(rows);
    const names = controlsFor(rows, data.knobs).map((r) => r.name);
    const summary = conditions[items.length];
    const assumptions = summary?.length
      ? summary
      : names
          .map((n) => options.find((r) => r.name === n))
          .filter(Boolean)
          .map((r) => r.name + " " + r.display);
    const content =
      (language === "en" ? "" : "Calca · " + language + "\n") +
      CalcaMath.reference(data.lines, rows, names);
    items.push({
      label: data.title.trim() || t("Untitled"),
      detail:
        (dirty ? t(trial ? "Trial" : "Original") + " · " : "") +
        (last.name || t("Result")) +
        " · " +
        last.display +
        (assumptions.length ? "\n" + assumptions.join("  ·  ") : ""),
      content,
    });
  }
  if (new TextEncoder().encode(JSON.stringify({ items })).length > 15000)
    return {
      text: t(
        "The selection is too long to share. Shorten the sheets or remove a comparison.",
      ),
    };
  return { items };
}
// Keep short editing histories per open sheet. Do not persist deleted content.
const journals = new WeakMap();
function journal() {
  if (!journals.has(sheet())) journals.set(sheet(), { undo: [], redo: [] });
  return journals.get(sheet());
}
function historyButtons() {
  for (const dir of ["undo", "redo"]) {
    for (const b of document.querySelectorAll('[data-do="' + dir + '"]'))
      b.disabled = !journal()[dir].length;
  }
}
function point(field) {
  return {
    title: sheet().title,
    lines: [...lines()],
    knobs: sheet().knobs,
    field,
  };
}
function beforeEdit(field) {
  const h = journal(),
    now = performance.now();
  if (!field || h.field !== field || now - h.at > 800) {
    h.undo.push(point(field));
    if (h.undo.length > 50) h.undo.shift();
  }
  h.at = now;
  h.field = field;
  h.redo = [];
  historyButtons();
}
function restore(dir) {
  const h = journal(),
    state = h[dir].pop();
  if (!state) return;
  const { field, ...data } = state;
  h[dir === "undo" ? "redo" : "undo"].push(point(field));
  h.field = null;
  Object.assign(sheet(), data);
  changes = {};
  render();
  save();
  if (field && $("#" + field)) $("#" + field).focus();
}
document.addEventListener("keydown", (e) => {
  if (
    cardMode() ||
    comparison ||
    modal.open ||
    e.isComposing ||
    !(e.metaKey || e.ctrlKey) ||
    e.target.matches(".exact")
  )
    return;
  if (e.key.toLowerCase() === "z") {
    e.preventDefault();
    restore(e.shiftKey ? "redo" : "undo");
  }
});
function library() {
  return (
    '<div class="brand">' +
    mark +
    "Calca</div>" +
    button("new", "plus", "New sheet", "new") +
    button("draft", "spark", "Draft with AI", "ai-tool") +
    button("templates", "stack", "Templates", "templates") +
    '<div class="caption">' +
    t("My sheets") +
    "</div>" +
    Workspace.navigation() +
    "<footer>" +
    button("ws-import", "import", "Import") +
    button("guide", "help", "Formula guide") +
    languageButton() +
    "</footer>"
  );
}
function render() {
  Editor.hide();
  document.documentElement.dataset.palette = sheet().color || "Blue";
  if (comparison) return CompareUI.render();
  if (cardMode()) {
    Cards.single();
    return;
  }
  root.innerHTML =
    "<aside>" +
    library() +
    "</aside><main><header>" +
    button("menu", "menu", "Sheets", "square") +
    '<div class="crumb">' +
    t("Sheets") +
    ' <b>/</b> <span id="crumb">' +
    esc(title()) +
    '</span></div><div class="spacer"></div><small id="status"></small>' +
    '<div class="history">' +
    button("undo", "undo", "Undo", "square") +
    button("redo", "redo", "Redo", "square") +
    "</div>" +
    button("draft", "spark", "Draft with AI", "square quick-draft") +
    button("compare", "compare", "Compare", "compare-tool") +
    button("options", "more", "Sheet options", "square") +
    button("card", "chat", "Preview card", "primary") +
    "</header>" +
    '<div class="workspace"><div class="cover">' +
    coverArt(sheet().symbol) +
    '<div class="eyebrow">' +
    icon(sheet().badge || sheet().symbol) +
    '<span id="count"></span></div>' +
    '<textarea rows="1" id="title" aria-label="' +
    t("Sheet title") +
    '" placeholder="' +
    t("Untitled") +
    '" maxlength="45">' +
    esc(sheet().title) +
    "</textarea></div>" +
    '<div class="tabs">' +
    button("sheet", null, "Sheet") +
    button("what", null, "What if") +
    "</div>" +
    '<div class="body"><section id="editor"><div id="rows"></div>' +
    Editor.starter() +
    '<div class="line-tools">' +
    button("add", "plus", "Add line", "add") +
    button("assist", "spark", "Ask AI", "add ask") +
    "</div>" +
    '<button id="dock" data-do="what" hidden><span></span><strong></strong>' +
    icon("adjust") +
    "</button>" +
    '</section><section id="scenario"></section></div></div></main>';
  status(saveStatus);
  historyButtons();
  function resizeTitle() {
    const field = $("#title");
    field.classList.toggle("long-title", field.value.length > 19);
    if (!CSS.supports("field-sizing", "content")) {
      field.style.height = "0px";
      field.style.height = field.scrollHeight + "px";
    }
  }
  resizeTitle();
  $("#title").oninput = (e) => {
    if (e.target.value.includes("\n"))
      e.target.value = e.target.value.replace(/[\r\n]/g, " ");
    resizeTitle();
    beforeEdit("title");
    sheet().title = e.target.value;
    $("#crumb").textContent = title();
    const selected = $("aside nav .selected");
    selected.querySelector("span").textContent = selected.title = title();
    selected.setAttribute("aria-label", title());
    save();
  };
  $("#title").onkeydown = (e) => {
    if (!e.isComposing && e.key === "Enter") {
      e.preventDefault();
      switchTab("sheet");
      focusLine(0);
    }
  };
  switchTab(tab);
  buildRows();
}
function switchTab(next) {
  tab = next;
  Editor.hide();
  root.dataset.tab = tab;
  document
    .querySelectorAll(".tabs button")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.do === tab));
}
function focusLine(i, at) {
  const input = $("#line" + i);
  if (input) {
    if (input.closest(".line").hidden) Workspace.expand();
    input.focus();
    input.closest(".line").scrollIntoView({ block: "nearest" });
    const p = at ?? input.value.length;
    input.setSelectionRange(p, p);
  }
}
function buildRows(focus, at) {
  Editor.hide();
  $("#rows").innerHTML = lines()
    .map(
      (v, i) =>
        '<div class="line"><button type="button" class="handle" draggable="true" data-do="ws-row-' +
        i +
        '" title="' +
        t("Line ") +
        (i + 1) +
        '" aria-label="' +
        t("Line options") +
        " " +
        (i + 1) +
        '">' +
        String(i + 1).padStart(2, "0") +
        '</button><div class="field"><div aria-hidden="true"></div><textarea rows="1" aria-label="' +
        t("Line ") +
        (i + 1) +
        '" spellcheck="false" autocomplete="off" maxlength="160" id="line' +
        i +
        '" placeholder="' +
        t("Type a calculation") +
        '">' +
        esc(v) +
        '</textarea></div><output for="line' +
        i +
        '"></output></div>',
    )
    .join("");
  Workspace.bindRows();
  document.querySelectorAll(".field textarea").forEach((input, i) => {
    Editor.bind(input, i);
    input.oninput = (e) => {
      if (input.value.includes("\n"))
        input.value = input.value.replace(/[\r\n]/g, " ");
      beforeEdit(input.id);
      lines()[i] = input.value;
      changes = {};
      const rows = refresh();
      if (!e.isComposing) Editor.suggest(input, i, rows);
      save();
    };
    input.onkeydown = (e) => {
      if (e.isComposing || e.keyCode === 229 || Editor.keydown(e)) return;
      if (e.altKey && ["ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        Workspace.move(i, i + (e.key === "ArrowUp" ? -1 : 1));
        return;
      }
      if (e.key === "F2") {
        e.preventDefault();
        Workspace.run("row-" + i);
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        insert(i + 1);
      }
      if (e.key === "Backspace" && !input.value && lines().length > 1) {
        e.preventDefault();
        beforeEdit();
        lines().splice(i, 1);
        changed(Math.max(i - 1, 0));
      }
      if (["ArrowUp", "ArrowDown"].includes(e.key) && input.scrollHeight < 40) {
        e.preventDefault();
        focusLine(i + (e.key === "ArrowDown" ? 1 : -1), input.selectionStart);
      }
    };
    input.onpaste = (e) => {
      const text = e.clipboardData.getData("text/plain");
      if (
        !/[\r\n]/.test(text) &&
        text.length +
          input.value.length -
          (input.selectionEnd - input.selectionStart) <=
          160
      )
        return;
      e.preventDefault();
      const merged =
        input.value.slice(0, input.selectionStart) +
        text.replace(/\r\n?/g, "\n").replace(/\n$/, "") +
        input.value.slice(input.selectionEnd);
      const parts = merged.split("\n");
      if (
        lines().length + parts.length > 61 ||
        parts.some((v) => v.length > 160)
      ) {
        notice("Use up to 60 lines and 160 characters per line.");
        return;
      }
      beforeEdit();
      lines().splice(i, 1, ...parts);
      changed(i + parts.length - 1);
    };
  });
  refresh();
  if (focus !== undefined) focusLine(focus, at);
}
function changed(focus) {
  changes = {};
  buildRows(focus);
  save();
}
function insert(i) {
  if (lines().length >= 60) return notice("This sheet has reached 60 lines.");
  beforeEdit();
  lines().splice(i, 0, "");
  changed(i);
}
function highlight(v) {
  if (/^[#\uFF03]/.test(v.trim())) return esc(v.trim().slice(1));
  return esc(v).replace(/([$¥€£]?[\d,.]+%?)|([=×÷+*\/−-])/g, (_, n, op) =>
    n ? "<em>" + n + "</em>" : "<b>" + op + "</b>",
  );
}
function refresh() {
  const rows = CalcaMath.run(lines());
  const count = rows.filter((r) => r.display).length;
  $("#count").textContent =
    count === 1 ? t("1 calculation") : count + t(" calculations");
  document.querySelectorAll(".line").forEach((el, i) => {
    const r = rows[i],
      v = lines()[i];
    el.className =
      "line" +
      (r.note && v.trim() ? " note" : "") +
      (r.error ? " invalid" : "") +
      (r.display?.length > 16 ? " large-output" : "") +
      (r === result(rows) && r.display ? " final" : "");
    el.querySelector(".field div").innerHTML = highlight(v);
    const out = el.querySelector("output");
    Editor.number(out, r.error ? t(r.error) : r.display || "");
    out.title = r.display
      ? t("Select result for copying") +
        (r.name ? " · " + t("Alt-click to reference") : "")
      : out.textContent;
    if (r.display) {
      out.tabIndex = 0;
      out.setAttribute("role", "button");
      out.setAttribute("aria-label", t("Select result ") + r.display);
      out.onclick = (e) => {
        if (e.altKey && r.name) {
          Workspace.reference(r.name);
          return;
        }
        const range = document.createRange();
        range.selectNodeContents(out);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        notice("Result selected. Press ⌘C or Ctrl+C to copy.");
      };
      out.onkeydown = (e) => {
        if (["Enter", " "].includes(e.key)) {
          e.preventDefault();
          out.click();
        }
      };
    } else {
      out.removeAttribute("role");
      out.removeAttribute("aria-label");
      out.removeAttribute("tabindex");
      out.onclick = out.onkeydown = null;
    }
  });
  Workspace.groups(rows);
  buildScenario(rows);
  Editor.update(rows);
  return rows;
}
function available(rows) {
  return Plans.inputs(rows);
}
function controls(rows) {
  return controlsFor(
    rows,
    (cardMode() ? previewChanges?.knobs : undefined) ?? sheet().knobs,
  );
}
function controlsFor(rows, knobs = []) {
  const options = available(rows);
  const pinned = knobs
    .map((name) => options.find((r) => r.name === name))
    .filter(Boolean);
  return [...new Set([...pinned, ...options])].slice(0, 2);
}
function selector(rows, r, slot) {
  const options = available(rows);
  if (options.length < 2) return "<span>" + esc(r.name) + "</span>";
  return (
    '<div class="choose"><select data-slot="' +
    slot +
    '" aria-label="' +
    t("Variable ") +
    (slot + 1) +
    '">' +
    options
      .map(
        (o) =>
          '<option value="' +
          o.i +
          '"' +
          (r.i === o.i ? " selected" : "") +
          ">" +
          esc(o.name) +
          "</option>",
      )
      .join("") +
    "</select>" +
    icon("down") +
    "</div>"
  );
}
function chooseKnob(rows, slot, index) {
  const selected = controls(rows),
    other = 1 - slot;
  if (selected[other]?.i === index) selected[other] = selected[slot];
  selected[slot] = rows[index];
  const names = selected.map((r) => r.name);
  if (inline) previewChanges.knobs = names;
  else {
    beforeEdit();
    sheet().knobs = names;
    save();
  }
  for (const values of [changes, previewChanges?.pending]) {
    if (!values) continue;
    for (const i in values)
      if (!selected.some((r) => r.i === Number(i))) delete values[i];
  }
  if (previewChanges?.pending && !Object.keys(previewChanges.pending).length)
    delete previewChanges.pending;
  buildScenario(rows);
}
function sliderMarkup(rows, r, slot) {
  const { ticks } = r.control;
  const value = changes[r.i] ?? ticks;
  const { min, max, step } = rangeFor(r.control, value);
  return (
    '<div class="knob">' +
    selector(rows, r, slot) +
    '<input class="exact" type="text" inputmode="decimal" id="value' +
    r.i +
    '" aria-label="' +
    t("Exact value for ") +
    esc(r.name) +
    '" value="' +
    esc(CalcaMath.literal(r.control, value)) +
    '">' +
    '<input type="range" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '" value="' +
    value +
    '" data-index="' +
    r.i +
    '" aria-label="' +
    esc(r.name) +
    '"></div>'
  );
}
// The stored tick unit never changes. Exact entry can refine the visible step.
function rangeFor(ctrl, value) {
  const decimals = String(Number(value.toFixed(4))).split(".")[1]?.length || 0;
  const step = 10 ** -decimals;
  return {
    min: ctrl.min ? step : 0,
    max: Math.max(ctrl.max, Math.ceil(value)),
    step,
  };
}
function bindKnobs(rows, area) {
  area
    .querySelectorAll("select")
    .forEach(
      (el) =>
        (el.onchange = () =>
          chooseKnob(rows, Number(el.dataset.slot), Number(el.value))),
    );
  area.querySelectorAll("input[type=range]").forEach((el) => {
    const i = el.dataset.index,
      ctrl = rows[i].control,
      exact = $("#value" + i);
    el.oninput = () => {
      shareOriginal = false;
      if (previewChanges) delete previewChanges.pending;
      if (Number(el.value) === ctrl.ticks) delete changes[i];
      else changes[i] = Number(el.value);
      updateScenario(rows);
    };
    exact.onfocus = () => {
      exact.value = String(Number((Number(el.value) / ctrl.scale).toFixed(4)));
      exact.select();
    };
    exact.onkeydown = (e) => {
      if (e.isComposing) return;
      if (e.key === "Enter") exact.blur();
      if (e.key === "Escape") {
        exact.value = String(
          Number((Number(el.value) / ctrl.scale).toFixed(4)),
        );
        exact.blur();
      }
    };
    exact.onblur = () => {
      if (!exact.isConnected) return;
      const text = exact.value.trim();
      const ticks = Number((Number(text) * ctrl.scale).toFixed(4));
      if (
        !/^\d*\.?\d{1,4}$/.test(text) ||
        Number(text) > 1000000 ||
        (ctrl.min && ticks === 0)
      ) {
        notice(
          ctrl.min
            ? "Enter a positive value up to 1,000,000 with up to four decimals."
            : "Enter 0 to 1,000,000 with up to four decimals.",
        );
        exact.value = CalcaMath.literal(ctrl, Number(el.value));
        return;
      }
      const bounds = rangeFor(ctrl, ticks);
      Object.assign(el, bounds);
      el.value = String(ticks);
      el.oninput();
    };
  });
}
function withValues(rows, values) {
  return lines().map((s, i) =>
    values[i] === undefined
      ? s
      : rows[i].name + " = " + CalcaMath.literal(rows[i].control, values[i]),
  );
}
function buildScenario(rows) {
  const last = result(rows),
    inputs = controls(rows),
    area = $("#scenario");
  if (!last || rows.some((r) => r.error)) {
    area.innerHTML =
      '<div class="hint">' +
      icon("adjust") +
      "<h3>" +
      t("What if") +
      "</h3>" +
      (last
        ? t("Fix the highlighted lines to try different values.")
        : t(
            "Start with a named value like <code>Hours = 8</code>, then use it in a calculation.",
          )) +
      "</div>";
    return;
  }
  area.innerHTML =
    (cardMode()
      ? ""
      : '<div class="scenario-head">' +
        icon("adjust") +
        t("What if") +
        '<div class="spacer"></div>' +
        button("reset", "reset", "Reset values", "square") +
        "</div>") +
    '<div class="summary"><span>' +
    (cardMode() ? '<i id="original-value" hidden></i>' : "") +
    esc(last.name || t("Result")) +
    "</span>" +
    (cardMode() && !inputs.length
      ? '<span class="expression" title="' +
        esc(last.expr) +
        '">' +
        esc(last.expr) +
        "</span>"
      : "") +
    '<strong id="number" aria-live="polite"></strong><small id="delta"></small></div>' +
    '<div id="graph"></div><div class="sliders">' +
    inputs.map((r, slot) => sliderMarkup(rows, r, slot)).join("") +
    "</div>" +
    (cardMode()
      ? ""
      : !inputs.length
        ? '<p class="tip">' +
          t(
            "Give a positive number a name, then use it in a later calculation to try different values.",
          ) +
          "</p>"
        : sharingChoice() +
          '<div class="apply-row">' +
          button("apply", "tick", "Apply to sheet", "apply") +
          button(
            "compare",
            "compare",
            "Compare to original",
            "branch trial-compare",
          ) +
          button("branch", "copy", "Save as new sheet", "branch") +
          "</div>");
  bindKnobs(rows, area);
  updateScenario(rows);
}
function updateScenario(rows) {
  const inputs = controls(rows),
    dirty = Object.keys(changes).length > 0;
  const calc = (values) => {
    const trial = CalcaMath.run(withValues(rows, values));
    return trial.find((r) => r.error) || result(trial);
  };
  const base = result(rows),
    next = calc(changes);
  const pending = previewChanges?.pending;
  updateChoice(base, pending ? calc(pending) : next, dirty || !!pending);
  const displayed = next.display || "—";
  $("#number").classList.toggle("lengthy", displayed.length > 13);
  Editor.number($("#number"), displayed);
  let delta = t(next.error) || "";
  if (next.error === "Cannot divide by zero" && isBreakEven(lines()[next.i]))
    delta = t("No break-even at this price.");
  if (dirty && next.value) {
    try {
      if (!!base.value.percent !== !!next.value.percent)
        throw Error("Check units");
      const diff = CalcaMath.difference(next.value, base.value);
      const change =
        (diff.n > 0n ? "+" : "") +
        CalcaMath.format({ ...diff, percent: next.value.percent }).replace(
          "%",
          " pp",
        );
      const percent = Plans.relative(next.value, base.value);
      delta =
        change +
        (percent ? " · " + percent : "") +
        (cardMode() ? "" : t(" from ") + base.display);
    } catch {
      delta = t("Different result or unit");
    }
  }
  if (cardMode()) {
    const reset = $('[data-do="reset"]');
    reset.title = reset.getAttribute("aria-label") + " · " + base.display;
    const original = $("#original-value");
    if (original) {
      original.hidden = !dirty;
      original.textContent = t("Original") + " " + base.display;
    }
  }
  $("#delta").textContent = delta;
  $("#delta").title = delta;
  if (cardMode()) {
    $("#number").classList.add("fit");
    $("#delta").classList.add("fit");
  }
  $('[data-do="reset"]').disabled = !dirty;
  document
    .querySelectorAll(".apply-row button")
    .forEach((btn) => (btn.disabled = !dirty || !!next.error));
  const copy = $('[data-do="branch"]');
  if (copy) {
    copy.hidden = !dirty;
    $(".trial-compare").hidden = !dirty;
  }
  for (const r of inputs) {
    const el = $('[data-index="' + r.i + '"]');
    const label = CalcaMath.literal(r.control, Number(el.value));
    $("#value" + r.i).value = label;
    $("#value" + r.i).style.width = label.length + 2.5 + "ch";
    el.setAttribute("aria-valuetext", label);
    const original = CalcaMath.literal(r.control, r.control.ticks);
    el.title = t("Original") + " · " + original;
    const fraction =
      (r.control.ticks - Number(el.min)) / (Number(el.max) - Number(el.min));
    el.classList.toggle("moved", Number(el.value) !== r.control.ticks);
    el.style.setProperty(
      "--start",
      "calc(" + fraction * 100 + "% + " + (8 - 16 * fraction) + "px)",
    );
    el.style.setProperty(
      "--progress",
      (100 * (el.value - el.min)) / (el.max - el.min) + "%",
    );
  }
  const first = inputs[0],
    graph = $("#graph");
  graph.innerHTML = "";
  const fitCard = () => {
    if (cardMode()) Cards.update(displayed, delta, dirty);
  };
  if (!first) return fitCard();
  const { ticks } = first.control;
  const x = changes[first.i] ?? ticks;
  const range = $('[data-index="' + first.i + '"]');
  const min = Number(range.min),
    max = Number(range.max),
    step = Number(range.step);
  const samples = Math.min(30, Math.round((max - min) / step));
  const xs = [
    ...new Set(
      [...Array(samples + 1)]
        .map(
          (_, i) =>
            min + step * Math.round((i * (max - min)) / (samples * step)),
        )
        .concat(x, ticks),
    ),
  ].sort((a, b) => a - b);
  const ys = xs.map((k) => {
    const v = calc({ ...changes, [first.i]: k }).value;
    return v &&
      v.unit === base.value.unit &&
      !!v.percent === !!base.value.percent
      ? Number(v.n) / Number(v.d)
      : NaN;
  });
  const valid = ys.filter(Number.isFinite);
  const low = Math.min(...valid),
    high = Math.max(...valid);
  const original = Number(base.value.n) / Number(base.value.d);
  if (!Number.isFinite(high) || !Number.isFinite(low) || high === low)
    return fitCard();
  const pts = xs.map((k, i) => [
    6 + (228 * (k - min)) / (max - min),
    8 + (62 * (high - ys[i])) / (high - low),
  ]);
  const segments = [[]];
  for (const pt of pts) {
    if (Number.isFinite(pt[1])) segments.at(-1).push(pt);
    else if (segments.at(-1).length) segments.push([]);
  }
  const paths = segments
    .filter((s) => s.length >= 2)
    .map((s) => {
      const line = "M" + s.map((p) => p.join(",")).join("L");
      return { line, fill: line + "V82H" + s[0][0] + "Z" };
    });
  const [cx, cy] = pts[xs.indexOf(x)];
  if (!paths.length) return fitCard();
  graph.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 240 90"><defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".25"/><stop offset="1" stop-color="currentColor" stop-opacity=".02"/></linearGradient></defs>' +
    (dirty && original >= low && original <= high
      ? '<path d="M6 ' +
        (8 + (62 * (high - original)) / (high - low)) +
        'H234" stroke="currentColor" stroke-dasharray="4 4" opacity=".65"/><circle cx="' +
        (6 + (228 * (ticks - min)) / (max - min)) +
        '" cy="' +
        (8 + (62 * (high - original)) / (high - low)) +
        '" r="3.8" fill="var(--paper)" stroke="currentColor"/>'
      : "") +
    '<path d="M6 10H234M6 46H234M6 82H234" stroke="var(--line)" stroke-dasharray="3 3"/><path d="' +
    paths.map((p) => p.fill).join("") +
    '" fill="url(#fill)"/><path d="' +
    paths.map((p) => p.line).join("") +
    '" stroke="currentColor" stroke-width="2.3" fill="none" stroke-linejoin="round"/>' +
    (Number.isFinite(cy)
      ? '<path d="M' +
        cx +
        " " +
        cy +
        'V82" stroke="currentColor" stroke-dasharray="3 3"/><circle cx="' +
        cx +
        '" cy="' +
        cy +
        '" r="5" fill="currentColor" stroke="var(--paper)" stroke-width="2.2"/>'
      : "") +
    "</svg>" +
    '<div class="axis"><span>' +
    esc(CalcaMath.literal(first.control, min)) +
    "</span>" +
    "<b>" +
    esc(first.name) +
    "</b>" +
    "<span>" +
    esc(CalcaMath.literal(first.control, max)) +
    "</span></div>";
  fitCard();
}
function popup(name, html) {
  modal.innerHTML =
    '<div class="modalhead"><h2>' +
    t(name) +
    "</h2>" +
    button("close", "close", "Close", "square") +
    "</div>" +
    html;
  modal.showModal();
}
function select(i, trial) {
  active = i;
  sheet().recent = Date.now();
  journal().field = null;
  tab = trial ? "what" : "sheet";
  changes = trial ?? {};
  shareOriginal = false;
  modal.close();
  render();
  save();
}
function create(copy = false, variant = null, template = null) {
  if (sheets.length >= 20) {
    modal.close();
    return notice("Remove a sheet before adding another.");
  }
  const s = template
    ? {
        title: t(template[0]),
        symbol: template[1],
        lines: template[2].map(localizeExample),
      }
    : copy
      ? {
          ...sheet(),
          title: title().slice(0, 35) + (variant ? t(" · Option") : t(" copy")),
          lines: variant || [...lines()],
        }
      : { title: "", symbol: "sheet", lines: [""] };
  sheets.unshift(s);
  select(0);
  $("#title").select();
}
document.addEventListener("click", async (e) => {
  const action = e.target.closest("button")?.dataset.do;
  if (!action) return;
  if (action.startsWith("ticket-")) return Cards.action(action.slice(7));
  if (!inline && action.startsWith("seed-"))
    return Editor.seed(Number(action.slice(5)));
  if (!inline && action.startsWith("lang-"))
    return chooseLanguage(action.slice(5));
  if (action.startsWith("cmp-")) return CompareUI.action(action.slice(4));
  if (inline && !["open", "reset"].includes(action)) return;
  if (action.startsWith("ws-")) return Workspace.run(action.slice(3));
  if (action.startsWith("pick-template-"))
    return Workspace.add(custom[Number(action.slice(14))]);
  if (action.startsWith("pick-")) return select(Number(action.slice(5)));
  if (action.startsWith("start-"))
    return create(false, null, templates[Number(action.slice(6))]);
  switch (action) {
    case "language":
      selectLanguage();
      break;
    case "assist":
      DraftUI.assist();
      break;
    case "draft":
      DraftUI.open();
      break;
    case "compare":
      CompareUI.begin();
      window.scrollTo(0, 0);
      break;
    case "templates":
      popup(
        "Start from a template",
        Workspace.gallery() +
          "<p>" +
          t("Choose a fresh copy to make your own.") +
          '</p><div class="gallery">' +
          templates
            .map(([name, img], i) => button("start-" + i, img, name))
            .join("") +
          "</div>",
      );
      break;
    case "undo":
    case "redo":
      modal.close();
      restore(action);
      break;
    case "close":
      if (modal.classList.contains("draft")) DraftUI.close();
      else modal.close();
      break;
    case "menu":
      if (
        root.classList.contains("focus-mode") ||
        matchMedia("(max-width: 1060px)").matches
      )
        popup("Sheets", library());
      else root.classList.toggle("folded");
      break;
    case "new":
      create();
      break;
    case "duplicate":
      create(true);
      break;
    case "options":
      popup(
        "Sheet options",
        Workspace.options() +
          button("assist", "spark", "Ask AI") +
          button("undo", "undo", "Undo") +
          button("redo", "redo", "Redo") +
          languageButton() +
          button("duplicate", "copy", "Duplicate sheet") +
          button("templates", "stack", "Templates") +
          button("guide", "help", "Formula guide") +
          button("delete", "trash", "Delete sheet", "danger"),
      );
      historyButtons();
      break;
    case "delete":
      popup(
        "Delete sheet?",
        "<p>" +
          t("This will remove “") +
          esc(title()) +
          t("” and all its calculations.") +
          "</p>" +
          button("close", null, "Cancel") +
          button("confirm", "trash", "Delete sheet", "danger"),
      );
      break;
    case "confirm":
      sheets.splice(active, 1);
      if (sheets.length) select(0);
      else create();
      break;
    case "guide":
      popup(
        "Formula guide",
        `<p>${t("Write one expression per line. The final line is the main result. Use earlier names in later calculations.")}</p>
        <pre>People = 8
Price = $45
# Dinner
Cost = People × Price
Tip = Cost × 18%
Each = (Cost + Tip) / People</pre>
        <h3>${t("Quick calculations")}</h3>
        <pre>15% off ¥299.90
20% of €50
2 h + 45 min to min
5 km to mi
500 g + 2 kg to kg
1 GB to MiB</pre>
        <p>${t("Use + − × ÷ or + - * / and parentheses. Percent means division by 100. Use $ ¥ € £ separately. No exchange rates are applied. Money rounds for display only.")}</p>
        <h3>${t("Functions")}</h3>
        <pre>ceil(23 / 5)     floor(2.9)
round($19.876, 2)
avg(4, 7, 10)    sum(2, 3)
min(5, 8)        max(4, 10)
change(120, 150)
2 ^ 10
if(3 > 2, $5, $10)
days(2026-12-14, 2026-12-31)</pre>
        <p>${t("Use commas between arguments and omit thousands separators inside functions.")}</p>
        <h3>${t("Supported units")}</h3>
        <pre>mm cm m km in ft yd mi
mg g kg oz lb
s min h day wk
ml l
B KB MB GB TB KiB MiB GiB TiB</pre>
        <h3>${t("What if")}</h3>
        <p>${t("Adjust up to two inputs used by the result. Enter a value up to one million with up to four decimals or drag a slider. Choose Original or Trial before loading records in Chat.")}</p>
        <h3>${t("Editing")}</h3><p>${t("Click a line number or press F2 for actions. Drag the number or press Alt + ↑ / ↓ to move a line.")}</p>
        <p>${t("Press Enter for a new line. Backspace removes a blank line. Start a heading with #. Click any result to select it for copying.")}</p>
        <p>${t("Use ⌘Z or Ctrl+Z to undo. Add Shift to redo. History is kept while this notebook stays open.")}</p>`,
      );
      break;
    case "add":
      insert(lines().length);
      break;
    case "sheet":
    case "what":
      switchTab(action);
      window.scrollTo(0, 0);
      break;
    case "share-base":
    case "share-trial":
      shareOriginal = action === "share-base";
      if (card) {
        if (shareOriginal && !previewChanges.pending) {
          previewChanges.pending = changes;
          changes = {};
        } else if (!shareOriginal && previewChanges.pending) {
          changes = previewChanges.pending;
          delete previewChanges.pending;
        }
        buildScenario(CalcaMath.run(lines()));
      } else updateScenario(CalcaMath.run(lines()));
      break;
    case "reset":
      changes = {};
      buildScenario(CalcaMath.run(lines()));
      break;
    case "apply":
      beforeEdit();
      sheet().lines = withValues(CalcaMath.run(lines()), changes);
      changed();
      notice("Values applied. Undo to restore the original.");
      break;
    case "branch":
      create(true, withValues(CalcaMath.run(lines()), changes));
      break;
    case "review":
      try {
        await cove.ui.reviewContext();
      } catch {
        notice("Review is unavailable. Reopen Calca and try again.");
      }
      break;
    case "card":
      window.scrollTo(0, 0);
      if (!comparison && Plans.inspect(sheet()).error)
        return notice("Fix the calculations before sharing.");
      previewChanges = {};
      if (!comparison && shareOriginal && Object.keys(changes).length) {
        previewChanges.pending = changes;
        changes = {};
      }
      card = true;
      render();
      break;
    case "closecard":
      card = false;
      changes = previewChanges.pending ?? changes;
      previewChanges = null;
      render();
      break;
    case "open":
      try {
        await Handoff.open();
      } catch {
        notice("Open Calca from My apps.");
      }
      break;
  }
});
window.addEventListener("DOMContentLoaded", () =>
  start().catch(() => {
    root.textContent =
      "Calca could not load this notebook. Reopen the app to retry.";
  }),
);
