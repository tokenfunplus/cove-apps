let habitats = true,
  fieldMode = true;
function albumMark() {
  return '<svg class="frond" width="24" height="31" viewBox="0 0 24 31" fill="none" aria-hidden="true"><path d="M2 30Q17 17 19 3" stroke="currentColor"/><path fill="currentColor" d="M7 24Q-1 20 4 11Q9 16 7 24M12 17Q5 12 10 5Q14 10 12 17M16 10Q15 3 22 0Q22 7 16 10M14 15Q17 8 24 10Q21 16 14 15M10 21Q14 14 23 17Q18 23 10 21M5 27Q11 20 18 25Q12 30 5 27"/></svg>';
}
let personal = false,
  selected = "s0",
  tab = "cabinet",
  term = "",
  filter = -1,
  fav = false,
  color = -1,
  month = -1,
  form,
  compareKey = "",
  pt,
  voice = false;
const find = (id) => cabinet.find((x) => x.id === id),
  current = () => find(selected) || cabinet[0];
function summary() {
  let q = current();
  return q
    ? q.name +
        " · " +
        types[q.kind] +
        " · " +
        q.date.slice(0, 7) +
        "\nColor: " +
        swatches[q.color] +
        " · " +
        q.marks.length +
        " field marks" +
        (q.sample != null ? " · Illustrated sample" : "")
    : "No selection";
}
function visible() {
  return cabinet.filter(
    (q) =>
      (drawer < 0 || (q.sample != null && volume(q.sample) === drawer)) &&
      (!personal || q.sample == null) &&
      (!fav || q.fav) &&
      (filter < 0 || q.kind === filter) &&
      (color < 0 || q.color === color) &&
      (month < 0 || +q.date.slice(5, 7) === month) &&
      [q.name, q.latin, q.note, q.place, q.date, types[q.kind]]
        .join(" ")
        .toLowerCase()
        .includes(term.toLowerCase()),
  );
}
const dot = (i) => '<i class="dot" style="background:' + swatches[i] + '"></i>',
  when = (q) => months[+q.date.slice(5, 7) - 1] + " " + Number(q.date.slice(-2)) + ", " + q.date.slice(0, 4);
const colors = (k) =>
  '<div class="row wrap colors">' +
  swatches
    .map((x, i) =>
      btn(
        k + ":" + i,
        dot(i),
        "",
        "sw " + ((k === "hue" ? form.color : color) === i ? "on" : ""),
        ["Blue", "Teal", "Moss", "Gold", "Leaf", "Red", "Violet", "Brown"][i],
      ),
    )
    .join("") +
  "</div>";
compact.addEventListener("change", () => {
  if (state) render();
});
function render() {
  browseIndex();
  const observe = btn("new", "Observe", "Plus", "primary");
  $("#top").innerHTML =
    albumMark() +
    '<span class="word">Wilding</span><span class="cap desktop">Natural history</span><span class="grow"></span>' +
    btn("retry", "", "", "ghost").replace("data-act", 'id="save" data-act') +
    undoTools() +
    btn("cove", "Cove", "Sparkles", "ghost") +
    (phoneView() ? "" : observe);
  let list = visible(),
    count = state.items.filter((v) => v.sample == null).length;
  $("#app").innerHTML =
    '<div class="mast"><div class="cabTitle"><h4>' +
    String(list.length).padStart(2, "0") +
    " in view &nbsp; / &nbsp; " +
    count +
    " personal</h4><h1>" +
    (tab === "cabinet" ? "Specimen cabinet" : "Field journal") +
    "</h1>" +
    (list.some((q) => q.sample != null)
      ? btn(
          "album",
          habitats ? "Plates" : "Habitat",
          habitats ? "BookOpen" : "TreePine",
          "switchArt",
          "Switch illustrated sample views",
        )
      : "") +
    '</div><div class="row headTools">' +
    btn("tab:cabinet", "Cabinet", "LayoutGrid", tab === "cabinet" ? "active" : "") +
    btn("tab:journal", "Journal", "BookOpen", tab === "journal" ? "active" : "") +
    (phoneView()
      ? observe + btn("stats", "Year", "ChartNoAxesColumn", "", "Year in review")
      : tool("stats", "ChartNoAxesColumn", "Year in review")) +
    btn("study:0", "Wings", "Fan", "wingTool") +
    '</div></div><div class="row rail">' +
    '<div class="categories">' +
    ["All", ...types]
      .map((n, j) => btn("type:" + (j - 1), n, "", j - 1 === filter ? "active" : "ghost"))
      .join("") +
    '</div><span class="grow"></span>' +
    btn("personal", "Mine", "UserRound", personal ? "active" : "ghost") +
    tool("fav", "Heart", "Favorites", fav ? "active" : "ghost") +
    tool(
      "filters",
      "ListFilter",
      "Search by notes, location, month or color",
      term || month >= 0 || color >= 0 ? "active" : "ghost",
    ) +
    btn(
      "compare",
      compareKey ? (phoneView() ? "Cancel" : "Pick another") : "Compare",
      "GitCompareArrows",
      compareKey ? "active" : "ghost",
    ) +
    "</div>" +
    (phoneView() && compareKey
      ? '<div class="compareCue">' +
        (find(compareKey) ? "Compare with " + esc(find(compareKey).name) : "Pick two specimens to compare") +
        "</div>"
      : "") +
    (tab === "cabinet" && !personal ? routeRibbon() : "") +
    '<div id="tray"></div><div class="row between end"><span>' +
    list.length +
    " shown · " +
    (cabinet.length - count) +
    " illustrated samples</span>" +
    btn("fullIndex", "Export index", "Download", "ghost") +
    "</div>";
  if (!list.length)
    $("#tray").innerHTML =
      '<div class="empty">No specimens here yet.' +
      btn("clear", "Show all", "RefreshCw") +
      btn("new", "Add an observation", "Plus", "primary") +
      "</div>";
  else if (tab === "cabinet")
    $("#tray").innerHTML =
      '<div class="case' +
      (habitats ? " fieldCase" : "") +
      '">' +
      list
        .map((q) =>
          btn(
            "open:" + q.id,
            '<span class="row between label"><span>' +
              (q.sample != null ? "PL. " + String(q.sample + 1).padStart(2, "0") : q.date) +
              "</span>" +
              (q.fav ? icon("Heart", 14) : dot(q.color)) +
              "</span>" +
              plate(q) +
              (q.sample === 0 || q.sample === 4
                ? '<span class="insignia">' + icon("Box", 13) + " 3D</span>"
                : "") +
              '<strong class="cut">' +
              esc(q.name) +
              '</strong><em class="cut">' +
              esc(q.latin || types[q.kind]) +
              "</em>",
            "",
            "cell " + (compareKey === q.id ? "picked" : ""),
          ),
        )
        .join("") +
      "</div>";
  else
    $("#tray").innerHTML = list
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((q) =>
        btn(
          "open:" + q.id,
          plate(q) +
            '<div class="grow"><h3>' +
            esc(q.name) +
            '</h3><p class="cut">' +
            esc(q.note) +
            "</p><small>" +
            esc(q.place) +
            " · " +
            when(q) +
            "</small></div>" +
            icon("ChevronRight"),
          "",
          "line",
        ),
      )
      .join("");
  for (let b of all(".rail .btn,.mast [data-act^='tab:']"))
    b.setAttribute("aria-pressed", String(b.classList.contains("active")));
  mount();
  badge();
}
function detail(id) {
  let q = find(id);
  if (!q) return;
  selected = id;
  let list = visible();
  if (tab === "journal") list.sort((a, b) => b.date.localeCompare(a.date));
  if (!list.includes(q)) list = [q, ...list];
  let idx = list.indexOf(q);
  const naturalView = fieldMode && q.sample != null;
  const marks = q.marks
    .map((m, i) => ({ ...m, index: i }))
    .filter((m) => q.sample == null || Boolean(m.field) === naturalView);
  modal(
    q.name,
    '<div class="detail"><div>' +
      (q.sample != null
        ? '<div class="artViews">' +
          btn("art:habitat", "Habitat", "TreePine", naturalView ? "active" : "") +
          btn("art:plate", "Plate", "BookOpen", !naturalView ? "active" : "") +
          "</div>"
        : "") +
      '<div class="zoom" tabindex="0" aria-label="Move to magnify">' +
      plate(q, naturalView) +
      '<div class="lens">' +
      plate(q, naturalView) +
      "</div>" +
      marks.map(({ x, y }, j) => '<b style="left:' + x + "%;top:" + y + '%">' + (j + 1) + "</b>").join("") +
      '</div><div class="row between">' +
      tool("open:" + list[(idx + list.length - 1) % list.length]?.id, "ChevronLeft", "Previous") +
      "<small>Drag to magnify · Tap to pin</small>" +
      tool("open:" + list[(idx + 1) % list.length]?.id, "ChevronRight", "Next") +
      '</div></div><div class="stack"><h4>' +
      types[q.kind] +
      (q.sample != null ? (naturalView ? " / Habitat illustration" : " / Illustrated plate") : "") +
      "</h4><em>" +
      esc(q.latin || "Unidentified") +
      "</em><p>" +
      esc(q.note) +
      '</p><div class="muted">' +
      esc(q.place || "No location") +
      " · " +
      when(q) +
      "</div>" +
      (q.inspiredBy != null
        ? '<div class="exercise"><h4>Inspired by</h4>' +
          esc(entries[q.inspiredBy][0]) +
          " · " +
          esc(folios[volume(q.inspiredBy)][0]) +
          "</div>"
        : "") +
      (q.sample != null
        ? '<div class="exercise"><h4>On your next walk</h4>' +
          clues[q.sample][3] +
          btn("fieldnote:" + q.sample, "Start field note", "SquarePen", "ghost") +
          "</div>"
        : "") +
      marks
        .map(
          (m, j) =>
            '<div class="row"><span class="grow">' +
            (j + 1) +
            ". " +
            esc(m.note) +
            "</span>" +
            tool("unpin:" + m.index, "X", "Remove mark") +
            "</div>",
        )
        .join("") +
      (q.sample === 0 || q.sample === 4
        ? btn(q.sample === 0 ? "study" : "study:4", "Open wing study", "Box")
        : "") +
      '<div class="row wrap">' +
      tool("like", "Heart", "Favorite", q.fav ? "active" : "") +
      tool("edit", "SquarePen", "Edit observation") +
      tool("print", "Download", "Export plate without location or notes") +
      tool("share", "Sparkles", "Ask Cove") +
      tool("delete", "Trash2", "Remove from collection") +
      "</div>" +
      btn("pair", "Compare with…", "GitCompareArrows") +
      "</div></div>",
    "wide",
  );
  mount();
  let z = $(".zoom"),
    lens = $(".lens"),
    first;
  function locate(e) {
    let r = z.getBoundingClientRect(),
      x = clamp((e.clientX - r.left) / r.width, 0, 1),
      y = clamp((e.clientY - r.top) / r.height, 0, 1);
    if (e.pointerType === "touch") {
      const cx = clamp(x * r.width, 61, r.width - 61),
        cy = y * r.height;
      lens.style.cssText =
        "display:block;left:" +
        cx +
        "px;top:" +
        clamp(cy > 134 ? cy - 92 : cy + 92, 60, r.height - 60) +
        "px";
      z.style.setProperty("--x", x * 100 + "%");
      z.style.setProperty("--y", y * 100 + "%");
      z.classList.add("tracking");
    } else lens.style.cssText = "display:block;left:" + x * 100 + "%;top:" + y * 100 + "%";
    let s = $(".specimen", lens);
    Object.assign(s.style, {
      width: r.width * 2.4 + "px",
      height: r.width * 2.4 + "px",
      left: 56 - r.width * x * 2.4 + "px",
      top: 56 - r.width * y * 2.4 + "px",
    });
    return { x: Math.round(x * 100), y: Math.round(y * 100) };
  }
  let moved = false,
    pinPoint;
  const release = () => {
    first = null;
    z.classList.remove("tracking");
    lens.style.display = "none";
  };
  z.onpointercancel = z.onlostpointercapture = release;
  z.onpointermove = (e) => {
    if (!e.isPrimary) return;
    if (first && Math.hypot(e.clientX - first.clientX, e.clientY - first.clientY) > 6) moved = true;
    if (e.pointerType !== "touch" || first) locate(e);
  };
  z.onpointerleave = () => (lens.style.display = "none");
  z.onpointerdown = (e) => {
    if (!e.isPrimary) {
      release();
      return;
    }
    moved = false;
    pinPoint = null;
    first = e;
    z.setPointerCapture(e.pointerId);
    locate(e);
  };
  z.onpointerup = (e) => {
    if (!moved && first && Math.hypot(first.clientX - e.clientX, first.clientY - e.clientY) < 5) {
      pinPoint = locate(e);
    }
    release();
  };
  z.onclick = () => {
    if (pinPoint) {
      pt = pinPoint;
      modal(
        "Field mark",
        field("mark", "What did you notice?") + btn("pin", "Pin to specimen", "Pin", "primary"),
      );
    }
  };
  z.onkeydown = (e) => {
    if (e.key === "Enter") {
      pt = { x: 50, y: 50 };
      modal(
        "Center mark",
        field("mark", "What did you notice?") + btn("pin", "Pin to specimen", "Pin", "primary"),
      );
    }
  };
}
function captureForm() {
  for (let k of ["name", "date", "latin", "place", "note"]) form[k] = val(k);
}
function editor() {
  const offset = $(".dialog [data-act=saveitem]") ? $(".dialog").scrollTop : 0;
  modal(
    form.id ? "Edit observation" : "New observation",
    (observationPrompt
      ? '<div class="exercise"><h4>Field prompt</h4>' +
        esc(observationPrompt) +
        (has("ai.generateLocal") ? btn("prompt", "Another prompt", "Sparkles", "ghost") : "") +
        "</div>"
      : "") +
      '<div class="row wrap tools">' +
      (form.image || form.photo || form.sample != null
        ? '<div class="thumb">' +
          (form.image ? '<img alt="Observation preview" src="' + form.image + '">' : plate(form)) +
          "</div>"
        : "") +
      (has("camera.capture") ? btn("camera", "Camera", "Focus") : "") +
      (has("local.cutout") ? btn("cut", "Cut out", "ScanLine") : "") +
      (has("images.recognize") ? btn("identify", "Suggest ID", "Sparkles") : "") +
      btn("paste", "Paste photo", "ClipboardList") +
      "</div>" +
      (form.suggestion
        ? '<div class="paper">Tentative ID · Check before using<br>' +
          esc(form.suggestion) +
          btn("use", "Use as title", "Check") +
          "</div>"
        : "") +
      '<div class="pair">' +
      field("name", "Common name", form.name, "Unknown species") +
      field("latin", "Scientific name · optional", form.latin) +
      field("date", "Date · YYYY-MM-DD", form.date) +
      field("place", "Private location", form.place) +
      '</div><div class="row wrap">' +
      types.map((n, i) => btn("kind:" + i, n, "", i === form.kind ? "active" : "")).join("") +
      "</div>" +
      colors("hue") +
      field("note", "Field notes", form.note, "Light, behavior, habitat…", true) +
      '<div class="row">' +
      (has("speech.record") ? btn("voice", "Dictate", "MessageCircle") : "") +
      btn("saveitem", "Save observation", "Check", "primary grow") +
      "</div>",
    "wide",
  );
  mount();
  if (phoneView()) $(".dialog").scrollTop = offset;
}
document.addEventListener("paste", async (e) => {
  if (!$("[data-act=saveitem]")) return;
  let img = [...e.clipboardData.files].find((f) => f.type.startsWith("image/"));
  if (!img) return;
  e.preventDefault();
  captureForm();
  let url = URL.createObjectURL(img);
  try {
    form.image = await fit(url, 1200, false);
    editor();
  } catch (e) {
    notify(e.message);
  } finally {
    URL.revokeObjectURL(url);
  }
});
function side(q) {
  return (
    '<div class="stack">' +
    plate(q) +
    "<h3>" +
    esc(q.name) +
    "</h3><small>" +
    when(q) +
    " · " +
    esc(q.place) +
    "</small><p>" +
    esc(q.note) +
    "</p></div>"
  );
}
function resetFilters() {
  drawer = -1;
  personal = false;
  filter = color = month = -1;
  term = "";
  fav = false;
  compareKey = "";
}
function receive(t) {
  resetFilters();
  term = t.slice(0, 120);
  render();
  run("filters");
}
function years() {
  let items = state.items.filter((q) => q.sample == null),
    year =
      years.focus ||
      items
        .map((q) => q.date.slice(0, 4))
        .sort()
        .at(-1) ||
      today().slice(0, 4),
    group = items.filter((q) => q.date.startsWith(year));
  years.focus = year;
  let bins = months.map((m, i) => group.filter((q) => +q.date.slice(5, 7) === i + 1).length);
  years.data =
    year +
    " · " +
    group.length +
    " personal observations. Counts by month: " +
    bins.join(", ") +
    "\n" +
    types.map((t, i) => t + " " + group.filter((q) => q.kind === i).length).join(" · ");
  modal(
    "A year outdoors",
    '<div class="row between">' +
      tool("year:-1", "ChevronLeft", "Previous year") +
      "<h2>" +
      year +
      "</h2>" +
      tool("year:1", "ChevronRight", "Next year") +
      '</div><div class="bars">' +
      bins
        .map(
          (n, i) =>
            "<div>" +
            n +
            '<i style="height:' +
            (2 + (110 * n) / Math.max(...bins, 1)) +
            'px"></i>' +
            months[i] +
            "</div>",
        )
        .join("") +
      "</div><p>" +
      esc(years.data.split("\n")[1]) +
      "</p><small>Personal records only. Samples are excluded.</small>" +
      (group.length && has("ai.generateLocal")
        ? btn("annual", "Reflect on counts locally", "Sparkles", "primary")
        : ""),
  );
}
async function act(a, [i]) {
  let q = current();
  switch (a) {
    case "prompt":
    case "walks":
    case "walk":
    case "drawer":
    case "guess":
    case "nextMatch":
    case "replay":
    case "fieldnote":
      return walkAction(a, i);
    case "tab":
      drawer = -1;
      if (phoneView()) window.scrollTo(0, 0);
      tab = i;
      break;
    case "type":
      filter = +i;
      break;
    case "fullIndex":
      return file("wilding-" + today() + ".json", JSON.stringify({ ...state, items: cabinet }, null, 2));
    case "personal":
      drawer = -1;
      personal = !personal;
      break;
    case "fav":
      fav = !fav;
      break;
    case "clear":
      resetFilters();
      break;
    case "compare":
      compareKey = compareKey ? "" : "first";
      if (!phoneView()) notify(compareKey ? "Select the first specimen" : "Comparison ended");
      break;
    case "pair":
      compareKey = q.id;
      closeModal();
      if (!phoneView()) notify("Choose another specimen");
      break;
    case "album":
      habitats = !habitats;
      break;
    case "art":
      fieldMode = i === "habitat";
      return detail(q.id);
    case "open":
      if (!compareKey) {
        fieldMode = habitats;
        return detail(i);
      }
      if (!find(compareKey)) compareKey = "first";
      if (compareKey === "first") {
        compareKey = i;
        if (!phoneView()) notify("Select a second specimen");
      } else if (i === compareKey) return notify("Choose another specimen");
      else {
        modal(
          "Side by side",
          '<div class="pair">' + side(find(compareKey)) + side(find(i)) + "</div>",
          "wide",
        );
        mount();
        compareKey = "";
      }
      break;
    case "filters":
      return modal(
        "Find observations",
        field("term", "Search", term, "Name, place, note or date") +
          '<h4>Month</h4><div class="row wrap">' +
          months.map((m, j) => btn("month:" + (j + 1), m, "", month === j + 1 ? "active" : "")).join("") +
          "</div><h4>Color</h4>" +
          colors("color") +
          '<div class="row">' +
          btn("clearall", "Reset") +
          btn("find", "Show results", "Search", "primary grow") +
          "</div>",
      );
    case "month":
    case "color":
      term = val("term");
      if (a === "month") month = month === +i ? -1 : +i;
      else color = color === +i ? -1 : +i;
      render();
      return act("filters", []);
    case "clearall":
      resetFilters();
      closeModal();
      break;
    case "find":
      term = val("term");
      closeModal();
      break;
    case "study":
      return wingStudy(i === "4");
    case "focusWing":
      return focusWing(+i);
    case "studyLight":
      return lightStudy();
    case "flutter":
      return flutter();
    case "like":
      edit(() => {
        q.fav = !q.fav;
        retain(q);
      });
      return detail(q.id);
    case "pin":
      if (!val("mark")) throw Error("Write a short note");
      edit(() => {
        q.marks.push({ ...pt, field: fieldMode && q.sample != null, note: val("mark").slice(0, 250) });
        retain(q);
      });
      return detail(q.id);
    case "unpin":
      edit(() => q.marks.splice(+i, 1));
      return detail(q.id);
    case "print":
      return publishCard(q, fieldMode && q.sample != null);
    case "delete":
      return modal(
        "Remove observation?",
        "<p>Remove " +
          esc(q.name) +
          " from the index. Stored photos stay in the local library for undo.</p>" +
          btn("remove", "Remove", "Trash2", "primary"),
      );
    case "remove":
      edit(() => {
        if (state.items.includes(q)) state.items.splice(state.items.indexOf(q), 1);
        if (/^s\d+$/.test(q.id) && +q.id.slice(1) >= 6) (state.hiddenPrints ??= []).push(q.id);
      });
      closeModal();
      notify("Removed · Undo to restore");
      break;
    case "new":
    case "edit":
      observationPrompt = "";
      form = a === "new" ? { kind: 0, color: 0, date: today(), marks: [] } : clone(q);
      return editor();
    case "paste":
      return notify(
        phoneView()
          ? "Copy a photo, then touch and hold a text field and choose Paste."
          : "Copy an image and press ⌘V or Ctrl+V in this window.",
      );
    case "kind":
    case "hue":
      captureForm();
      form[a === "kind" ? "kind" : "color"] = +i;
      if (phoneView()) {
        for (let b of all(".dialog [data-act^='" + a + ":']")) {
          b.classList.toggle(a === "kind" ? "active" : "on", b.dataset.act === a + ":" + i);
          b.setAttribute("aria-pressed", String(b.dataset.act === a + ":" + i));
        }
        return;
      }
      return editor();
    case "camera":
    case "cut":
    case "identify":
      captureForm();
      return waiting(async () => {
        let src = form.image || (await getPhoto(form.photo));
        if (a === "camera") {
          let r = await host.camera.capture({ count: 1 });
          if (!r) return;
          form.image = r.photos[0].dataUrl;
        }
        if (a === "cut") {
          let r = await host.local.cutout(src ? { image: src } : {});
          if (!r) return;
          form.image = await fit(r.dataUrl);
        }
        if (a === "identify") {
          let r = await host.images.recognize({
            prompt:
              "Suggest one tentative common name only. If unclear return Unknown. No consumption guidance.",
            ...(src ? { image: await fit(src, 816) } : {}),
          });
          if (!r) return;
          form.suggestion = r.text.slice(0, 120);
        }
        editor();
      });
    case "use":
      captureForm();
      form.name = form.suggestion;
      delete form.suggestion;
      return editor();
    case "stop":
      return host.speech.stopRecording();
    case "voice":
      if (voice) return host.speech.stopRecording();
      voice = true;
      busy = true;
      $("[data-act=voice]").dataset.act = "stop";
      $("[data-act=stop]").textContent = "Stop";
      try {
        let target = $("[data-key=note]"),
          r = await host.speech.record();
        if (r?.text && target.isConnected) target.textContent += " " + r.text;
      } finally {
        voice = busy = false;
        if ($("[data-act=stop]")) $("[data-act=stop]").dataset.act = "voice";
        if ($("[data-act=voice]")) $("[data-act=voice]").textContent = "Dictate";
      }
      return;
    case "saveitem":
      captureForm();
      if (voice) throw Error("Stop recording first");
      if (!validDate(form.date)) throw Error("Use a valid date like 2026-06-24");
      if (form.name.length > 92 || form.place.length > 240 || form.note.length > 3200)
        throw Error("Shorten your title, place or note");
      if (!form.name) throw Error("Name your observation");
      return waiting(async () => {
        let item = clone(form);
        delete item.suggestion;
        if (item.image) {
          item.photo = await putPhoto(item.image);
          delete item.image;
          delete item.sample;
        }
        item.id ||= uid();
        selected = item.id;
        resetFilters();
        edit(() => {
          retain(item);
        });
        closeModal();
        detail(item.id);
      });
    case "stats":
      return years();
    case "year":
      years.focus = String(+years.focus + Number(i));
      return years();
    case "annual":
      return waiting(async () =>
        modal(
          "Field reflection",
          '<div class="paper">' +
            esc(
              await host.ai.generateLocal(
                "Give two short observations and a field prompt from these counts. " + years.data,
              ),
            ) +
            "</div>",
        ),
      );
    case "share":
    case "cove":
      return covePanel(
        btn("walks", "Field walks", "BookOpen") +
          btn("stats", "Year in review", "CalendarDays") +
          btn("study", "3D wing study", "Box"),
        "Suggest a short field exercise without disturbing wildlife. Do not identify it definitively. " +
          (q?.sample != null ? clues[q.sample][3] : ""),
      );
  }
  render();
}
start();
