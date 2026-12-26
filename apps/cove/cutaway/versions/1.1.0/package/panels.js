let previousFocus,
  proposal,
  crop,
  completionArt = false;
const text = (key, cls = "description") => '<p class="' + cls + '">' + esc(T(key)) + "</p>";
const opts = (body) => '<div class="options">' + body + "</div>";
const choice = (a, str, on) => control(a, str, esc(str), on ? "selected" : "");
const toggle = (a, k, on) =>
  control(a, T(k), "<b>" + esc(T(k)) + '</b><i class="toggle ' + (on ? "checked" : "") + '"></i>', "switch");
const row = (content) => '<div class="row">' + content + "</div>";
function panel(label, body, wide = false, hard = false) {
  const layer = $("#layer");
  const flow = $(".flow");
  const returnTo =
    flow && $("#caption").textContent === label
      ? { act: document.activeElement?.dataset?.act, top: flow.scrollTop }
      : null;
  if (!hasModal()) previousFocus = document.activeElement?.dataset?.act;
  $("#workshop").inert = true;
  layer.innerHTML =
    '<section role="dialog" aria-modal="true" class="dialog ' +
    (wide ? "large" : "") +
    '" aria-labelledby="caption"><div class="subhead"><h2 id="caption">' +
    esc(label) +
    "</h2>" +
    (hard ? "" : tool("close", "close", "X")) +
    '</div><div class="flow">' +
    body +
    "</div></section>";
  if (returnTo) $(".flow").scrollTop = returnTo.top;
  const next = returnTo?.act && all(".dialog [tabindex='0']").find((n) => n.dataset.act === returnTo.act);
  (next || $(".dialog [tabindex='0']"))?.focus({ preventScroll: true });
}
function closePanel() {
  crop = null;
  $("#layer").innerHTML = "";
  $("#workshop").inert = false;
  if (previousFocus)
    all("#workshop [data-act]")
      .find((n) => n.dataset.act === previousFocus)
      ?.focus({ preventScroll: true });
  previousFocus = null;
}
function conflict() {
  panel(
    T("conflict"),
    text("conflictInfo") + btn("export", "export", "Download") + btn("reload", "reload", "RefreshCw", "primary"),
    false,
    true,
  );
}
function library() {
  const entries = [...ART.keys(), ...data.custom.map((c) => c.id)];
  const cards = (items) =>
    '<div class="shelf">' +
    items
      .map((id) => {
        const books = Object.values(data.books).filter((p) => p.art === id),
          live = books.find((p) => keyOf(p) === data.current) || books.at(-1);
        const trophy = books.some((p) => data.awards[keyOf(p)]);
        return control(
          "work:" + id,
          title(id),
          '<div class="print"><img alt="" loading="lazy" data-work="' +
            id +
            '">' +
            (trophy ? icon("BadgeCheck", 23) : "") +
            '</div><div class="name">' +
            esc(title(id)) +
            (live ? "<small>" + live.placed.length + " / " + count(live) + "</small>" : icon("ChevronRight", 15)) +
            "</div>",
          "sample" + (active().art === id ? " here" : ""),
        );
      })
      .join("") +
    "</div>";
  const history = Object.values(data.books).some((p) => p.placed.length || p.clues || data.awards[keyOf(p)]);
  const saved = history
    ? btn("archive", "yourPuzzle", "History", "subtle")
    : "<span>" + esc(T("count", { n: Object.keys(data.awards).length })) + "</span>";
  panel(
    T("library"),
    '<div class="row spread">' +
      saved +
      btn("make", "create", "Plus", "primary") +
      "</div>" +
      cards(entries.slice(0, ART.length)) +
      (data.custom.length ? text("myArt", "label") + cards(entries.slice(ART.length)) : ""),
    true,
  );
  loadThumbnails();
}
function archive() {
  const books = Object.values(data.books)
    .filter((p) => p.placed.length || p.clues || data.awards[keyOf(p)])
    .reverse();
  const rows = books
    .map((p) => {
      const detail = esc(T(p.style)) + (p.rot ? icon("RotateCw", 13) : "");
      return control(
        "continue:" + keyOf(p),
        title(p.art) + " · " + T("progressLine", { a: p.placed.length, b: count(p) }),
        '<img alt="" loading="lazy" data-work="' +
          p.art +
          '"><span class="tag">' +
          esc(title(p.art)) +
          "<small>" +
          detail +
          '</small></span><span class="score">' +
          (finished(p) ? icon("BadgeCheck", 17) : "") +
          p.placed.length +
          " / " +
          count(p) +
          "</span>" +
          icon("ChevronRight", 15),
        "record",
      );
    })
    .join("");
  panel(
    T("yourPuzzle"),
    '<div class="row spread">' +
      btn("library", "library", "ChevronLeft", "plain") +
      "<span>" +
      esc(T("count", { n: Object.keys(data.awards).length })) +
      '</span></div><div class="archive">' +
      rows +
      "</div>",
  );
  loadThumbnails();
}
function loadThumbnails() {
  all("[data-work]").forEach((img) => {
    let id = parseID(img.dataset.work);
    picture(id)
      .then((src) => (img.src = src))
      .catch(() => (img.alt = T("noimage")));
  });
}
function parseID(x) {
  return /^\d+$/.test(x) ? Number(x) : x;
}
function optionsFor(id) {
  const last = Object.values(data.books)
    .filter((p) => p.art === id)
    .at(-1);
  proposal = copy(id === active().art ? active() : last || blank(id));
  proposalPanel();
}
function proposalPanel() {
  const p = proposal,
    b = data.books[keyOf(p)],
    done = b && finished(b);
  panel(
    title(p.art),
    '<div class="arrangement"><div class="sampleFrame"><canvas id="pattern" width="800" height="600"></canvas></div><div class="fields">' +
      text("newCut", "label") +
      opts(["inlay", "classic", "wild"].map((k) => choice("style:" + k, T(k), p.style === k)).join("")) +
      text("size", "label") +
      opts(
        [0, 1, 2, 3].map((k) => choice("level:" + k, String(count({ ...p, level: k })), p.level === k)).join(""),
      ) +
      toggle("rotation", "rotation", p.rot) +
      text("rotationInfo") +
      (p.style !== "inlay" ? toggle("guide", "guide", data.guide) : "") +
      (b
        ? '<div class="row spread"><span>' +
          esc(T("progressLine", { a: b.placed.length, b: count(b) })) +
          "</span>" +
          btn("recut", "restart", "RotateCcw", "plain") +
          "</div>"
        : "") +
      row(
        btn("library", "back", "ChevronLeft") +
          btn("begin", b ? (done ? "finished" : "resume") : "cut", "ArrowRight", "primary"),
      ) +
      (typeof p.art !== "number" && !ctx().phone ? btn("delete", "remove", "Trash2", "plain") : "") +
      "</div></div>",
    true,
  );
  const el = $("#pattern"),
    g = brush(el),
    shape = woodcut(p);
  picture(p.art)
    .then(loadImage)
    .then((img) => {
      g.drawImage(img, 0, 0, 800, 600);
      g.scale(800 / shape.w, 600 / shape.h);
      for (const piece of shape.pieces) {
        if (p.style === "inlay") {
          g.fillStyle = "#ffeac356";
          g.fill(piece.shape);
        }
        bevel(g, piece.shape, shape.w / 445);
      }
    })
    .catch(() => toast(T("noimage")));
}
function askRestart() {
  panel(
    T("restartQ"),
    text("restartBody") + row(btn("close", "cancel") + btn("again", "restart", "RotateCcw", "primary")),
  );
}
async function begin(reset = false) {
  const p = proposal,
    key = keyOf(p);
  if (!data.books[key] || reset) {
    const fresh = blank(p.art, p.style, p.level, p.rot);
    if (reset) {
      fresh.seed = Math.floor(Math.random() * 1e7);
      fresh.turns = fresh.turns.map(() => (fresh.rot ? Math.floor(Math.random() * 4) : 0));
    }
    data.books[key] = fresh;
  }
  const stillHere = key === data.current && !reset && ready();
  completionArt = false;
  data.current = key;
  closePanel();
  persist();
  if (!stillHere) await mount();
  else drawAll();
}
function settings() {
  panel(
    T("settings"),
    text("language", "label") +
      opts(
        supported
          .map((k, i) => choice("lang:" + k, ["English", "中文", "日本語", "한국어"][i], currentLanguage() === k))
          .join(""),
      ) +
      text("light", "label") +
      opts(["day", "amber", "moon"].map((k) => choice("lamp:" + k, T(k), (data.light || "day") === k)).join("")) +
      text("surface", "label") +
      opts(["walnut", "maple"].map((k) => choice("frame:" + k, T(k), data.frame === k)).join("")) +
      toggle("sound", "sound", data.sound) +
      (active().style !== "inlay" ? toggle("guide", "guide", data.guide) : "") +
      row(btn("help", "controls", "CircleHelp") + btn("restart", "restart", "RotateCcw")) +
      (blocked ? btn("retry", "retry", "RefreshCw", "primary") : ""),
  );
}
function share() {
  panel(
    T("share"),
    '<div class="summary">' +
      esc(puzzleText()) +
      "</div>" +
      text("privacy") +
      (can("chat.addToDraft") ? btn("draft", "draft", "MessageCircle", "primary") : "") +
      (can("ui.reviewContext") ? btn("review", "review", "Cove", "subtle") : "") +
      (!host ? text("preview") : "") +
      (!host || can("media.export") ? btn("export", "export", "Download", "subtle") : ""),
  );
}
function postcard(artOnly = false) {
  const c = canvas(1920, 1440),
    g = brush(c);
  g.scale(c.width / model.w, c.height / model.h);
  playfield(g, model, active(), { peek: artOnly, guide: false });
  return c;
}
async function exportBoard() {
  const url = postcard(completionArt && finished(active())).toDataURL("image/png");
  const name = "Cutaway-" + (typeof active().art === "number" ? digits(active().art + 1) : "print") + ".png";
  if (host) {
    if (!can("media.export")) throw Error("deny");
    const d = await host.media.export({ dataUrl: url, name });
    if (!d?.downloaded) return;
  } else {
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
  }
  toast(T("exported"));
}
function celebrate() {
  if (!finished(active())) return;
  const b = data.awards[data.current];
  panel(
    T("built"),
    '<div class="trophy"></div><div class="row spread"><strong>' +
      esc(title(active().art)) +
      "</strong><span>" +
      esc(hintsUsed(active().clues)) +
      "</span></div>" +
      (b && b.best < active().clues ? "<p>" + esc(T("best")) + " · " + b.best + "</p>" : "") +
      row(
        btn("artOnly", completionArt ? "outline" : "frameOnly", "Eye") +
          btn("export", "export", "Download", "primary"),
      ) +
      row(btn("restart", "replay", "RotateCcw") + btn("library", "newOne", "LibraryBig")),
  );
  $(".trophy").append(postcard(completionArt));
  if (!completionArt) $(".trophy").insertAdjacentHTML("beforeend", sealMark());
}
function maker(prompt = "") {
  if (data.custom.length >= 12) {
    toast(T("limit"));
    return;
  }
  panel(
    T("create"),
    text("imageInfo") +
      '<div id="drop">' +
      icon("Frame", 37) +
      text("drop") +
      (!can("local.orient") && !can("camera.capture")
        ? ""
        : row(
            (can("local.orient") ? btn("openPhoto", "openPhoto", "Upload", "subtle") : "") +
              (can("camera.capture") ? btn("photo", "photo", "Photo", "subtle") : ""),
          )) +
      "</div>" +
      (can("images.generate")
        ? text("makeArt", "label") +
          '<div role="textbox" aria-label="' +
          esc(T("describe")) +
          '" aria-multiline="true" contenteditable="plaintext-only" id="idea" data-tip="' +
          esc(T("example")) +
          '">' +
          esc(prompt) +
          "</div>" +
          btn("generate", "generate", "WandSparkles", "primary")
        : host
          ? ""
          : text("preview")) +
      btn("library", "library", "LibraryBig", "plain"),
  );
}
async function receiveImage(src) {
  if (!src) return;
  const image = await loadImage(src);
  if (image.naturalWidth * image.naturalHeight > 50000000) throw Error("large");
  crop = { image, z: 1, x: 0, y: 0 };
  panel(
    T("imageReview"),
    '<canvas width="1280" height="960" id="crop"></canvas>' +
      text("pan") +
      row(
        tool("less", "zoomOut", "Minus") +
          tool("more", "zoomIn", "Plus") +
          btn("makerBack", "back", "ChevronLeft") +
          btn("placePhoto", "use", "Check", "primary"),
      ),
  );
  const c = $("#crop");
  let down;
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId);
    down = { x: e.clientX, y: e.clientY, oldX: crop.x, oldY: crop.y };
  };
  c.onpointermove = (e) => {
    if (down && c.hasPointerCapture(e.pointerId)) {
      crop.x = down.oldX + ((e.clientX - down.x) * c.width) / c.clientWidth;
      crop.y = down.oldY + ((e.clientY - down.y) * c.height) / c.clientHeight;
      drawCrop();
    }
  };
  c.onlostpointercapture = () => (down = null);
  drawCrop();
}
function drawCrop() {
  const c = $("#crop"),
    i = crop.image,
    scale = Math.max(c.width / i.width, c.height / i.height) * crop.z,
    w = i.width * scale,
    h = i.height * scale;
  crop.x = clamp(crop.x, (c.width - w) / 2, (w - c.width) / 2);
  crop.y = clamp(crop.y, (c.height - h) / 2, (h - c.height) / 2);
  const g = brush(c);
  g.fillStyle = "#faf7ed";
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(i, (c.width - w) / 2 + crop.x, (c.height - h) / 2 + crop.y, w, h);
  for (const name of ["more", "less"])
    $("[data-act=" + name + "]").setAttribute(
      "aria-disabled",
      String(name === "more" ? crop.z >= 3 : crop.z <= 1),
    );
}
async function importFile(file) {
  if (!file || busy || !editable() || blocked) return;
  if (file.size > 12000000 || !["image/png", "image/jpeg"].includes(file.type)) return toast(T("large"));
  try {
    const s = await new Promise((yes, no) => {
      let r = new FileReader();
      r.onload = () => yes(r.result);
      r.onerror = no;
      r.readAsDataURL(file);
    });
    await receiveImage(s);
  } catch (e) {
    noticeError(e);
  }
}
document.addEventListener("dragover", (e) => {
  e.preventDefault();
  $("#drop")?.classList.add("over");
});
document.addEventListener("dragleave", () => $("#drop")?.classList.remove("over"));
document.addEventListener("drop", (e) => {
  e.preventDefault();
  importFile(e.dataTransfer.files[0]);
});
document.addEventListener("paste", (e) => {
  if (e.clipboardData?.files.length) {
    e.preventDefault();
    importFile(e.clipboardData.files[0]);
  }
});
async function hostCall(fn) {
  if (busy) return;
  const controls = $("#layer");
  busy = true;
  controls.setAttribute("aria-busy", "true");
  toast(T("working"), 120000);
  try {
    const r = await fn();
    if ($("#notice").textContent === T("working")) toast("");
    return r;
  } finally {
    if ($("#notice").textContent === T("working")) toast("");
    busy = false;
    controls.removeAttribute("aria-busy");
  }
}
async function run(cmd, button) {
  if (!data || busy || drag) return;
  if (
    !ready() &&
    ![
      "library",
      "close",
      "work",
      "style",
      "level",
      "rotation",
      "begin",
      "delete",
      "remove",
      "make",
      "reload",
      "reloadAll",
      "recut",
      "again",
      "retry",
    ].includes(cmd.split(":")[0])
  )
    return toast(T("loading"));
  const [a, x] = cmd.split(":");
  if (
    !editable() &&
    ![
      "close",
      "peek",
      "zoom",
      "focus",
      "help",
      "cove",
      "reload",
      "reloadAll",
      "export",
      "library",
      "prefs",
      "piece",
      "review",
      "draft",
      "filter",
      "filterMenu",
      "next",
      "prev",
      "shuffle",
      "inspect",
      "flip",
    ].includes(a)
  )
    return toast(T("readOnly"));
  try {
    switch (a) {
      case "close":
        return closePanel();
      case "retry":
        blocked = false;
        closePanel();
        return flush();
      case "reload":
        return await refresh(true);
      case "reloadAll":
        return location.reload();
      case "library":
        return library();
      case "work":
        return optionsFor(parseID(x));
      case "archive":
        return archive();
      case "continue":
        proposal = copy(data.books[x]);
        return await begin();
      case "edit":
        return optionsFor(active().art);
      case "style":
        proposal.style = x;
        return proposalPanel();
      case "rotation":
        proposal.rot = !proposal.rot;
        return proposalPanel();
      case "level":
        proposal.level = +x;
        return proposalPanel();
      case "guide":
        data.guide = !data.guide;
        persist();
        boardDraw();
        return $("#pattern") ? proposalPanel() : settings();
      case "begin":
        return await begin();
      case "restart":
        proposal = copy(active());
        return askRestart();
      case "recut":
        return askRestart();
      case "again":
        completionArt = false;
        return await begin(true);
      case "sound":
        data.sound = !data.sound;
        clickWood();
        persist();
        chromeBar();
        if (hasModal()) settings();
        return;
      case "prefs":
        return settings();
      case "help":
        panel(T("controls"), text("help1") + text("help2") + text("help3") + btn("prefs", "back", "ChevronLeft"));
        return;
      case "lang":
        data.lang = x;
        persist();
        drawAll();
        settings();
        size();
        return;
      case "inspect":
        return inspectPiece();
      case "flip":
        return flipPiece();
      case "lamp":
      case "light": {
        const scenes = ["day", "amber", "moon"];
        data.light = x || scenes[(scenes.indexOf(data.light || "day") + 1) % scenes.length];
        persist();
        drawAll();
        if (hasModal()) settings();
        else toast(T(data.light), 950);
        return;
      }
      case "frame":
        data.frame = x;
        persist();
        drawAll();
        settings();
        return;
      case "piece":
        highlight(+x);
        face.focus({ preventScroll: true });
        return;
      case "zoom":
        return magnify(zoom === 1 ? 2 : 1, view.hint >= 0 ? chooseOne() : null);
      case "focus":
        return setFocus(!focus);
      case "peek":
        view.peek = !view.peek;
        chromeBar();
        boardDraw();
        return;
      case "turn":
        return turn();
      case "undo":
        return travel(true);
      case "redo":
        return travel(false);
      case "hint":
        return playHint();
      case "next":
      case "prev":
        page += a === "next" ? 1 : -1;
        break;
      case "filterMenu":
        return panel(T("loose"), '<div class="options">' + filters() + "</div>");
      case "filter":
        if (hasModal()) closePanel();
        filter = x;
        page = 0;
        break;
      case "shuffle":
        order = mix(order);
        page = 0;
        selection = -1;
        clickWood(4);
        break;
      case "delete":
        panel(
          T("removeQ"),
          text("removeInfo") + row(btn("close", "cancel") + btn("remove", "remove", "Trash2", "primary")),
        );
        return;
      case "remove":
        return await removeArt(proposal.art);
      case "cove":
        return share();
      case "draft":
        await hostCall(() => host.chat.addToDraft(puzzleText()));
        closePanel();
        toast(T("copied"));
        return;
      case "review":
        closePanel();
        return await hostCall(() => host.ui.reviewContext());
      case "export":
        return await hostCall(exportBoard);
      case "artOnly":
        completionArt = !completionArt;
        return celebrate();
      case "make":
      case "makerBack":
        return maker();
      case "less":
      case "more":
        crop.z = clamp(crop.z + (a === "less" ? -0.25 : 0.25), 1, 3);
        return drawCrop();
      case "placePhoto": {
        const file = await hostCall(() => storePicture($("#crop").toDataURL("image/jpeg", 0.92)));
        crop = null;
        await persist();
        if (!blocked) {
          optionsFor(file);
          toast(T("stored"));
        }
        return;
      }
      case "openPhoto":
        return await hostCall(async () => receiveImage((await host.local.orient())?.dataUrl));
      case "photo":
        return await hostCall(async () =>
          receiveImage((await host.camera.capture({ count: 1 }))?.photos[0]?.dataUrl),
        );
      case "generate": {
        const idea = $("#idea").innerText.trim();
        if (!idea) return toast(T("required"));
        return await hostCall(async () =>
          receiveImage(
            (
              await host.images.generate({
                prompt:
                  idea.slice(0, 480) +
                  ". Fine art illustration, rich color, detailed gouache and carved ink texture. Landscape canvas, no text.",
              })
            )?.dataUrl,
          ),
        );
      }
      default:
        return;
    }
    view = {};
    drawAll();
    motion($("#rack"), [{ opacity: 0.55 }, { opacity: 1 }], 185);
  } catch (e) {
    noticeError(e);
  }
}
startWorkshop();
