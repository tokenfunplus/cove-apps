let work = [],
  layout,
  tab = "design",
  proposal,
  delivery,
  quote,
  chosenTable = null,
  sourceTable = null;
function seed() {
  let p = design();
  return { projects: [p], id: p.id };
}
const active = () => state.projects.find((q) => q.id === state.id) || state.projects[0],
  dims = (p) => p.w + " × " + p.h + " × " + p.d + " mm",
  money = (n) => "$" + n.toFixed(2),
  selectedPart = () => work.find((r) => r.id === focusId);
function summary() {
  let p = active();
  return (
    dims(p) +
    " · " +
    materials[p.finish][0] +
    " " +
    p.t +
    " mm\n" +
    p.cols +
    " dividers · " +
    p.rows +
    " shelf levels · " +
    work.length +
    " parts" +
    (p.doors && p.reeded ? " · Reeded fronts" : "") +
    "\n" +
    p.stockW +
    " × " +
    p.stockH +
    " mm stock · " +
    p.kerf +
    " mm kerf · " +
    (p.grain ? "grain locked" : "can rotate") +
    "\n" +
    (layout.miss.length
      ? "Unplaced: " + layout.miss.map((r) => r.name).join(", ")
      : layout.count + " new sheets · " + layout.util + "% area used · " + money(layout.price)) +
    (selectedPart()
      ? "\nSelected: " + selectedPart().name + " " + selectedPart().L + " × " + selectedPart().W
      : "")
  );
}
compact.addEventListener("change", () => {
  if (!view || !state) return;
  if (tab === "finish" && !phoneView()) tab = "design";
  render();
});
const roomArt = [
  "",
  "data:image/webp;base64,__ASSET:sunroom.webp__",
  "data:image/webp;base64,__ASSET:loft.webp__",
];
async function saveView() {
  const backdrop = room ? await imageOf(roomArt[room]) : null;
  const { canvas, renderer } = view,
    ratio = renderer.getPixelRatio();
  let image;
  try {
    renderer.setPixelRatio(1800 / Math.max(canvas.clientWidth, canvas.clientHeight));
    view.paint();
    image = drawCanvas(canvas.width, canvas.height, (ctx, w, h) => {
      if (backdrop) {
        const scale = Math.max(w / backdrop.width, h / backdrop.height),
          bw = backdrop.width * scale,
          bh = backdrop.height * scale;
        ctx.drawImage(backdrop, (w - bw) * 0.5, (h - bh) * roomCrop(), bw, bh);
      }
      ctx.drawImage(canvas, 0, 0);
    });
  } finally {
    renderer.setPixelRatio(ratio);
    view.paint();
  }
  return media("Offcut.png", image.toDataURL());
}
function selection() {
  const stage = $(".stage");
  if (stage.dataset.room !== String(room)) {
    stage.dataset.room = String(room);
    stage.style.backgroundImage = room ? "url(" + roomArt[room] + ")" : "";
  }
  let p = selectedPart(),
    idx = layout.stock.findIndex((b) => b.placed.some((r) => r.id === p?.id));
  $("#picked").innerHTML = p
    ? '<div class="partStrip">' +
      btn(
        "select:",
        p.id +
          " · " +
          p.name +
          " &nbsp; " +
          p.L +
          " × " +
          p.W +
          " mm · " +
          (idx < 0 ? "Unplaced" : "Sheet " + (idx + 1)),
        "X",
        "primary",
      ) +
      tool("inspect", "Maximize2", "Inspect this part") +
      "</div>"
    : '<div class="roomStrip" role="group" aria-label="Preview setting">' +
      ["Plan", "Sunroom", "Loft"]
        .map((name, i) => btn("room:" + i, name, ["Grid2X2", "Sun", "Lamp"][i], room === i ? "on" : ""))
        .join("") +
      "</div>";
  for (const b of all(".roomStrip .btn")) b.setAttribute("aria-pressed", String(b.classList.contains("on")));
}
function select(id) {
  focusId = id === focusId ? "" : id;
  selection();
  arrange();
  inspector();
  if (phoneView() && focusId && tab === "parts") {
    const b = $(".part.on"),
      feed = $(".feed");
    if (
      b &&
      (b.offsetTop < feed.scrollTop || b.offsetTop + b.offsetHeight > feed.scrollTop + feed.clientHeight)
    )
      feed.scrollTop = b.offsetTop - feed.clientHeight / 2 + b.offsetHeight / 2;
  }
}
function render() {
  recalc();
  let p = active();
  $("#top").innerHTML =
    '<div class="word">Offcut<span>╱</span></div>' +
    btn("projects", '<span class="cut">' + esc(p.name) + "</span>", "ChevronDown", "project") +
    '<span class="grow"></span>' +
    btn("retry", "", "", "ghost").replace("data-act", 'id="save" data-act') +
    undoTools() +
    btn("cove", phoneView() ? "" : "Cove", "Sparkles", "ghost", "Cove") +
    btn("export", phoneView() ? "" : "Export", "Download", "primary", "Export workshop files");
  if (!p.doors) doorAngle = 0;
  if (!view) {
    $("#app").innerHTML =
      '<div class="drawing"><section class="stage"><div class="viewport"><svg id="drafting" aria-hidden="true"></svg></div><div id="annotation"></div><div id="picked"></div></section><div id="timeline"></div></div><aside></aside>';
    if (host)
      host.ui.onContextChange?.((c) => {
        if (c.browserTable) {
          delivery = c.browserTable;
          notify("Price list received · Open Cove");
        }
      });
  }
  $("#annotation").innerHTML =
    '<div><h4><span class="assembly">Assembly &nbsp; / &nbsp; </span>' +
    String(work.length).padStart(2, "0") +
    " parts</h4><h1>" +
    dims(p) +
    '</h1></div><div class="row">' +
    tool("measure", "MoveUpRight", "Dimension guides", showDimensions ? "on" : "") +
    tool("light", ["Sun", "Sunset", "Lamp"][lightMode], "Switch lighting") +
    tool("front", "Square", "Front elevation") +
    tool("iso", "Box", "Axonometric view") +
    tool("look", ["PanelsTopLeft", "Columns2", "Grid2X2"][look], "Solid, translucent or wireframe") +
    "</div>";
  $("#timeline").innerHTML =
    btn("explode", explode ? "Assemble" : "Explode", "Move") +
    '<div class="grow">' +
    slider("explode", "Exploded view", explode, 0, 100, "%") +
    "</div>" +
    (p.doors ? btn("door", doorAngle ? "Close" : "Open", "DoorOpen") : "");
  selection();
  build();
  inspector();
  badge();
}
function totals() {
  return layout.miss.length
    ? btn("tab:sheets", layout.miss.length + " unplaced · Check stock", "AlertTriangle", "warning")
    : '<div class="summary"><div><small>Buy sheets</small><strong>' +
        layout.count +
        "</strong></div><div><small>Area used</small><strong>" +
        layout.util +
        "%</strong></div><div><small>Sheet cost</small><strong>" +
        money(layout.price) +
        "</strong></div></div>";
}
function inspector() {
  const feed = $(".feed"),
    offset = phoneView() && $("aside").dataset.tab === tab ? feed?.scrollTop || 0 : 0;
  $("aside").dataset.tab = tab;
  let p = active(),
    content = "";
  if (tab === "design")
    content =
      '<div class="row between"><h3>Dimensions</h3>' +
      btn("exact", "Edit mm", "SquarePen", "micro") +
      "</div>" +
      slider("w", "Width", p.w, 320, 2600, " mm") +
      slider("h", "Height", p.h, 260, 2400, " mm") +
      slider("d", "Depth", p.d, 180, 900, " mm") +
      '<div class="pair">' +
      slider("cols", "Dividers", p.cols, 0, 4) +
      slider("rows", "Shelf levels", p.rows, 0, 7) +
      "</div>";
  if (tab === "finish" || (!phoneView() && tab === "design"))
    content +=
      '<div class="pair">' +
      btn("toggle:doors", "Doors", p.doors ? "Check" : "Plus", p.doors ? "on" : "") +
      btn("toggle:back", "Back", p.back ? "Check" : "Plus", p.back ? "on" : "") +
      "</div>" +
      (p.doors
        ? btn("reed", p.reeded ? "Reeded fronts" : "Flat fronts", "Columns2", p.reeded ? "on" : "")
        : "") +
      '<div class="row between"><h3>Material</h3><small>' +
      materials[p.finish][0] +
      " · " +
      p.t +
      ' mm</small></div><div class="row materials">' +
      materials
        .map(([n, c, d], i) =>
          btn(
            "finish:" + i,
            '<i style="--c:' + c + ";--d:" + d + '"></i>' + n,
            "",
            i === p.finish ? "on" : "",
          ),
        )
        .join("") +
      "</div>";
  if (tab === "parts")
    content =
      "<h3>Cut list · " +
      work.length +
      "</h3><small>Along grain × across grain · " +
      p.t +
      " mm thick</small>" +
      work
        .map((q) =>
          btn(
            "select:" + q.id,
            "<small>" +
              q.id +
              '</small><span class="grow">' +
              q.name +
              "</span><b>" +
              q.L +
              " × " +
              q.W +
              "</b>",
            "",
            "part " + (q.id === focusId ? "on" : ""),
          ),
        )
        .join("");
  if (tab === "sheets")
    content =
      '<div class="row between"><h3>Sheet layout</h3>' +
      btn("stock", "Stock", "Settings2") +
      "</div><small>" +
      p.stockW +
      " × " +
      p.stockH +
      " · " +
      p.kerf +
      " mm kerf · " +
      (p.grain ? "Grain locked" : "Rotation allowed") +
      "</small>" +
      btn("remnant", "Use a remnant", "Plus") +
      p.remnants.map((q, i) => btn("drop:" + i, q.w + " × " + q.h, "X")).join("") +
      layout.miss
        .map((r) => '<p class="warning">' + r.name + " · " + r.L + " × " + r.W + " does not fit.</p>")
        .join("") +
      layout.stock
        .map((b, i) =>
          btn(
            "board:" + i,
            '<div class="row between"><b>' +
              (i + 1) +
              " · " +
              (b.reuse ? "Remnant" : "Sheet") +
              "</b><small>" +
              b.w +
              " × " +
              b.h +
              "</small></div>" +
              boardSVG(b),
            "",
            "board",
          ),
        )
        .join("") +
      (layout.left.length
        ? "<small>Largest remainder · " + layout.left[0].w + " × " + layout.left[0].h + " mm</small>"
        : "") +
      "<small>Estimated panel cost only. Grain runs along sheet length. Confirm all cuts before fabrication.</small>";
  $("aside").innerHTML =
    "<nav>" +
    (phoneView() ? ["Design", "Finish", "Parts", "Sheets"] : ["Design", "Parts", "Sheets"])
      .map((a) => btn("tab:" + a.toLowerCase(), a, "", tab === a.toLowerCase() ? "on" : ""))
      .join("") +
    '</nav><div class="feed stack">' +
    content +
    '</div><section id="totals">' +
    totals() +
    "</section>";
  if (offset) $(".feed").scrollTop = offset;
  for (let b of all("nav .btn,.part,.materials .btn"))
    b.setAttribute("aria-pressed", String(b.classList.contains("on")));
}
function range(k, v, end) {
  if (k === "explode") {
    explode = v;
    arrange();
    if (end) $("[data-act=explode]").innerHTML = icon("Move") + (explode ? "Assemble" : "Explode");
    return;
  }
  let p = active(),
    next = { ...p, [k]: v };
  try {
    validate(next);
  } catch (e) {
    notify(e.message);
    if (end) render();
    return;
  }
  p[k] = v;
  recalc();
  build();
  selection();
  $("#totals").innerHTML = totals();
  $("h1").textContent = dims(p);
  $("#annotation h4").innerHTML =
    '<span class="assembly">Assembly &nbsp; / &nbsp; </span>' +
    String(work.length).padStart(2, "0") +
    " parts";
  if (end) render();
}
function patchDesign(values) {
  let p = active(),
    q = { ...p, ...values };
  validate(q);
  if (!q.doors) doorAngle = 0;
  edit(() => Object.assign(p, values));
  closeModal();
}
function parse(keys) {
  return Object.fromEntries(keys.map((k) => [k, val(k).length ? +val(k) : NaN]));
}
function stockPanel(price) {
  let p = active();
  modal(
    "Sheet stock",
    '<div class="pair">' +
      field("stockW", "Length · mm", p.stockW) +
      field("stockH", "Width · mm", p.stockH) +
      field("kerf", "Kerf · mm", p.kerf) +
      field("price", "Price per sheet · USD", price ?? p.price) +
      "</div>" +
      btn("grain", p.grain ? "Grain locked" : "Quarter turns allowed", p.grain ? "Check" : "RotateCw") +
      btn("setstock", "Apply stock", "Check", "primary"),
  );
}
function projects() {
  modal(
    "Projects",
    state.projects
      .map((p) => btn("project:" + p.id, esc(p.name) + " · " + dims(p), p.id === state.id ? "Check" : "Box"))
      .join("") +
      '<h4>New from a template</h4><div class="pair">' +
      recipes.map(([n], i) => btn("new:" + i, n, "Plus")).join("") +
      "</div>" +
      btn("duplicate", "Duplicate current design", "Copy") +
      (state.projects.length > 1 ? btn("delete", "Remove current project", "Trash2") : "") +
      btn("backup", "Export project archive", "Download"),
  );
}
function check() {
  if (layout.miss.length) throw Error("Resolve undersized stock in Sheets before exporting.");
}
function priceTable(rows, headers, from = null) {
  sourceTable = from;
  quote = rows.slice(0, 70).map((r) => r.slice(0, 12));
  modal(
    "Choose sheet price",
    "<p>Choose one numeric cell. Check units and currency before applying.</p><small>" +
      esc(headers.join(" · ")) +
      "</small>" +
      quote
        .map(
          (row, j) =>
            '<div class="row wrap">' +
            row
              .map((v, i) => {
                let n = String(v || "")
                  .replace(/[$,]/g, "")
                  .trim();
                return /^\d+(\.\d+)?$/.test(n)
                  ? btn("quote:" + j + ":" + i, esc(v))
                  : "<small>" + esc(v) + "</small>";
              })
              .join("") +
            "</div>",
        )
        .join(""),
  );
}
function suggest(text) {
  let fields = ["w", "h", "d", "cols", "rows"],
    data;
  try {
    data = JSON.parse(text.match(/\{[^{}]+\}/)?.[0]);
  } catch {
    throw Error("Could not read dimensions. Please use Edit mm.");
  }
  proposal = Object.fromEntries(fields.filter((k) => Number.isInteger(data?.[k])).map((k) => [k, data[k]]));
  if (!Object.keys(proposal).length) throw Error("No usable dimensions found.");
  let p = { ...active(), ...proposal };
  validate(p);
  let est = bestPlan(p, parts(p));
  modal(
    "Review proposed dimensions",
    "<p>Current · " +
      dims(active()) +
      "</p><h3>" +
      dims(p) +
      "</h3><p>" +
      p.cols +
      " dividers · " +
      p.rows +
      " shelf levels<br>" +
      (est.miss.length
        ? est.miss.length + " unplaced parts"
        : est.count + " new sheets · " + money(est.price)) +
      "</p><small>Verify the estimate against your own measurements.</small>" +
      btn("apply", "Apply to design", "Check", "primary"),
  );
}
const schema =
  "Return only JSON keys w width, h height, d depth in integer mm, cols divider count, rows shelf levels. Only include values you can infer. No text.";
function receive(text) {
  modal(
    "Describe a change",
    field("edit", "Editing request", text, "Make the bookcase 90 cm wide.", true) +
      btn("interpret", "Preview locally", "Sparkles", "primary"),
  );
}
async function act(a, [i, j]) {
  let p = active();
  switch (a) {
    case "projects":
      return projects();
    case "project":
    case "new":
    case "duplicate":
      focusId = "";
      explode = doorAngle = 0;
      tab = "design";
      edit(() => {
        if (a === "project") state.id = i;
        else {
          let q = a === "new" ? design(+i) : { ...clone(p), id: uid(), name: p.name.slice(0, 35) + " copy" };
          state.projects.push(q);
          state.id = q.id;
        }
      });
      closeModal();
      return;
    case "delete":
      edit(() => {
        state.projects = state.projects.filter((v) => v !== p);
        state.id = state.projects[0].id;
      });
      closeModal();
      notify("Project removed · Undo to restore");
      return;
    case "tab":
      tab = i;
      return inspector();
    case "inspect":
      return inspectPart();
    case "flipPart":
      return flipPanel();
    case "select":
      select(i);
      return;
    case "room":
      room = Number(i);
      lightMode = room === 2 ? 1 : 0;
      showDimensions = !room;
      view.zoom = 1;
      view.yaw = room ? 0.34 : 0.64;
      view.pitch = room ? 0.14 : 0.35;
      render();
      view.size();
      return;
    case "light":
      lightMode = (lightMode + 1) % 3;
      lightRig();
      arrange();
      $("[data-act=light]").innerHTML = icon(["Sun", "Sunset", "Lamp"][lightMode]);
      notify(["Daylight", "Golden hour", "Soft light"][lightMode]);
      return;
    case "measure":
      showDimensions = !showDimensions;
      $("[data-act=measure]").classList.toggle("on", showDimensions);
      dimensions();
      return;
    case "front":
      view.zoom = 1;
      view.yaw = 0;
      view.pitch = 0;
      arrange();
      return;
    case "iso":
      view.zoom = 1;
      view.yaw = 0.64;
      view.pitch = 0.35;
      arrange();
      return;
    case "look":
      look = (look + 1) % 3;
      arrange();
      $("[data-act=look]").innerHTML = icon(["PanelsTopLeft", "Columns2", "Grid2X2"][look]);
      notify(["Solid", "Translucent", "Wireframe"][look]);
      return;
    case "explode":
    case "door": {
      let from = a === "door" ? doorAngle : explode,
        target = from ? 0 : a === "door" ? 97 : 100;
      return waiting(async () => {
        await tween(470, (t) => {
          let n = from + (target - from) * t;
          if (a === "door") doorAngle = n;
          else explode = Math.round(n);
          arrange();
        });
        render();
      });
    }
    case "reed":
      return patchDesign({ reeded: !p.reeded });
    case "finish":
      return patchDesign({ finish: +i });
    case "toggle":
      return patchDesign({ [i]: !p[i] });
    case "exact":
      return modal(
        "Project dimensions",
        field("title", "Project name", p.name) +
          '<div class="pair">' +
          field("w", "Width · mm", p.w) +
          field("h", "Height · mm", p.h) +
          field("d", "Depth · mm", p.d) +
          field("t", "Thickness · mm", p.t) +
          "</div>" +
          btn("change", "Update model", "Check", "primary"),
      );
    case "change":
      return patchDesign({ ...parse(["w", "h", "d", "t"]), name: val("title").slice(0, 45) || p.name });
    case "stock":
      chosenTable = null;
      return stockPanel();
    case "grain": {
      let e = $("[data-act=grain]");
      e.classList.toggle("flip");
      e.textContent = (e.classList.contains("flip") ? !p.grain : p.grain)
        ? "Grain locked"
        : "Quarter turns allowed";
      return;
    }
    case "setstock":
      patchDesign({
        ...parse(["stockW", "stockH", "kerf", "price"]),
        grain: $("[data-act=grain]").classList.contains("flip") ? !p.grain : p.grain,
      });
      if (chosenTable && has("ui.acceptBrowserTable")) {
        await flush();
        if (dirty || blocked) throw Error("Save this copy before accepting the table.");
        await host.ui.acceptBrowserTable(chosenTable);
        delivery = null;
        chosenTable = null;
      }
      return;
    case "remnant":
      return modal(
        "Reusable stock",
        "<small>Use the same material and thickness. Measure length along the grain.</small>" +
          field("w", "Length · mm") +
          field("h", "Width · mm") +
          btn("use", "Add to stock", "Plus", "primary"),
      );
    case "use": {
      let r = parse(["w", "h"]);
      if ([r.w, r.h].some((n) => !Number.isInteger(n) || n < 40 || n > 5200))
        throw Error("Use whole millimetres from 40 to 5200");
      return patchDesign({ remnants: p.remnants.concat([r]) });
    }
    case "drop":
      return patchDesign({ remnants: p.remnants.filter((_, n) => n !== +i) });
    case "board": {
      let b = layout.stock[i];
      modal(
        "Sheet " + (+i + 1),
        boardSVG(b) +
          (phoneView()
            ? "<small>Tap to locate a part · mm from top left</small>"
            : "<small>Top left origin · Position and size in mm</small>") +
          b.placed
            .map((q) =>
              btn(
                "locate:" + q.id,
                "<b>" +
                  q.id +
                  " · " +
                  work.find((r) => r.id === q.id).name +
                  "</b> &nbsp; x " +
                  q.x +
                  " · y " +
                  q.y +
                  " &nbsp; / &nbsp; " +
                  q.w +
                  " × " +
                  q.h +
                  " mm",
              ),
            )
            .join(""),
        "wide",
      );
      if (phoneView()) {
        for (const [index, region] of all(".dialog .sheet g").entries()) {
          region.dataset.act = "locate:" + b.placed[index].id;
          region.style.cursor = "pointer";
        }
      }
      return;
    }
    case "locate":
      closeModal();
      focusId = "";
      if (phoneView()) tab = "parts";
      return select(i);
    case "export":
      return modal(
        "Workshop files",
        btn("pdf", "Workshop plan · PDF", "FileDown", "primary") +
          btn("csv", "Cut list · CSV", "Table2") +
          btn("picture", room ? "Room view · PNG" : "Assembly · PNG", "Box") +
          btn("scene", "Panel geometry · JSON", "FileJson") +
          "<small>Estimates exclude hardware and edge treatment. Verify dimensions before cutting.</small>",
      );
    case "pdf":
      check();
      return waiting(pdf);
    case "csv":
      return file(
        "Offcut.csv",
        [
          "ID,Part,Grain mm,Cross mm,Thickness mm,Placed",
          ...work.map((r) => [r.id, r.name, r.L, r.W, p.t, !layout.miss.includes(r)].join(",")),
        ].join("\n"),
      );
    case "picture":
      return waiting(saveView);
    case "scene":
      return file(
        "Offcut.json",
        JSON.stringify({ units: "mm", up: "y", material: materials[p.finish][0], parts: work }, null, 2),
      );
    case "cove":
      delivery = delivery || ctx().browserTable;
      return covePanel(
        (has("ai.generateLocal") ? btn("prompt", "Describe a change", "SquarePen") : "") +
          (has("images.recognize") ? btn("sketch", "Read measured sketch", "Scan") : "") +
          (delivery ? btn("delivery", "Review browser prices", "Table2") : "") +
          (has("browser.requestSession") && ctx().surface === "panel"
            ? btn("pick", "Pick supplier table", "Globe")
            : "") +
          (has("local.table") ? btn("scan", "Scan price sheet", "FileSpreadsheet") : "") +
          (has("files.open") ? btn("open", "Read price list · TSV", "FileUp") : ""),
        "Explain the measured stock utilization and propose one dimension to test, without inventing savings or certifying construction.",
      );
    case "prompt":
      return receive("");
    case "interpret": {
      let question = val("edit");
      if (!question) throw Error("Describe what to change");
      return waiting(async () =>
        suggest(
          await host.ai.generateLocal(
            schema + " Current design: " + summary() + " Request: " + question.slice(0, 800),
          ),
        ),
      );
    }
    case "sketch":
      return waiting(async () => {
        let r = await host.images.recognize({ prompt: schema });
        if (r) suggest(r.text);
      });
    case "apply":
      return patchDesign(proposal);
    case "delivery":
      return priceTable(delivery.rows, delivery.headers, delivery.id);
    case "open": {
      let f = await host.files.open();
      if (f)
        priceTable(
          f.text.split(/\r?\n/).map((line) => line.split("\t")),
          [],
        );
      return;
    }
    case "scan":
      return waiting(async () => {
        let r = await host.local.table({ readText: true });
        if (!r) return;
        let rows = {};
        for (let c of r.cells) (rows[c.row] ??= [])[c.column] = c.text;
        priceTable(Object.values(rows), []);
      });
    case "pick":
      return waiting(async () => {
        let s = await host.browser.requestSession({ purpose: "Select a sheet price from a supplier table." });
        if (!s) return;
        try {
          let t = await s.pick();
          if (t) priceTable(t.rows, t.headers);
        } finally {
          await s.close();
        }
      });
    case "quote":
      chosenTable = sourceTable;
      return stockPanel(+String(quote[i][j]).replace(/[$,]/g, ""));
  }
}
start();
