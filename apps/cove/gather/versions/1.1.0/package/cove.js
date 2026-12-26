"use strict";
// Document reviews always return to the editable staging sheet. No file or browser
// metadata is persisted, and a cancelled review leaves the existing text alone.
function tableInput(cells) {
  if (!Array.isArray(cells) || !cells.length)
    throw Error("No cells found. Try a clearer image or paste the list.");
  const rows = new Map();
  let width = 0;
  for (const cell of cells) {
    const { row, column, text, rowSpan = 1, columnSpan = 1 } = cell;
    if (
      !Number.isInteger(row) ||
      !Number.isInteger(column) ||
      row < 0 ||
      row > 240 ||
      column < 0 ||
      column >= 32 ||
      typeof text !== "string" ||
      rowSpan !== 1 ||
      columnSpan !== 1
    )
      throw Error("Use a simple table without merged cells, up to 240 guests and 32 columns.");
    if (!rows.has(row)) rows.set(row, new Map());
    if (rows.get(row).has(column)) throw Error("Two cells overlap. Review the original table.");
    rows.get(row).set(column, text.replace(/[\r\n]+/g, " ").trim());
    width = Math.max(width, column + 1);
  }
  const lines = [...rows]
    .sort(([a], [b]) => a - b)
    .map(([, r]) => Array.from({ length: width }, (_, i) => r.get(i) || ""));
  return lines
    .filter((l) => l.some(Boolean))
    .map(csvLine)
    .join("\n");
}
function importSources() {
  if (!host) return [];
  const available = [];
  if (!ctx().phone && can("local.table"))
    available.push(["scan", "Table scan", "Table", "Read cells from a photo or a PDF page"]);
  if (!ctx().phone && can("images.extractText"))
    available.push(["ocr", "Read text", "Scan", "Extract a list from an image or PDF"]);
  if (ctx().surface === "panel" && can("browser.requestSession"))
    available.push(["webpick", "Pick in browser", "Globe", "Select rows from the active tab"]);
  return available;
}
async function stagedInput(action) {
  if (action === "scan") {
    const answer = await host.local.table({ readText: true });
    return answer ? tableInput(answer.cells) : null;
  }
  if (action === "ocr") {
    const response = await host.images.extractText();
    return response?.text ?? null;
  }
  if (action === "webpick") {
    const session = await host.browser.requestSession({
      purpose: "Select rows for the guest list. Gather will show them before adding anyone.",
    });
    if (!session) return null;
    try {
      const picked = await session.pick();
      if (!picked) return null;
      if (!validTable(picked) || picked.rows.some((r) => r.includes(null)))
        throw Error("Confirm missing cells and choose up to 240 guests.");
      return [picked.headers, ...picked.rows].map(csvLine).join("\n");
    } finally {
      await session.close().catch(() => {});
    }
  }
  const file = await host.files.open();
  return file?.text ?? null;
}
async function collectInput(action) {
  const sheet = phase,
    box = $("#paste");
  if (!box || box.dataset.busy) return;
  box.dataset.busy = "yes";
  const buttons = $$("#popup button:not([data-do=close])");
  const locked = box.contentEditable;
  box.contentEditable = "false";
  buttons.forEach((btn) => (btn.disabled = true));
  $("#input-note").textContent = "Review in Cove. Close to discard the result.";
  try {
    const text = await stagedInput(action);
    if (phase !== sheet) return;
    if (text == null) {
      $("#input-note").textContent = "Cancelled. The list is unchanged.";
      return;
    }
    if (!text.trim()) throw Error("No names found. Choose a different source.");
    if (text.length > 160000) throw Error("Choose a smaller list with up to 240 guests.");
    box.textContent = text;
    $("#input-note").textContent = "Check the names and columns below. Use one person per line.";
    return true;
  } catch (e) {
    if (phase !== sheet) return;
    $("#input-note").textContent = /^(Choose|No names|Confirm|Use a simple|Two cells|No cells)/.test(
      e.message,
    )
      ? e.message
      : "Could not read this source. Check permissions and local models in Cove, or paste the list.";
  } finally {
    if (phase === sheet) {
      delete box.dataset.busy;
      box.contentEditable = locked;
      buttons.forEach((btn) => (btn.disabled = false));
    }
  }
}
// A schematic, constructed using only indexed geometry. No table name, theme
// artwork, event title, meal, guest label or editable text is drawn.
function occupancyImage(plan, limits) {
  if (!limits || !plan.tables.length) return "";
  const side = Math.min(limits.maxSide, 640);
  if (!(side >= 160)) return "";
  const k = side / Math.max(plan.w, plan.h);
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(plan.w * k);
  canvas.height = Math.ceil(plan.h * k);
  const c = canvas.getContext("2d");
  c.scale(k, k);
  c.fillStyle = "#f6f0e4";
  c.fillRect(0, 0, plan.w, plan.h);
  for (const [i, t] of plan.tables.entries()) {
    c.save();
    c.translate(t.x, t.y);
    c.rotate((t.angle * Math.PI) / 180);
    const [w, h] = sizes(t);
    const ink = t.seats.every(Boolean) ? "#742a42" : "#396556";
    for (const [j, [x, y]] of chairs(t).entries())
      circle(c, x, y, 14, t.seats[j] ? ink : "#fffdf8", ink, 2);
    if (t.kind === "round") circle(c, 0, 0, w / 2, ink);
    else rect(c, 0, 0, w, h, 9, ink);
    c.rotate((-t.angle * Math.PI) / 180);
    letter(c, pad(i + 1), 0, 0, "600 38px GatherText", "#fffef5");
    c.restore();
  }
  for (const kind of ["image/png", "image/webp"]) {
    const url = canvas.toDataURL(kind, 0.77);
    if (url.length <= limits.totalURLBytes && url.split(",")[1].length * 0.75 <= limits.maxBytes)
      return url;
  }
  return "";
}
function reviewedPlan() {
  const item = {
    label: "Seating overview",
    detail: I.going.length + " guests · " + p.tables.length + " tables",
    content: summary(p),
  };
  const image = occupancyImage(p, host?.actions?.thumbnailLimits);
  if (image) item.thumbnail = image;
  return { items: [item] };
}
function hostDesk() {
  const pending = I.going.filter((g) => g.rsvp === "Pending").length;
  const metrics = [
    ["Unseated", I.left.length, "waiting"],
    ["Pending", pending, "pending"],
    ["Warnings", issues(p).length, "info"],
  ];
  const intake = allowed() ? importSources() : [];
  const ai = can("ai.generateLocal") || can("ai.generate");
  const privacy =
    "Counts and numbered tables only. Guest names, meal notes and private seating rules stay here.";
  modal(
    "Host desk",
    '<div class="desk-summary"><div class="sprig"></div><h2 class="clip">' +
      esc(p.name) +
      '</h2><div class="desk-stats">' +
      metrics
        .map(([label, n, key]) => btn(key, "<b>" + n + "</b><small>" + label + "</small>", "", ""))
        .join("") +
      "</div></div>" +
      (ai
        ? choice(
            "briefing",
            "BookOpen",
            "Prepare a host briefing",
            "Review the numbers before using a model",
          )
        : "") +
      choice(
        "brief",
        "MessageCircle",
        can("chat.addToDraft") ? "Prepare a question for Chat" : "Export a seating summary",
        privacy,
      ) +
      (can("ui.reviewContext")
        ? choice("review", "Map", "Review seating in Cove", "Choose an anonymous overview to attach")
        : "") +
      (allowed()
        ? choice(
            "ai",
            "Link",
            ai ? "Describe seating rules" : "Set seating rules",
            "Keep groups together or apart",
          )
        : "") +
      (intake.length
        ? '<div class="eyebrow">IMPORT WITH COVE</div>' +
          intake.map(([key, name, symbol, info]) => choice(key, symbol, name, info)).join("")
        : "") +
      (can("ui.openChromeSetup")
        ? choice("setup", "Globe", "Connect the browser extension", "Open setup in Cove")
        : "") +
      (!host
        ? explain(
            "Open the installed app for local document reading, model briefings and Chat. The seating planner works offline.",
          )
        : ""),
    btn("close", "Done", "", "btn push"),
    async (k) => {
      if (k === "review" || k === "setup") {
        try {
          const r = await (k === "review" ? host.ui.reviewContext() : host.ui.openChromeSetup());
          if (r?.ok) close();
        } catch {
          say("Open this tool from the installed Cove app.");
        }
        return;
      }
      if (k === "briefing") return composeBrief();
      if (k === "brief") return brief();
      if (k === "ai") return ai ? describe() : ruleSheet();
      if (k === "info") return warnings();
      if (intake.some((item) => item[0] === k)) {
        importSheet();
        return collectInput(k);
      }
      if (k === "pending" || k === "waiting") {
        close();
        view = k === "waiting" ? "floor" : "book";
        reset();
        tab = k === "waiting" ? "left" : "Pending";
        drawer = k === "waiting" && small();
        draw();
      }
    },
    525,
  );
  stemArt($(".desk-summary .sprig"));
}
function composeBrief() {
  const local = can("ai.generateLocal"),
    remote = can("ai.generate");
  const totals =
    summary(p) +
    "\n" +
    I.left.length +
    " unseated · " +
    I.going.filter((g) => g.rsvp === "Pending").length +
    " replies pending";
  let useDevice = local;
  function askModel() {
    modal(
      "Host briefing",
      explain(
        "Only the figures below will go to the model. It will draft a checklist for the host and the arrival desk.",
      ) +
        '<div class="flag brief-totals">' +
        esc(totals) +
        "</div>" +
        (local && remote
          ? options("engine", ["On device", "Selected model"], useDevice ? "On device" : "Selected model")
          : "") +
        '<small id="where"></small>',
      btn("back", "Back", "ArrowLeft") + btn("run", "Prepare briefing", "BookOpen", "btn solid push"),
      async (k, v) => {
        if (k === "back") return hostDesk();
        if (k === "engine") {
          useDevice = v === "0";
          toggle("engine", v);
          locate();
          return;
        }
        if (k !== "run") return;
        const token = phase;
        $$("#popup button:not([data-do=close])").forEach((b) => (b.disabled = true));
        $("#where").textContent = "Drafting the checklist…";
        closeHook = () => host.ai.cancel().catch(() => {});
        try {
          const prompt =
            "Write a concise reception briefing in English, up to six short action items. Address seating capacity, unresolved replies and check-in. Only use these counts. Table labels are anonymous indices. Do not invent guest information, constraints, timing or venue details.\n" +
            totals;
          const response = await (useDevice ? host.ai.generateLocal(prompt) : host.ai.generate(prompt));
          if (token !== phase) return;
          closeHook = null;
          if (typeof response !== "string" || !response.trim()) throw Error();
          modal(
            "Host briefing",
            explain(
              "Check the draft against the plan. You can edit it before saving or adding it to Chat.",
            ) + field("host-notes", "Checklist", response.trim(), "", true),
            btn("revise", "Back", "ArrowLeft") +
              (can("files.save") ? btn("export", "Save text", "Download") : "") +
              (can("chat.addToDraft")
                ? btn("draft", "Add to draft", "MessageCircle", "btn solid push")
                : ""),
            async (key) => {
              if (key === "revise") return askModel();
              const text = val("host-notes");
              if (!text) return say("Enter a checklist first.");
              if (key === "export") return saveText("Gather-briefing.txt", text);
              if (key === "draft") {
                if ((await host.chat.addToDraft(text))?.ok) {
                  close();
                  say("Added to your draft in Chat.");
                }
              }
            },
          );
        } catch {
          if (token === phase) {
            closeHook = null;
            askModel();
            say("The briefing is unavailable. Check model access or export a seating summary.");
          }
        }
      },
    );
    function locate() {
      $("#where").textContent = useDevice
        ? "Use a model installed on this Mac."
        : "The selected model may run remotely.";
    }
    locate();
  }
  askModel();
}
