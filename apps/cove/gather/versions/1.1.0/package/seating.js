"use strict";
const chairNode = (tid, j) => $('#plan [data-do="seat:' + tid + ":" + j + '"]');
let lastTrace = null;
function traceSeat(el) {
  const node = el?.closest(".seat,[data-person],[data-chair],[data-index-table]") || null,
    tip = $("#tip");
  if (!tip || node === lastTrace) return;
  lastTrace = node;
  $$(".linked").forEach((e) => e.classList.remove("linked"));
  $("#plan .traced")?.classList.remove("traced");
  tip.replaceChildren();
  if (!node || drag || gesture || $("#popup").firstChild) return;
  if (node.dataset.indexTable) {
    $('#plan [data-item="' + node.dataset.indexTable + '"]')?.classList.add("traced");
    return;
  }
  const row = node.dataset.person,
    a = row ? I.seated.get(row) : null;
  const t = a?.t || getObj(node.dataset.table || selected);
  const j = a?.j ?? Number(node.dataset.index ?? node.dataset.chair);
  if (!t?.seats || !Number.isInteger(j)) return;
  const g = I.by.get(t.seats[j]);
  const chair = chairNode(t.id, j);
  if (!chair) return;
  const nodes = [chair];
  if (t.id === selected) nodes.push(...$$('[data-chair="' + j + '"]'));
  if (g) nodes.push($('[data-person="' + g.id + '"]'));
  for (const n of nodes) n?.classList.add("linked");
  const rect = chair.getBoundingClientRect(),
    deck = $("#deck").getBoundingClientRect();
  if (
    rect.bottom < deck.top ||
    rect.top > deck.bottom ||
    rect.right < deck.left ||
    rect.left > deck.right ||
    small()
  )
    return;
  tip.innerHTML =
    (g ? avatar(g) : icon("CirclePlus")) +
    '<div class="clip"><b class="clip">' +
    esc(g?.name || "Open seat") +
    '</b><small class="clip">' +
    esc(t.name) +
    " · Seat " +
    (j + 1) +
    (g?.lock ? " · Pinned" : "") +
    "</small>" +
    (g && planMode >= 2 ? '<small class="clip">' + esc(layerCaption(g)) + "</small>" : "") +
    "</div>";
  tip.style.left =
    clamp(rect.left + (rect.width - tip.offsetWidth) / 2, deck.left, deck.right - tip.offsetWidth) + "px";
  tip.style.top =
    (rect.top - tip.offsetHeight - 10 < deck.top ? rect.bottom + 10 : rect.top - tip.offsetHeight - 10) +
    "px";
}
document.addEventListener("focusin", (e) => {
  if (e.target.matches(":focus-visible")) traceSeat(e.target);
});
document.addEventListener("focusout", () => traceSeat(null));
document.addEventListener("pointerout", (e) => {
  if (!e.relatedTarget) traceSeat(null);
});
document.addEventListener("scroll", () => traceSeat(null), true);

function hintDrop(el, id, node) {
  const key = node?.dataset.do || "";
  if (el.dataset.drop === key) return;
  el.dataset.drop = key;
  const guest = I.by.get(id);
  const t = node && getObj(node.dataset.table),
    target = t?.seats ? I.by.get(t.seats[node.dataset.index]) : null;
  const j = t?.seats ? (node.dataset.index === undefined ? t.seats.indexOf("") : +node.dataset.index) : -1;
  const blocked = guest.lock || target?.lock || (node && j < 0);
  const action =
    guest.lock || target?.lock
      ? "Pinned seat"
      : !node
        ? "Drop on a chair"
        : !t?.seats
          ? "Choose a table"
          : j < 0
            ? "Table full"
            : target
              ? (I.seated.has(id) ? "Swap with " : "Replace ") + target.name
              : t.name + " · Seat " + (j + 1);
  el.classList.toggle("blocked", !!blocked);
  el.innerHTML =
    avatar(guest) +
    '<div class="clip"><b class="clip">' +
    esc(guest.name) +
    '</b><small class="clip">' +
    esc(action) +
    "</small></div>";
}
function portrait(t) {
  const wrap = $(".seat-portrait");
  const [a, b] = limits(t),
    factor = Math.min(244 / (a * 2 + 30), 198 / (b * 2 + 30));
  const cv = document.createElement("canvas");
  cv.width = 520;
  cv.height = 412;
  const c = cv.getContext("2d");
  c.translate(260, 206);
  c.scale(2 * factor, 2 * factor);
  const o = { ...t, x: 0, y: 0 };
  objectArt(c, o, p);
  marks(c, { tables: [o] }, I, planMode);
  wrap.append(cv);
  const angle = (t.angle * Math.PI) / 180;
  chairs(t).forEach(([x, y], j) => {
    const g = I.by.get(t.seats[j]);
    const px = (x * Math.cos(angle) - y * Math.sin(angle)) * factor,
      py = (x * Math.sin(angle) + y * Math.cos(angle)) * factor;
    wrap.insertAdjacentHTML(
      "beforeend",
      btn(
        "seat:" + t.id + ":" + j,
        "",
        "",
        "portrait-chair",
        'data-chair="' +
          j +
          '" style="left:' +
          (50 + px / 2.6) +
          "%;top:" +
          (50 + py / 2.06) +
          '%" aria-label="Seat ' +
          (j + 1) +
          " · " +
          esc(g?.name || "Empty") +
          '"',
      ),
    );
  });
}
let proposal;
function placementBar() {
  const g = I.by.get(pick);
  proposal = suggestion(p, pick);
  const target = proposal?.t;
  const names = proposal?.ids.map((id) => I.by.get(id).name).join(" + ") || g.name;
  const reason = proposal?.anchored
    ? "With their party"
    : proposal?.near
      ? "Near entrance"
      : proposal?.friends
        ? "Same group"
        : proposal?.ids.length > 1
          ? "Keep together"
          : "Open seat";
  return (
    '<div class="placing line">' +
    avatar(g) +
    '<div class="clip grow"><b class="clip" title="' +
    esc(names) +
    '">' +
    esc(names) +
    '</b><small class="clip">' +
    (target
      ? esc(reason + " · " + target.name + " · " + proposal.positions.map((j) => pad(j + 1)).join(", "))
      : "Choose a chair for " + esc(g.name)) +
    "</small></div>" +
    (target
      ? btn(
          "suggest",
          proposal.ids.length === 1 ? "Seat here" : "Seat " + proposal.ids.length,
          "Check",
          "btn solid",
        )
      : "") +
    ic("stop", "X", "Cancel placing") +
    "</div>"
  );
}
function markSuggestion() {
  if (!pick || !proposal) return;
  for (const j of proposal.positions) chairNode(proposal.t.id, j)?.classList.add("recommended");
  const id = proposal.t.id;
  $('.quick-seat[data-do="item:' + id + '"]')?.classList.add("recommended");
}
async function acceptSuggestion() {
  if (!pick) return;
  const result = suggestion(p, pick);
  if (!result) return say("Choose an open seat on the plan.");
  const { t, ids, positions } = result;
  const saved = await edit(
    (q) => {
      const target = q.tables.find((a) => a.id === t.id);
      ids.forEach((id, i) => move(q, id, target, positions[i]));
    },
    { note: (ids.length === 1 ? "1 guest" : ids.length + " guests") + " seated · " + t.name },
  );
  if (saved) celebrate(ids);
}

// Keep the guest-facing stationery separate from the organizer's annotated plan.
function passArtwork(event, id) {
  const data = indexPlan(event),
    seat = data.seated.get(id),
    g = data.by.get(id);
  if (!seat || !g) return null;
  const { t, j } = seat,
    canvas = document.createElement("canvas");
  const w = 1140,
    h = 1480,
    mid = w / 2;
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d"),
    wine = "#67233c",
    gold = "#b2945e",
    ink = "#4c4537";
  c.fillStyle = "#fffcf4";
  c.fillRect(0, 0, w, h);
  for (let n of [24, 37]) rect(c, mid, h / 2, w - n * 2, h - n * 2, 10, null, gold, n === 24 ? 3 : 1);
  for (let flip of [-1, 1]) {
    c.save();
    c.translate(flip === 1 ? 0 : w, 0);
    c.scale(flip, 1);
    art(c, 0, 47, 23, 382, 374, 0.26);
    art(c, 1, 42, 126, 199, 198, 0.75);
    art(c, 1, 167, 28, 150, 135, 1);
    c.restore();
  }
  letter(c, event.name, mid, 105, "italic 69px Display, Georgia", wine, 640);
  if (event.day) letter(c, dateText(event.day).toUpperCase(), mid, 179, "500 28px GatherText", ink, 580);
  flourishes(c, mid, 232, 134, gold);
  letter(c, g.name, mid, 327, "97px Display, Georgia", ink, 915);
  const [x, y] = chairs(t)[j],
    a = (t.angle * Math.PI) / 180;
  const board = guestMap(event, t, x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a));
  const k = Math.min(994 / board.width, 628 / board.height);
  const width = k * board.width,
    height = k * board.height;
  c.drawImage(board, mid - width / 2, 727 - height / 2, width, height);
  rect(c, mid, 727, width, height, 0, null, gold, 2);
  board.width = board.height = 1;
  letter(c, "YOUR TABLE", mid - 186, 1142, "500 30px GatherText", ink);
  letter(c, "SEAT", mid + 270, 1142, "500 30px GatherText", ink);
  rect(c, mid + 115, 1203, 2, 145, 0, gold);
  letter(c, t.name, mid - 186, 1246, "italic 99px Display,Georgia", wine, 530);
  letter(c, pad(j + 1), mid + 270, 1246, "100px Display,Georgia", wine, 174);
  art(c, 3, mid, 1367, 266, 145);
  return canvas;
}
function guestMap(event, t, dx, dy) {
  const cv = document.createElement("canvas"),
    k = Math.min(2, 2600 / event.w, 2200 / event.h);
  cv.width = event.w * k;
  cv.height = event.h * k;
  const c = cv.getContext("2d");
  c.scale(k, k);
  renderPaper(c, event);
  for (const obj of event.props) objectArt(c, obj, event);
  for (const item of event.tables) {
    if (item === t) continue;
    let [w, h] = sizes(item);
    c.save();
    c.translate(item.x, item.y);
    c.rotate((item.angle * Math.PI) / 180);
    if (item.kind === "round") circle(c, 0, 0, w / 2, "#e6decd", "#b4a58c", 2);
    else rect(c, 0, 0, w, h, 9, "#e6decd", "#b4a58c", 2);
    c.rotate((-item.angle * Math.PI) / 180);
    letter(c, item.name, 0, 0, "500 22px GatherText", "#756555", Math.min(120, w - 22));
    c.restore();
  }
  const [w, h] = sizes(t);
  c.save();
  c.translate(t.x, t.y);
  c.rotate((t.angle * Math.PI) / 180);
  if (t.kind === "round") circle(c, 0, 0, w / 2, "#712b44", "#fffaeb", 4);
  else rect(c, 0, 0, w, h, 12, "#712b44", "#fffaeb", 4);
  c.rotate((-t.angle * Math.PI) / 180);
  letter(c, t.name, 0, 0, "500 24px GatherText", "#fff9ee", w - 18);
  circle(c, dx, dy, 20, "#762543", "#fffef6", 4);
  circle(c, dx, dy, 7, "#fff8e5");
  c.restore();
  return cv;
}
function guestPass(id) {
  const g = I.by.get(id),
    artwork = passArtwork(p, id);
  if (!artwork) return say("Assign a seat before opening this pass.");
  say("");
  modal(
    "Seat pass",
    '<div id="pass"></div>',
    btn("close", "Done") +
      (!host || can("media.export") ? btn("passpng", "Save image", "Download", "btn solid push") : ""),
    (key) => {
      if (key === "passpng") return saveMedia("Gather-seat.png", artwork.toDataURL());
    },
    460,
  );
  artwork.setAttribute("aria-label", g.name + " · " + spot(g));
  artwork.setAttribute("role", "img");
  $("#pass").append(artwork);
}
function checkInNote(id) {
  const g = I.by.get(id);
  if (!I.seated.has(id)) return say(g.name + " checked in · Seat needed");
  say("");
  $("#message").innerHTML =
    '<div class="line receipt">' +
    icon("CircleCheck") +
    '<span class="clip">' +
    esc(g.name) +
    " · " +
    esc(spot(g)) +
    "</span>" +
    btn("pass:" + id, "Seat pass", "Map", "pill") +
    "</div>";
}
function stemArt(target) {
  const cv = document.createElement("canvas");
  cv.width = 368;
  cv.height = 208;
  const c = cv.getContext("2d");
  art(c, 3, 184, 104, 342, 184);
  cv.setAttribute("aria-hidden", "true");
  target.append(cv);
}
function countsBar(door) {
  const a = door ? I.arrived.length : p.guests.filter((g) => g.rsvp === "Yes").length;
  const n = door ? I.going.length : p.guests.length;
  const label = door ? "arrived" : "confirmed";
  return (
    '<div class="summary-band"><div class="sprig"></div><div class="grow"><div class="eventline clip">' +
    esc(p.name) +
    (p.day ? " &nbsp; · &nbsp; " + dateText(p.day) : "") +
    "</div>" +
    "<h1>" +
    (door ? "Check-in" : "Guest book") +
    ' <span class="count">' +
    (door ? a + " of " + n + " arrived" : n + " invited") +
    "</span></h1></div>" +
    (door
      ? ic("refresh", "RefreshCw", "Refresh guest list")
      : line(btn("import", "Import", "Upload") + btn("guest", "Add guest", "Plus", "btn solid"))) +
    "</div>" +
    '<div class="tally" aria-label="' +
    a +
    " of " +
    n +
    " " +
    label +
    '"><i style="width:' +
    (a * 100) / (n || 1) +
    '%"></i></div>'
  );
}

// The display mode is local to this view. Exports use the regular guest plan.
const planModes = [
  ["Guests", "Users", "Initials and colors by guest group"],
  ["Numbers", "Armchair", "Seat numbers in the order used on place cards"],
  ["Meals", "Utensils", "Highlight guests with a meal or dietary note"],
  ["Arrivals", "ClipboardCheck", "See who has checked in at each table"],
];
let planMode = 0;
function selectMode() {
  modal(
    "Show on the plan",
    planModes
      .map(([name, symbol, text], i) => choice("layer:" + i, symbol, name, text, planMode === i))
      .join("") + explain("This display setting stays on this screen. Exports keep the original plan."),
    "",
    (k, v) => {
      if (k !== "layer") return;
      planMode = +v;
      close();
      draw();
    },
  );
}
function layerCaption(g) {
  if (planMode === 2) return g.meal || "No meal note";
  if (planMode === 3) return g.arrived ? "Arrived" : "Expected";
  return g.group || "Individual";
}
function seatBadge(g, j, lookup, mode) {
  const [base, ink] = pigment(lookup, g);
  const initialsText = initials(g.name);
  if (mode === 1) return [base, ink, pad(j + 1)];
  if (mode === 2)
    return g.meal ? ["#ffdf98", "#683c14", initialsText] : ["#fbf7ef", "#93846d", initialsText];
  if (mode === 3)
    return g.arrived ? ["#216454", "#fffff2", initialsText] : ["#f6e6d6", "#8e6450", initialsText];
  return [base, ink, initialsText];
}
function modeHint() {
  if (planMode === 2)
    return (
      '<span class="meal-dot"></span>' +
      I.going.filter((g) => g.meal).length +
      " meal notes · Select a guest for details"
    );
  if (planMode === 3)
    return (
      '<span class="arrived-dot"></span>' +
      I.arrived.length +
      " of " +
      I.going.length +
      " guests checked in"
    );
  if (planMode === 1) return "Seat numbers match the printed cards.";
  return small() ? "Pick a guest, then tap their seat." : "Drag to a chair or click for a suggestion.";
}

// Botanical stationery and a table index share the live plan.
function eventRibbon() {
  const cv = document.createElement("canvas");
  cv.width = 880;
  cv.height = 286;
  const c = cv.getContext("2d");
  for (let i of [0, 1]) {
    c.save();
    c.translate(i ? 880 : 0, i ? 286 : 0);
    if (i) c.rotate(Math.PI);
    art(c, 0, 0, 23, 325, 319, 0.55);
    art(c, 1, 71, 10, 162, 160, 1.3);
    art(c, 0, -43, 161, 195, 178, -1.4);
    art(c, 3, 201, 0, 200, 115, Math.PI);
    c.restore();
  }
  flourishes(c, 440, 231, 105, "#a48443");
  cv.setAttribute("aria-hidden", "true");
  $(".event-ribbon")?.prepend(cv);
}
function tableIndex() {
  const items = p.tables.filter(
    (t) =>
      (t.name.toLowerCase().includes(search.trim().toLowerCase()) &&
        (!filter || t.seats.some((id) => I.by.get(id)?.group === filter))) ||
      t.seats.some((id) => id && matches(I.by.get(id))),
  );
  $("#list").innerHTML =
    items
      .map((t) => {
        const count = t.seats.filter(Boolean).length;
        const dots = t.seats
          .map(
            (id) => '<i style="background:' + (id ? pigment(I, I.by.get(id))[1] : "transparent") + '"></i>',
          )
          .join("");
        return btn(
          "item:" + t.id,
          '<b class="mini-shape ' +
            t.kind +
            '">' +
            pad(p.tables.indexOf(t) + 1) +
            '</b><div class="grow clip"><b class="clip">' +
            esc(t.name) +
            '</b><div class="seat-dots">' +
            dots +
            "</div></div><small>" +
            count +
            " / " +
            t.seats.length +
            "</small>" +
            icon("ChevronRight", 15),
          "",
          "index-table left",
          'data-index-table="' + t.id + '"',
        );
      })
      .join("") || '<div class="empty">No tables to show.</div>';
}
