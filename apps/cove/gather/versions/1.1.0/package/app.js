"use strict";
const $ = (q) => document.querySelector(q),
  $$ = (q) => Array.from(document.querySelectorAll(q)),
  host = window.cove,
  ctx = () => host?.ui.getContext() || {},
  can = (k) => !!host?.supports?.(k);
const esc = (s) =>
  String(s ?? "").replace(
    /[<>&"']/g,
    (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" })[c],
  );
const icon = (k, n = 17) =>
  k
    ? '<svg width="' +
      n +
      '" height="' +
      n +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      ICONS[k] +
      "</svg>"
    : "";
function button(key, label, i = "", cls = "btn", extra = "") {
  return (
    '<button type="button" data-do="' +
    key +
    '" class="' +
    cls +
    '" ' +
    extra +
    ">" +
    icon(i) +
    label +
    "</button>"
  );
}
const btn = button,
  ic = (key, i, title, cls = "", extra = "") =>
    btn(key, "", i, "ico " + cls, 'title="' + esc(title) + '" aria-label="' + esc(title) + '" ' + extra);
const choice = (key, i, label, detail = "", on = false) =>
  btn(
    key,
    '<span class="grow clip">' +
      esc(label) +
      (detail ? "<small>" + esc(detail) + "</small>" : "") +
      "</span>" +
      icon(on ? "Check" : "ChevronRight", 15),
    i,
    "choice" + (on ? " on" : ""),
  );
const chip = (k, text, on = false, i = "") => btn(k, esc(text), i, "pill" + (on ? " on" : ""));
const field = (id, title, value = "", hint = "", multi = false) =>
  '<div class="field">' +
  (title ? "<label>" + esc(title) + "</label>" : "") +
  '<div id="' +
  id +
  '" role="textbox" aria-label="' +
  esc(title || hint) +
  '" class="' +
  (multi ? "multi" : "") +
  '" data-hint="' +
  esc(hint) +
  '" contenteditable="plaintext-only" aria-multiline="' +
  multi +
  '" spellcheck="false">' +
  esc(value) +
  "</div></div>";
const val = (id) => $("#" + id).innerText.trim(),
  txt = (id, n = 80) =>
    val(id)
      .replace(/[\n\r\t]+/g, " ")
      .slice(0, n)
      .trim();
const line = (s) => '<div class="line">' + s + "</div>",
  flag = (s) => '<div class="flag">' + s + "</div>",
  tools = (s) => '<div class="tools">' + s + "</div>";
const dateText = (s) =>
  s
    ? new Date(s + "T12:00:00").toLocaleDateString("en-GB", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "Set date";
const small = () => innerWidth <= 760;
let p,
  I,
  rev = 0,
  view = "floor",
  hist = [],
  ahead = [],
  saving = false,
  focusBefore,
  dialogHandler = null,
  closeHook = null,
  phase = 0,
  toastTimer,
  selected = "",
  pick = "",
  drawer = false,
  search = "",
  tab = "left",
  filter = "",
  scale = 1,
  zoom = 1,
  panX = 0,
  panY = 0,
  gesture,
  drag,
  spin = false,
  night = false,
  threeView;
const getObj = (id) => [...p.tables, ...p.props].find((t) => t.id === id);
function say(msg) {
  clearTimeout(toastTimer);
  $("#message").textContent = msg;
  toastTimer = setTimeout(() => ($("#message").textContent = ""), 4200);
}
function fail(e) {
  say(e?.message || "That change was not saved. Check your access and try again.");
}
function close() {
  if (closeHook) closeHook();
  closeHook = null;
  dialogHandler = null;
  $("#popup").replaceChildren();
  phase++;
  $("#top").inert = $("#app").inert = $("#float").inert = false;
  focusBefore?.focus?.({ preventScroll: true });
}
function modal(title, body, actions = "", handler = null, width = 480) {
  traceSeat(null);
  if (!$("#popup").firstChild) focusBefore = document.activeElement;
  phase++;
  dialogHandler = handler;
  $("#top").inert = $("#app").inert = $("#float").inert = true;
  if ($("#message .receipt")) say("");
  $("#popup").innerHTML =
    '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="popTitle" style="--width:' +
    width +
    'px"><header class="row"><h2 id="popTitle" class="clip">' +
    esc(title) +
    "</h2>" +
    ic("close", "X", "Close") +
    '</header><section><div class="stack">' +
    body +
    "</div></section>" +
    (actions ? "<footer>" + actions + "</footer>" : "") +
    "</div>";
  $("#popup [data-do=close]").focus({ preventScroll: true });
}
function saveBar(label = "Save", pre = "") {
  return pre + btn("close", "Cancel", "", "btn push") + btn("save", label, "", "btn solid");
}
function ask(title, note, label, yes) {
  modal(title, flag(esc(note)), saveBar(label), (k) => {
    if (k === "save") return yes();
  });
}
function searchBox(local = false) {
  return (
    '<div class="search">' +
    icon("Search", 16) +
    field(
      local ? "chairSearch" : "find",
      "",
      local ? "" : search,
      !local && tab === "tables" ? "Find table or guest" : "Search guests",
    )
      .replace('<div class="field">', "")
      .slice(0, -6) +
    ic("clear", "X", "Clear search", "", !local && search ? "" : "hidden") +
    "</div>"
  );
}
function avatar(g) {
  let [b, c] = pigment(I, g);
  return (
    '<i class="avatar" style="background:' +
    b +
    ";color:" +
    c +
    ';font-style:normal">' +
    esc(initials(g.name)) +
    "</i>"
  );
}
function spot(g) {
  let a = I.seated.get(g.id);
  return a ? a.t.name + " · " + (a.j + 1) : g.rsvp === "No" ? "Declined" : "Unseated";
}
function who(g, asList = false) {
  return (
    avatar(g) +
    '<span class="grow clip"><b class="clip">' +
    esc(g.name) +
    '</b><small class="clip">' +
    esc(asList ? layerCaption(g) : g.group || "Individual") +
    (g.rsvp === "Pending" ? " · Pending" : "") +
    (g.near ? " · Near entry" : "") +
    "</small></span>"
  );
}
function matches(g) {
  return (
    (!filter || filter === g.group) &&
    [g.name, g.group, g.meal, spot(g)].join(" ").toLowerCase().includes(search.trim().toLowerCase())
  );
}
function rowGuest(g) {
  const a = I.seated.get(g.id);
  const seat = a
    ? '<span class="ledger-seat clip">' + esc(a.t.name) + "<span> · " + pad(a.j + 1) + "</span></span>"
    : '<span class="accent">' + icon("CirclePlus", 18) + "</span>";
  return btn(
    "person:" + g.id,
    '<span class="grip">' +
      icon("GripVertical", 13) +
      "</span>" +
      who(g, true) +
      (g.lock ? icon("Pin", 12) : "") +
      seat,
    "",
    "guest" + (g.id === pick ? " on" : ""),
    'data-person="' + g.id + '" aria-label="' + esc(g.name + " · " + spot(g)) + '"',
  );
}
function spotlight() {
  const plan = $("#plan");
  if (!plan) return;
  for (let el of plan.querySelectorAll(".spotlight")) el.classList.remove("spotlight");
  if (!search.trim() && !filter) return;
  for (let [id, a] of I.seated)
    if (matches(I.by.get(id)))
      plan.querySelector('[data-do="seat:' + a.t.id + ":" + a.j + '"]')?.classList.add("spotlight");
}
function showList() {
  spotlight();
  if (tab === "tables") return tableIndex();
  let left = tab === "left",
    waiting = I.left.filter(matches),
    assigned = left ? [] : I.going.filter((g) => I.seated.has(g.id) && matches(g));
  const group = (name, data) =>
    data.length
      ? (!left ? '<div class="list-head">' + name + " · " + data.length + "</div>" : "") +
        data.map(rowGuest).join("")
      : "";
  $("#list").innerHTML =
    group("Unseated", waiting) + group("Seated", assigned) ||
    '<div class="empty">' +
      (search || filter ? "No matches" : left ? "Everyone has a seat." : "No guests yet.") +
      "</div>";
}
function asideHTML() {
  return (
    '<aside class="' +
    (drawer ? "show" : "") +
    '">' +
    btn(
      "setting",
      '<div class="ribbon-copy"><span class="clip">' +
        esc(p.name) +
        "</span><small>" +
        dateText(p.day) +
        "</small></div>",
      "",
      "event-ribbon",
      'aria-label="Edit gathering"',
    ) +
    '<div class="aside-head stack"><div class="row">' +
    searchBox() +
    line(
      ic("filter", "ListFilter", "Filter by group", filter ? "on" : "") +
        ic("drawer", "X", "Close list", "narrow"),
    ) +
    "</div>" +
    '</div><div class="tabs">' +
    [
      ["all", "Guests", I.going.length],
      ["left", "Unseated", I.left.length],
      ["tables", "Tables", p.tables.length],
    ]
      .map(([k, l, n]) =>
        btn("tab:" + k, l + ' <span class="badge">' + n + "</span>", "", tab === k ? "on" : ""),
      )
      .join("") +
    '</div><div id="list"></div><div class="aside-foot stack"><div class="hint">' +
    (tab === "tables" ? "Open a table to review its seats." : modeHint()) +
    "</div>" +
    line(btn("guest", "Add guest", "Plus") + btn("import", "Import", "Upload")) +
    "</div></aside>"
  );
}
function drawHeader() {
  $("#top").classList.toggle("on-plan", view === "floor" && !spin);
  $("#top").innerHTML =
    '<div class="line"><div class="logo">' +
    logo +
    '<span>Gather</span></div><i class="rule"></i>' +
    btn(
      "events",
      '<div class="grow"><span class="events-title">Gatherings</span><span class="clip current-event">' +
        esc(p.name) +
        '</span><small class="clip">' +
        (p.sample ? "Sample · " : "") +
        dateText(p.day) +
        "</small></div>" +
        icon("ChevronDown", 15),
      "",
      "event",
      'aria-label="Events and settings"',
    ) +
    '</div><nav class="segment">' +
    [
      ["floor", "Floor plan", "LayoutDashboard"],
      ["book", "Guests", "Users"],
      ["door", "Check-in", "ClipboardCheck"],
    ]
      .map(([k, l, i]) =>
        btn(
          "nav:" + k,
          l,
          i,
          k === view ? "on" : "",
          'aria-label="' + l + '" aria-pressed="' + (k === view) + '"',
        ),
      )
      .join("") +
    '</nav><div class="actions">' +
    ic("undo", "Undo2", "Undo", "undo", hist.length ? "" : "disabled") +
    ic("redo", "Redo2", "Redo", "undo", ahead.length ? "" : "disabled") +
    '<i class="rule"></i>' +
    btn(
      "desk",
      "<span>" + (host ? "Cove" : "Host desk") + "</span>",
      "BookOpen",
      "desk-btn",
      'aria-label="Host desk" title="Host desk"',
    ) +
    ic("more", "Ellipsis", "More actions") +
    btn(
      "print",
      '<span class="desktop">Export</span>',
      "Printer",
      "btn solid",
      'aria-label="Print and export"',
    ) +
    "</div>";
}
function shortList() {
  let seats = p.tables
    .map((t) =>
      btn(
        "item:" + t.id,
        '<span class="clip">' +
          esc(t.name) +
          "</span><small>" +
          t.seats.filter(Boolean).length +
          " / " +
          t.seats.length +
          "</small>",
        "",
        "quick-seat",
      ),
    )
    .join("");
  let people = I.left
    .map((g) =>
      btn(
        "person:" + g.id,
        avatar(g) + '<span class="clip">' + esc(g.name) + "</span>",
        "",
        "pill" + (pick === g.id ? " on" : ""),
      ),
    )
    .join("");
  return (
    '<div class="quick stack"><div class="row"><h2>Unseated <span class="count">' +
    I.left.length +
    "</span></h2>" +
    btn("drawer", "Guest list", "Users", "pill") +
    '</div><div class="rail">' +
    (people || btn("guest", "Add guest", "Plus", "pill") + btn("import", "Import", "Upload", "pill")) +
    '</div><div class="row"><h2>Tables <span class="count">' +
    p.tables.length +
    "</span></h2>" +
    btn("warnings", I.seated.size + " / " + I.capacity + " seated", "CircleCheck", "pill") +
    '</div><div class="rail">' +
    (seats || btn("addtable", "Add table", "Plus", "pill")) +
    "</div></div>"
  );
}
function draw(restore = null) {
  if ($("#message .receipt")) say("");
  if (threeView) {
    threeView.dispose();
    threeView = null;
  }
  I = indexPlan(p);
  drawHeader();
  resetPanel();
  if (view !== "floor") return book();
  let conflicts = issues(p),
    toolsHTML =
      btn("drawer", "", "Users", "btn narrow", 'aria-label="Guest list"') +
      btn(
        "setting",
        '<span class="mid">' +
          themes[p.theme] +
          " · </span>" +
          p.w / 50 +
          " × " +
          p.h / 50 +
          " m" +
          icon("ChevronDown", 13),
        "Flower2",
        "btn",
        'aria-label="Venue settings"',
      );
  const bar =
    '<div class="spacebar"><div class="line">' +
    toolsHTML +
    '</div><div class="segment">' +
    btn("plan", "Plan", "Map", !spin ? "on" : "", 'aria-label="Plan"') +
    btn("3d", "3D", "Box", spin ? "on" : "", 'aria-label="3D"') +
    "</div>" +
    (!spin
      ? '<div class="line zoom">' +
        btn(
          "display",
          "<span>" + planModes[planMode][0] + "</span>" + icon("ChevronDown", 12),
          planModes[planMode][1],
          "mode-control" + (planMode ? " on" : ""),
          'aria-label="Show on the plan" title="Show on the plan"',
        ) +
        ic("out", "Minus", "Zoom out") +
        btn("fit", "100%", "", "", 'id="fit" title="Fit plan"') +
        ic("in", "Plus", "Zoom in") +
        ic("fit", "Scan", "Reset view", "mid") +
        "</div>"
      : line(
          ic("sun", night ? "Moon" : "Sun", "Toggle evening") +
            ic("home3", "Focus", "Reset view") +
            ic("camera", "Download", "Save view"),
        )) +
    "</div>";
  let stats = btn(
    "warnings",
    conflicts.length ? conflicts.length + " issues" : I.seated.size + " / " + I.capacity + " seated",
    conflicts.length ? "AlertTriangle" : "CircleCheck",
    "btn " + (conflicts.length ? "err" : "ok"),
  );
  let dock =
    '<div class="dock">' +
    btn("addtable", "Table", "Plus", "btn") +
    btn("object", "Decor", "Flower2", "btn") +
    btn("rules", "Rules", "Link", "btn") +
    '<i class="rule"></i>' +
    (conflicts.length ? stats : '<span class="mid">' + stats + "</span>") +
    btn("auto", "Auto-seat", "WandSparkles", "btn solid") +
    "</div>";
  $("#app").innerHTML =
    (!spin ? asideHTML() : "") +
    '<section class="space">' +
    bar +
    (spin
      ? '<div id="theatre"></div>'
      : '<div class="pocket-title"><div class="sprig"></div><div class="clip">' +
        esc(p.name) +
        '</div></div><div id="deck"><div id="plan"></div></div><small class="pocket-guide">Pinch to zoom &nbsp; · &nbsp; Tap a table to see its guests</small>' +
        shortList() +
        dock) +
    (pick && !spin ? placementBar() : "") +
    '</section><div id="tip"></div>';
  if (spin) {
    try {
      threeView = venue3D($("#theatre"), p, night, restore);
    } catch (e) {
      spin = false;
      draw();
      say("3D needs WebGL 2. Open Gather in a compatible browser.");
      console.error(e);
    }
    return;
  }
  drawPlan();
  showList();
  markSuggestion();
  stemArt($(".pocket-title .sprig"));
  eventRibbon();
  if (selected) inspect(selected);
  else resetPanel();
}
function drawPlan() {
  let board = $("#plan");
  board.replaceChildren(mapCanvas(p, Math.min(2.6, 3200 / p.w, 2600 / p.h), planMode));
  board.style.width = p.w + "px";
  board.style.height = p.h + "px";
  for (let t of [...p.tables, ...p.props]) {
    const [w, h] = sizes(t);
    let el = document.createElement("div");
    el.style.cssText =
      "position:absolute;left:" + t.x + "px;top:" + t.y + "px;transform:rotate(" + t.angle + "deg)";
    el.dataset.item = t.id;
    el.innerHTML = btn(
      "item:" + t.id,
      "",
      "",
      "map-btn" + (selected === t.id ? " chosen" : ""),
      'aria-label="' +
        esc(t.name) +
        '" data-table="' +
        t.id +
        '" style="width:' +
        w +
        "px;height:" +
        h +
        "px;border-radius:" +
        (t.kind === "round" ? "50%" : "8px") +
        '"',
    );
    if (t.seats)
      chairs(t).forEach(([x, y], j) => {
        let g = I.by.get(t.seats[j]),
          caption = t.name + " · " + (j + 1) + " · " + (g ? g.name : "Empty seat");
        el.insertAdjacentHTML(
          "beforeend",
          btn(
            "seat:" + t.id + ":" + j,
            "",
            "",
            "map-btn seat",
            'style="left:' +
              x +
              "px;top:" +
              y +
              'px;width:41px;height:41px" data-table="' +
              t.id +
              '" data-index="' +
              j +
              '" aria-label="' +
              esc(caption) +
              '"',
          ),
        );
      });
    board.append(el);
  }
  fit();
}
function fit() {
  if (!$("#deck")) return;
  let { width: w, height: h } = $("#deck").getBoundingClientRect();
  scale = Math.min((w - 6) / p.w, (h - 6) / p.h) * zoom;
  panX = clamp(panX, -Math.max(0, (p.w * scale - w) / 2 + 50), Math.max(0, (p.w * scale - w) / 2 + 50));
  panY = clamp(panY, -Math.max(0, (p.h * scale - h) / 2 + 50), Math.max(0, (p.h * scale - h) / 2 + 50));
  $("#plan").style.transform =
    "translate(" + panX + "px," + panY + "px) scale(" + scale + ") translate(-50%,-50%)";
  $("#fit").textContent = Math.round(zoom * 100) + "%";
}
function adjust(z, x, y) {
  let r = $("#deck").getBoundingClientRect(),
    k = clamp(z, 1, 6) / zoom;
  panX = panX * k + (x === undefined ? 0 : x - r.left - r.width / 2) * (1 - k);
  panY = panY * k + (y === undefined ? 0 : y - r.top - r.height / 2) * (1 - k);
  zoom *= k;
  if (zoom === 1) panX = panY = 0;
  fit();
}
function book() {
  const door = view === "door",
    n = I.going.length,
    a = I.arrived.length;
  $("#app").innerHTML =
    '<div id="book">' +
    countsBar(door) +
    (!allowed() ? flag("Read only · Connect to your Mac and enable edits in Cove to make changes.") : "") +
    '<div class="row wrap" style="margin-top:20px">' +
    searchBox() +
    '<div class="choices">' +
    (door ? ["All", "Expected", "Arrived"] : ["All", "Yes", "Pending", "No"])
      .map((k) => chip("status:" + k, k, tab === k))
      .join("") +
    ic("filter", "ListFilter", "Filter by group", filter ? "on" : "") +
    '</div></div><div id="records" class="bookrows"></div></div>';
  stemArt($(".sprig"));
  showRecords();
}
function showRecords() {
  let door = view === "door",
    guests = (door ? I.going : p.guests).filter(
      (g) =>
        matches(g) &&
        (tab === "All" || (door ? (g.arrived ? "Arrived" : "Expected") === tab : g.rsvp === tab)),
    );
  $("#records").innerHTML =
    '<div class="record headrow ' +
    (door ? "doors" : "") +
    '"><span>Guest</span><span>Table & seat</span>' +
    (door
      ? "<span>Meal</span><span>Attendance</span>"
      : "<span>Meal</span><span>RSVP</span><span>Check-in</span>") +
    "</div>" +
    guests
      .map((g) => {
        let s = esc(spot(g)),
          ready = I.seated.has(g.id);
        let action = door && ready ? "pass:" : "guest:";
        const place = ready
          ? btn(
              "pass:" + g.id,
              '<span class="clip">' + s + "</span>" + icon("Map", 14),
              "",
              "seat-link left" + (door ? " desktop" : ""),
              'aria-label="Open seat pass for ' + esc(g.name) + '"',
            )
          : '<span class="clip muted ' + (door ? "desktop" : "") + '">' + s + "</span>";
        return (
          '<div class="record ' +
          (door ? "doors" : "") +
          '">' +
          btn(
            action + g.id,
            avatar(g) +
              '<span class="clip">' +
              esc(g.name) +
              '<small class="clip">' +
              (door
                ? '<span class="desktop">' +
                  esc(g.group) +
                  '</span><span class="narrow">' +
                  (ready ? icon("Map", 12) + " " : "") +
                  s +
                  "</span>"
                : esc(g.group)) +
              "</small></span>",
            "",
            "who left",
          ) +
          place +
          '<span class="clip desktop">' +
          esc(g.meal || "—") +
          "</span>" +
          (door
            ? btn(
                "check:" + g.id,
                g.arrived ? "Arrived" : "Check in",
                g.arrived ? "Check" : "",
                "btn " + (g.arrived ? "confirmed" : "check-btn"),
                allowed() ? "" : "disabled",
              )
            : '<span class="desktop"><span class="rsvp rsvp-' +
              g.rsvp +
              '">' +
              g.rsvp +
              '</span></span><span class="desktop">' +
              (g.arrived ? "Arrived" : "—") +
              "</span>" +
              ic("guest:" + g.id, "SquarePen", "Edit " + g.name)) +
          "</div>"
        );
      })
      .join("") +
    (guests.length ? "" : '<div class="empty">No guests to show.</div>');
}
function resetPanel() {
  const panel = $("#float");
  panel.className = "";
  panel.replaceChildren();
  const aside = $("aside");
  if (aside) aside.inert = false;
}
function unselect() {
  selected = "";
  resetPanel();
  $(".chosen")?.classList.remove("chosen");
}
function inspect(id) {
  unselect();
  const t = getObj(id);
  if (!t) return;
  selected = id;
  $('[data-item="' + id + '"] .map-btn')?.classList.add("chosen");
  const panel = $("#float");
  panel.className = "inspector";
  $("aside").inert = true;
  let nav =
    t.seats && p.tables.length > 1
      ? line(ic("turn:-1", "ChevronLeft", "Previous table") + ic("turn:1", "ChevronRight", "Next table"))
      : "";
  const actions = tools(
    (t.seats ? ic("see3", "Box", "View this table in 3D") : "") +
      ic("rotate", "RotateCw", "Rotate 45°") +
      ic("clone", "Copy", "Duplicate") +
      ic("remove", "Trash2", "Remove"),
  );
  let people = "";
  if (t.seats)
    people = t.seats
      .map((id, j) => {
        const g = I.by.get(id);
        return btn(
          "seat:" + t.id + ":" + j,
          "<small>" +
            pad(j + 1) +
            "</small>" +
            (g
              ? avatar(g) +
                '<span class="clip grow">' +
                esc(g.name) +
                (g.meal ? '<small class="clip">' + esc(g.meal) + "</small>" : "") +
                "</span>" +
                icon(g.lock ? "Pin" : "ChevronRight", 14)
              : icon("Plus", 15) + '<span class="grow muted">Assign seat</span>'),
          "",
          "person" + (g ? "" : " empty-chair"),
          'data-chair="' + j + '"',
        );
      })
      .join("");
  panel.innerHTML =
    '<div class="panel">' +
    '<header class="row">' +
    ic("unselect", "ArrowLeft", "Back to guests") +
    '<h2 class="grow clip">' +
    esc(t.name) +
    "</h2>" +
    nav +
    "</header>" +
    '<div class="table-detail">' +
    (t.seats
      ? '<div class="seat-portrait"></div><div class="row table-count"><span>' +
        t.seats.filter(Boolean).length +
        " of " +
        t.seats.length +
        " seated</span><span>" +
        (t.kind === "round" ? "Round" : "Banquet") +
        "</span></div>"
      : '<div class="hint">Drag on the plan or use the arrow keys to move this decoration.</div>') +
    '<div class="chair-list">' +
    people +
    '</div></div><footer class="row">' +
    (t.seats ? btn("edittable", "Edit", "SquarePen") : "") +
    actions +
    "</footer></div>";
  if (t.seats) portrait(t);
  if (!small() && zoom > 1) {
    panX = (p.w / 2 - t.x) * scale;
    panY = (p.h / 2 - t.y) * scale;
    fit();
  }
}
function reset() {
  planMode = 0;
  selected = pick = search = filter = "";
  drawer = spin = false;
  zoom = 1;
  panX = panY = 0;
  tab = view === "floor" ? "all" : "All";
}
let touches = new Map(),
  pinch,
  swallow = false;
document.addEventListener("pointerdown", (e) => {
  if ($("#popup").firstChild || e.button > 0 || !$("#deck")) return;
  let b = e.target.closest("[data-table]"),
    r = e.target.closest("[data-person]");
  if ((!r && !e.target.closest("#deck")) || saving) return;
  traceSeat(null);
  if (!allowed() && (r || b)) return;
  if (e.target.closest("#deck")) touches.set(e.pointerId, [e.clientX, e.clientY]);
  if (touches.size === 2) {
    cancelDrag();
    pinch = Array.from(touches.values());
    return;
  }
  if (pinch) return;
  let t = b && getObj(b.dataset.table),
    j = b?.dataset.index,
    id = r?.dataset.person || t?.seats?.[j];
  if ((!id && j !== undefined) || (pick && b)) return;
  gesture = {
    origin: e.target.closest("button") || $("#deck"),
    t,
    id,
    x: e.clientX,
    y: e.clientY,
    tx: t?.x,
    ty: t?.y,
    panX,
    panY,
    pointer: e.pointerId,
  };
});
function cancelDrag() {
  if (drag?.moved) {
    drag.t.x = drag.tx;
    drag.t.y = drag.ty;
    drawPlan();
  }
  $("#drag")?.remove();
  $(".drop")?.classList.remove("drop");
  drag = gesture = null;
}
function targetAt(e) {
  return document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-table]");
}
document.addEventListener("pointermove", (e) => {
  if (touches.has(e.pointerId)) touches.set(e.pointerId, [e.clientX, e.clientY]);
  if (pinch && touches.size === 2) {
    const dist = (arr) => Math.hypot(arr[0][0] - arr[1][0], arr[0][1] - arr[1][1]);
    let next = [...touches.values()];
    adjust(
      (zoom * dist(next)) / Math.max(1, dist(pinch)),
      (next[0][0] + next[1][0]) / 2,
      (next[0][1] + next[1][1]) / 2,
    );
    pinch = next;
    return;
  }
  if (!$("#tip")) return;
  if (!drag && !gesture && e.pointerType === "mouse") traceSeat(e.target);
  if (!gesture || gesture.pointer !== e.pointerId) return;
  let dx = e.clientX - gesture.x,
    dy = e.clientY - gesture.y;
  if (!drag) {
    if (Math.hypot(dx, dy) < 6) return;
    drag = gesture;
    drag.origin.setPointerCapture(e.pointerId);
    unselect();
    if (drag.id) {
      let d = document.createElement("div");
      d.id = "drag";
      d.className = "line";
      let g = I.by.get(drag.id);
      d.innerHTML = avatar(g) + esc(g.name);
      document.body.append(d);
    }
  }
  if (drag.id) {
    let d = $("#drag");
    d.style.left = e.clientX + 8 + "px";
    d.style.top = e.clientY - 26 + "px";
    $(".drop")?.classList.remove("drop");
    const target = targetAt(e);
    target?.classList.add("drop");
    hintDrop(d, drag.id, target);
  } else if (drag.t) {
    let t = drag.t;
    drag.moved = true;
    t.x = 5 * Math.round((drag.tx + dx / scale) / 5);
    t.y = 5 * Math.round((drag.ty + dy / scale) / 5);
    bounds(p, t);
    let plan = $("#plan"),
      c = plan.querySelector("canvas").getContext("2d");
    if (!drag.back) {
      let still = { ...p, tables: p.tables.filter((v) => v !== t), props: p.props.filter((v) => v !== t) };
      drag.back = mapCanvas(still, c.canvas.width / p.w, planMode);
    }
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(drag.back, 0, 0);
    c.setTransform(c.canvas.width / p.w, 0, 0, c.canvas.height / p.h, 0, 0);
    objectArt(c, t, p);
    if (t.seats) marks(c, { tables: [t] }, I, planMode);
    c.restore();
    let item = $('[data-item="' + t.id + '"]');
    item.style.left = t.x + "px";
    item.style.top = t.y + "px";
  } else {
    panX = drag.panX + dx;
    panY = drag.panY + dy;
    fit();
  }
});
document.addEventListener("pointerup", (e) => {
  touches.delete(e.pointerId);
  if (!touches.size) pinch = null;
  if (!gesture || gesture.pointer !== e.pointerId) return;
  gesture = null;
  if (!drag) return;
  let d = drag,
    b = targetAt(e),
    x = d.t?.x,
    y = d.t?.y;
  cancelDrag();
  swallow = true;
  setTimeout(() => (swallow = false), 20);
  if (d.id && b) assign(d.id, b.dataset.table, b.dataset.index);
  else if (d.id && d.t && document.elementFromPoint(e.clientX, e.clientY)?.closest("aside")) assign(d.id);
  else if (d.moved)
    edit((q) =>
      Object.assign(
        [...q.tables, ...q.props].find((t) => t.id === d.t.id),
        { x, y },
      ),
    );
});
document.addEventListener("pointercancel", (e) => {
  touches.delete(e.pointerId);
  if (!touches.size) pinch = null;
  cancelDrag();
});
document.addEventListener(
  "wheel",
  (e) => {
    if (!e.target.closest("#deck")) return;
    e.preventDefault();
    adjust(zoom * Math.exp(-0.002 * e.deltaY), e.clientX, e.clientY);
  },
  { passive: false },
);
addEventListener("resize", () => {
  fit();
  if (selected && !spin) inspect(selected);
});
async function assign(id, tid, j, confirmed = false) {
  const seatHolder = I.by.get(getObj(tid)?.seats?.[j]);
  if (seatHolder?.id === id) return;
  if (tid && !confirmed && !seatHolder?.lock && !I.by.get(id)?.lock) {
    const q = copy(p),
      target = q.tables.find((t) => t.id === tid);
    if (target) {
      const pos = j === undefined ? target.seats.indexOf("") : +j;
      if (pos >= 0 && pos < target.seats.length) {
        move(q, id, target, pos);
        const conflicts = newConflicts(p, q);
        if (conflicts.length) {
          let messages = conflicts.map(
            (l) =>
              I.by.get(l.a).name +
              " and " +
              I.by.get(l.b).name +
              (l.type === "apart" ? " need separate tables." : " should sit together."),
          );
          if (seatHolder && !I.seated.has(id))
            messages.push(seatHolder.name + " will return to the unseated list.");
          return ask("This move breaks a rule", messages.join(" "), "Move anyway", () =>
            assign(id, tid, j, true),
          );
        }
      }
    }
  }
  if (seatHolder && !seatHolder.lock && !I.seated.has(id) && !confirmed) {
    return ask(
      "Give this seat to " + I.by.get(id).name + "?",
      seatHolder.name + " will return to the unseated list.",
      "Reassign seat",
      () => assign(id, tid, j, true),
    );
  }
  if (tid && !p.tables.some((t) => t.id === tid)) return say("Choose a table or chair.");
  const saved = await edit(
    (q) => {
      let t = q.tables.find((a) => a.id === tid);
      move(q, id, t, j === undefined ? t?.seats.indexOf("") : +j);
    },
    { note: tid ? "Seat updated" : "Returned to the guest list" },
  );
  if (saved && tid) celebrate([id]);
  return saved;
}
function celebrate(ids) {
  ids.forEach((id, k) => {
    const a = I.seated.get(id);
    if (!a) return;
    const mark = $('#plan [data-do="seat:' + a.t.id + ":" + a.j + '"]');
    if (mark) {
      mark.style.animationDelay = Math.min(k * 26, 390) + "ms";
      mark.classList.add("stamp-in");
    }
  });
}
function place(id) {
  if (I.by.get(id).lock) return say("Unpin this guest to move them.");
  if (!p.tables.length) return say("Add a table first.");
  close();
  pick = id;
  selected = "";
  drawer = false;
  view = "floor";
  tab = "all";
  draw();
}
function seat(t, j) {
  if (pick) return assign(pick, t.id, j);
  let g = I.by.get(t.seats[j]);
  if (g) return guestForm(g.id);
  modal(
    t.name + " · Seat " + (j + 1),
    searchBox(true) + '<div id="choose"></div>',
    btn("newhere", "New guest", "UserRoundPlus"),
    (k, v) => {
      if (k === "newhere") return guestForm("", [t.id, j]);
      if (k === "take") return assign(v, t.id, j);
    },
  );
  const update = () => {
    $("#choose").innerHTML =
      [...I.left, ...I.going.filter((g) => I.seated.has(g.id) && !g.lock)]
        .filter((g) => g.name.toLowerCase().includes($("#chairSearch").innerText.toLowerCase().trim()))
        .map((g) => btn("take:" + g.id, who(g) + "<small>" + esc(spot(g)) + "</small>", "", "person"))
        .join("") || '<div class="empty">No matches</div>';
  };
  $("#chairSearch").oninput = update;
  update();
  $("#chairSearch").focus();
}
