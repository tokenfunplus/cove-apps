import {
  makeMap,
  modelMap,
  editMap,
  groupingPrompt,
  recommendedMode,
  selection,
  evidence,
  subgroups,
  record,
  sample,
  readPanelMap,
  MAX_TEXT,
} from "./maps.js";
import { drawNetwork } from "./network.js";
import { $, words, button, element, langLabel, stationCode } from "./words.js";
let lang = "en",
  map = sample(lang),
  kind = "sample",
  mapID = null,
  revision = 0,
  route = 0,
  stop = 0,
  editing = false,
  manualMode = null,
  editPart = "idea",
  sourceURL = "",
  modelWorking = false,
  modelCanceled = false,
  busy = false,
  ready = false,
  offset = 0;
const t = (k) => words(lang, k);
const can = (m) => ready && cove.supports?.(m);
const frozen = () => kind === "answerSnapshot" || kind === "sharedSnapshot";
const say = (id, key) => {
  $(id).textContent = key ? t(key) : "";
};
function controls() {
  $("cancelAI").hidden = !modelWorking || !can("ai.cancel");
  $("build").disabled = busy || !ready;
  $("structureMode").disabled = busy;
  $("topicsMode").disabled = busy || !can("ai.generate");
  $("read").disabled = busy;
  $("nestedMode").disabled = busy;
  for (const id of [
    "new",
    "source",
    "library",
    "language",
    "draft",
    "editBranch",
    "editIdea",
  ])
    $(id).disabled = !ready || busy;
  $("keep").disabled = !ready || busy || kind === "stored";
  for (const id of ["source", "editBranch", "editIdea", "new", "library"])
    $(id).hidden = frozen();
  $("inputText").readOnly = busy;
  $("inputTitle").readOnly = busy;
  $("inputUrl").readOnly = busy;

  $("urlToggle").hidden = !can("web.readPage");
  $("draft").hidden = !can("chat.addToDraft");
}
function labels() {
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  $("language").textContent = langLabel(lang);
  for (const [id, key] of Object.entries({
    library: "library",
    new: "new",
    source: "sourceEdit",
    draft: "draft",
    boardLabel: "board",
    legend: "legend",
    quoteLabel: "quote",
    shelfTitle: "library",
    titleLabel: "titleLabel",
    passageLabel: "passage",
    urlToggle: "url",
    urlLabel: "urlLabel",
    read: "read",
    build: "build",
    methodTitle: "method",
    nestedName: "nestedName",
    subtopicLabel: "subtopicName",
    subtopicHelp: "subtopicHelp",
    structureName: "structure",
    topicsName: "topics",
    structureHelp: "structureHelp",
    topicsHelp: can("ai.generate") ? "topicsHelp" : "aiUnavailable",
    editBranch: "editBranch",
    editIdea: "editIdea",
    originalLabel: "quote",
    cancelEdit: "cancelEdit",
    applyEdit: "applyEdit",
    cancelAI: "cancelAI",
    older: "older",
    newer: "newer",
  }))
    say(id, key);
  for (const b of document.querySelectorAll(".close[data-close]"))
    b.setAttribute("aria-label", t("close"));
  for (const id of ["prev", "next"]) $(id).setAttribute("aria-label", t(id));
  $("inputText").placeholder = t("placeholder");
}
function showPoint() {
  const current = map.routes[route],
    active = current.stops[stop];
  $("routeNo").textContent =
    t("route") +
    " " +
    String(route + 1).padStart(2, "0") +
    " / " +
    String(map.routes.length).padStart(2, "0");
  $("inspector").dataset.tone = route % 3;
  $("routeName").textContent = current.name;
  $("routeName").title = current.name;
  $("sourceCode").textContent = stationCode(route, stop);
  $("quote").textContent = active.quote;
  $("quote").scrollTop = 0;
  $("stoplist").replaceChildren(
    ...subgroups(current.stops).flatMap(({ name, entries }) => [
      ...(name ? [element("div", "subheading", name)] : []),
      ...entries.map(({ stop: idea, index: j }) => {
        const b = button(idea.label, () => pick(route, j, "stop"), "stop");
        b.replaceChildren(
          element("span", "station-code", stationCode(route, j)),
          element("span", "stop-name", idea.label),
        );
        b.dataset.stop = j;
        b.title = idea.label;
        b.setAttribute("aria-pressed", String(j === stop));
        return b;
      }),
    ]),
  );
  for (const p of document.querySelectorAll("[data-track]")) {
    const highlighted = p.classList.toggle(
      "active",
      Number(p.dataset.track) === route &&
        (p.dataset.terminal === undefined ||
          Number(p.dataset.terminal) === stop) &&
        (!p.dataset.subtopic || p.dataset.subtopic === active.subtopic),
    );
    if (highlighted) p.parentNode.append(p);
  }
  for (const b of document.querySelectorAll("[data-route]")) {
    const selected = Number(b.dataset.route) === route;
    b.classList.toggle("current", selected);
    b.setAttribute("aria-pressed", String(selected));
  }
  for (const b of $("network").querySelectorAll("[data-subnode]"))
    b.setAttribute(
      "aria-pressed",
      String(
        Number(b.dataset.subnode) === route &&
          b.dataset.subtopic === active.subtopic,
      ),
    );
  for (const b of document.querySelectorAll("[data-point]"))
    b.setAttribute(
      "aria-pressed",
      String(b.dataset.point === route + "-" + stop),
    );
  for (const b of document.querySelectorAll("[data-mini]"))
    b.setAttribute("aria-pressed", String(Number(b.dataset.mini) === route));
  $("prev").disabled = map.routes.length < 2;
  $("next").disabled = map.routes.length < 2;
}
function pick(i, j, where) {
  route = i;
  stop = j;
  showPoint();
  if (where === "stop")
    document
      .querySelector('[data-stop="' + j + '"]')
      .focus({ preventScroll: true });
}
function render() {
  labels();
  say("mapKind", kind);
  say("keep", frozen() ? "copyMap" : kind === "stored" ? "saved" : "keep");
  $("title").textContent = map.title;
  const sourceName =
    map.byline ||
    (map.url
      ? new URL(map.url).hostname
      : frozen()
        ? t("snapshotSource")
        : t("from"));
  $("origin").textContent = map.method
    ? sourceName + " · " + t(map.method)
    : sourceName;
  const ideas = map.routes.reduce(
    (total, branch) => total + branch.stops.length,
    0,
  );
  if (map.evidenceCount > ideas)
    $("origin").textContent +=
      " · " +
      t("coverage")
        .replace("{used}", ideas)
        .replace("{total}", map.evidenceCount);
  $("count").textContent =
    map.routes.length + " " + t("routes") + " · " + ideas + " " + t("stops");
  $("stoplist").style.setProperty(
    "--stop-rows",
    Math.max(...map.routes.map((branch) => branch.stops.length)),
  );
  $("stoplist").style.setProperty(
    "--sub-rows",
    Math.max(
      ...map.routes.map(
        (branch) =>
          subgroups(branch.stops).filter((group) => group.name).length,
      ),
    ),
  );
  drawNetwork($("network"), map, lang, pick);
  showPoint();
  controls();
}
function load(value, type, id = null, rev = 0) {
  map = value;
  kind = type;
  mapID = id;
  revision = rev;
  route = 0;
  stop = 0;
  render();
}
function wrap(index, length) {
  return (index + length) % length;
}
$("prev").onclick = () => pick(wrap(route - 1, map.routes.length), 0);
$("next").onclick = () => pick(wrap(route + 1, map.routes.length), 0);
$("network").onkeydown = (e) => {
  if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key))
    return;
  const b = e.target.closest("button");
  if (!b) return;
  e.preventDefault();
  const [i, j] = b.dataset.point
    ? b.dataset.point.split("-").map(Number)
    : [
        Number(b.dataset.route ?? b.dataset.mini ?? b.dataset.subnode),
        Number(b.dataset.first || 0),
      ];
  const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
  const r =
    e.key === "ArrowDown" || e.key === "ArrowUp"
      ? wrap(i + step, map.routes.length)
      : i;
  const s = r === i ? wrap(j + step, map.routes[r].stops.length) : 0;
  pick(r, s);
  const next = document.querySelector(
    b.dataset.mini !== undefined
      ? '[data-mini="' + r + '"]'
      : '[data-point="' + r + "-" + s + '"]',
  );
  next.focus({ preventScroll: true });
  next.scrollIntoView({ block: "nearest", inline: "nearest" });
};
$("stoplist").onkeydown = (e) => {
  if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
  e.preventDefault();
  const buttons = [...$("stoplist").querySelectorAll("[data-stop]")];
  const i = buttons.findIndex((button) => Number(button.dataset.stop) === stop);
  pick(
    route,
    Number(
      buttons[wrap(i + (e.key === "ArrowDown" ? 1 : -1), buttons.length)]
        .dataset.stop,
    ),
    "stop",
  );
};
async function pref(key, value) {
  await cove.sql.execute(
    "INSERT OR REPLACE INTO prefs (key,value) VALUES (?,?)",
    [key, value],
  );
}
$("language").onclick = async () => {
  if (busy) return;
  busy = true;
  controls();
  const next = lang === "en" ? "zh" : "en";
  try {
    await pref("lang", next);
    lang = next;
    if (kind === "sample") map = sample(lang);
    say("status", "");
    render();
  } catch {
    say("status", "error");
  } finally {
    busy = false;
    controls();
    $("language").focus({ preventScroll: true });
  }
};
$("records").onkeydown = (e) => {
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
  const buttons = [...$("records").querySelectorAll("button")],
    i = buttons.indexOf(document.activeElement);
  if (i < 0) return;
  e.preventDefault();
  const n =
    e.key === "Home"
      ? 0
      : e.key === "End"
        ? buttons.length - 1
        : wrap(i + (e.key === "ArrowDown" ? 1 : -1), buttons.length);
  buttons[n].focus();
};
const consent = async () =>
  kind !== "preview" ||
  (await cove.ui.confirm({ title: t("discard"), message: t("discardBody") }))
    .confirmed;
function count() {
  const text = $("inputText").value;
  const useAI =
    can("ai.generate") && (manualMode || recommendedMode(text)) === "topics";
  $("topicsMode").checked = useAI;
  $("structureMode").checked = !useAI;
  explainNesting();
  $("length").textContent =
    $("inputText").value.length.toLocaleString(lang) + " / 12,000";
}
function explainNesting() {
  say("nestedHelp", $("topicsMode").checked ? "nestedAI" : "nestedStructure");
}
function editor(edit) {
  editing = edit;
  $("nestedMode").checked =
    edit &&
    map.routes.some((branch) => branch.stops.some((stop) => stop.subtopic));
  manualMode = edit ? map.method || null : null;
  sourceURL = edit ? map.url : "";
  $("inputUrl").value = sourceURL;
  $("urlbox").hidden = !sourceURL;
  $("inputTitle").value = edit ? map.title : "";
  $("inputText").value = edit ? map.text : "";
  say("editorTitle", edit ? "editTitle" : "newTitle");
  say("editStatus", edit && map.customized ? "rebuild" : "");
  count();
  $("editor").showModal();
  $("inputText").focus();
}
$("method").onchange = (event) => {
  manualMode = event.target.value;
  explainNesting();
  say("editStatus", "");
};
$("new").onclick = () => editor(false);
$("source").onclick = () => editor(true);
$("inputText").oninput = count;
$("inputUrl").oninput = () => {
  sourceURL = "";
};
$("urlToggle").onclick = () => {
  $("urlbox").hidden = !$("urlbox").hidden;
  if (!$("urlbox").hidden) $("inputUrl").focus();
};
for (const b of document.querySelectorAll("[data-close]"))
  b.onclick = () => {
    if (!busy) $(b.dataset.close).close();
  };
$("editor").addEventListener("cancel", (e) => {
  if (busy) e.preventDefault();
});
$("read").onclick = async () => {
  if (busy) return;
  let url;
  try {
    url = selection({ text: "x", url: $("inputUrl").value.trim() }).url;
    if (!url) throw Error();
  } catch {
    say("editStatus", "invalidUrl");
    return;
  }
  busy = true;
  controls();
  say("editStatus", "reading");
  try {
    const page = await cove.web.readPage({ url });
    if (!page) {
      say("editStatus", "cancelled");
      return;
    }
    $("inputText").value = page.text;
    $("inputTitle").value = page.title;
    sourceURL = page.url;
    $("inputUrl").value = sourceURL;
    count();
    say("editStatus", page.text.length > MAX_TEXT ? "readLong" : "readDone");
    $("inputText").focus();
  } catch {
    say("editStatus", "error");
  } finally {
    busy = false;
    controls();
  }
};
async function build(ai) {
  if (busy) return;
  let input;
  try {
    input = selection({
      title: $("inputTitle").value,
      text: $("inputText").value,
      url: sourceURL,
    });
  } catch {
    say("editStatus", "invalid");
    $("inputText").focus();
    return;
  }
  const nested = $("nestedMode").checked;
  busy = true;
  controls();
  try {
    if (!editing && !(await consent())) return;
    let next;
    if (ai) {
      modelWorking = true;
      modelCanceled = false;
      controls();
      say("editStatus", "aiBusy");
      const rows = evidence(input.text);
      const prompt = groupingPrompt(rows, nested);
      let result;
      try {
        result = await cove.ai.generate(prompt);
      } catch {
        say("editStatus", modelCanceled ? "cancelled" : "aiError");
        return;
      }
      if (modelCanceled) {
        say("editStatus", "cancelled");
        return;
      }
      try {
        next = modelMap(input, rows, result, nested);
      } catch {
        say("editStatus", nested ? "nestedFormat" : "aiFormat");
        return;
      }
    } else next = makeMap(input, nested);
    next.method = ai ? "topics" : "structure";
    $("editor").close();
    load(next, "preview", editing ? mapID : null, editing ? revision : 0);
    say("status", "review");
    $("keep").disabled = false;
    $("keep").focus({ preventScroll: true });
  } catch {
    say("editStatus", "error");
  } finally {
    busy = false;
    modelWorking = false;
    controls();
    if ($("editor").open) $("inputText").focus({ preventScroll: true });
  }
}
$("cancelAI").onclick = async () => {
  if (!modelWorking || modelCanceled) return;
  modelCanceled = true;
  try {
    await cove.ai.cancel();
  } catch {
    say("editStatus", "error");
  }
};
$("build").onclick = () => build($("topicsMode").checked && can("ai.generate"));

function editNotice() {
  const movingLast =
    editPart === "idea" &&
    Number($("destination").value) !== route &&
    map.routes[route].stops.length === 1;
  say("nodeStatus", movingLast ? "emptyBranch" : "");
}
function openMapEdit(part) {
  if (busy) return;
  editPart = part;
  const isIdea = part === "idea",
    branch = map.routes[route];
  say("mapEditorTitle", isIdea ? "editIdea" : "editBranch");
  say("nameLabel", isIdea ? "ideaName" : "branchName");
  say("destinationLabel", isIdea ? "target" : "position");
  $("nodeName").value = isIdea ? branch.stops[stop].label : branch.name;
  $("destination").replaceChildren(
    ...map.routes.map((r, i) => new Option(i + 1 + " · " + r.name, String(i))),
  );
  $("destination").value = String(route);
  $("destination").disabled = map.routes.length === 1;
  $("subtopicEdit").hidden = !isIdea;
  $("subtopicName").value = isIdea ? branch.stops[stop].subtopic || "" : "";
  $("editEvidence").hidden = !isIdea;
  $("editQuote").textContent = isIdea ? branch.stops[stop].quote : "";
  editNotice();
  $("mapEditor").showModal();
  $("nodeName").focus();
  $("nodeName").select();
}
$("editBranch").onclick = () => openMapEdit("branch");
$("editIdea").onclick = () => openMapEdit("idea");
$("destination").onchange = editNotice;
for (const id of ["nodeName", "subtopicName"])
  $(id).onkeydown = (event) => {
    if (event.key === "Enter" && !event.isComposing) {
      event.preventDefault();
      $("applyEdit").click();
    }
  };
$("applyEdit").onclick = () => {
  const name = $("nodeName").value.trim(),
    destination = Number($("destination").value);
  const original =
    editPart === "idea"
      ? map.routes[route].stops[stop].label
      : map.routes[route].name;
  const subtopic =
    editPart === "idea" ? $("subtopicName").value.trim() : undefined;
  const previous = map.routes[route].stops[stop].subtopic || "";
  if (
    name !== original ||
    destination !== route ||
    (subtopic !== undefined && subtopic !== previous)
  ) {
    try {
      const updated = editMap(map, {
        part: editPart,
        route,
        stop,
        destination,
        name,
        subtopic,
      });
      map = updated.map;
      map.customized = true;
      route = updated.route;
      stop = updated.stop;
      kind = "preview";
      render();
      say("status", "applied");
    } catch (error) {
      say(
        "nodeStatus",
        ["shareLimit", "invalidSubtopic"].includes(error.message)
          ? error.message
          : "invalidName",
      );
      if (error.message === "invalidName") $("nodeName").focus();
      return;
    }
  }
  $("mapEditor").close();
  $(editPart === "idea" ? "editIdea" : "editBranch").focus({
    preventScroll: true,
  });
};
$("keep").onclick = async () => {
  if (busy || kind === "stored") return;
  const creatingCopy = frozen();
  busy = true;
  controls();
  const id = mapID || crypto.randomUUID(),
    now = Date.now();
  try {
    if (mapID) {
      const result = await cove.sql.execute(
        "UPDATE maps SET title=?,body=?,updated=?,revision=revision+1 WHERE id=? AND revision=?",
        [map.title, JSON.stringify(map), now, id, revision],
      );
      if (result.changes !== 1) {
        mapID = null;
        revision = 0;
        say("status", "conflict");
        return;
      }
    } else
      await cove.sql.execute(
        "INSERT INTO maps (id,title,body,updated,revision) VALUES (?,?,?,?,1)",
        [id, map.title, JSON.stringify(map), now],
      );
    mapID = id;
    revision++;
    kind = "stored";
    render();
    say("status", creatingCopy ? "copyCreated" : "saveOk");
    await pref("last", id);
  } catch {
    say("status", "error");
  } finally {
    busy = false;
    controls();
    if (creatingCopy && kind === "stored")
      $("editIdea").focus({ preventScroll: true });
  }
};
$("draft").onclick = async () => {
  if (busy) return;
  busy = true;
  controls();
  const r = map.routes[route],
    s = r.stops[stop];
  try {
    await cove.chat.addToDraft(
      map.title +
        " / " +
        r.name +
        " / " +
        s.label +
        "\n“" +
        s.quote +
        "”" +
        (map.url ? "\n" + map.url : ""),
    );
    say("status", "draftOk");
  } catch {
    say("status", "error");
  } finally {
    busy = false;
    controls();
  }
};
async function openSaved(id) {
  const [row] = await cove.sql.query(
    "SELECT body,revision FROM maps WHERE id=?",
    [id],
  );
  if (!row) return;
  const next = JSON.parse(row.body);
  load(next, "stored", id, Number(row.revision));
  say("status", "");
}
async function shelf(start) {
  try {
    const rows = await cove.sql.query(
      "SELECT id,title FROM maps ORDER BY updated DESC,id LIMIT 11 OFFSET ?",
      [start],
    );
    offset = start;
    $("records").replaceChildren(
      ...rows.slice(0, 10).map((row) =>
        button(
          row.title,
          async () => {
            try {
              if (!(await consent())) return;
              await openSaved(row.id);
              await pref("last", row.id);
              $("shelf").close();
            } catch {
              say("status", "error");
            }
          },
          "record",
        ),
      ),
    );
    if (!rows.length) $("records").textContent = t("empty");
    $("older").hidden = rows.length <= 10;
    $("newer").hidden = !offset;
    if (!$("shelf").open) $("shelf").showModal();
    $("records").querySelector("button")?.focus();
  } catch {
    say("status", "error");
  }
}
$("library").onclick = () => shelf(0);
$("older").onclick = () => shelf(offset + 10);
$("newer").onclick = () => shelf(Math.max(0, offset - 10));
render();
try {
  await cove.ready;
  const sync = (ctx) => {
    document.body.dataset.surface = ctx.surface;
  };
  sync(cove.ui.getContext());
  cove.ui.onContextChange(sync);
  await cove.sql.migrate([
    [
      {
        sql: "CREATE TABLE maps (id TEXT PRIMARY KEY,title TEXT NOT NULL, body TEXT NOT NULL,updated INTEGER NOT NULL,revision INTEGER NOT NULL)",
      },
      { sql: "CREATE TABLE prefs (key TEXT PRIMARY KEY,value TEXT NOT NULL)" },
    ],
  ]);
  const prefs = Object.fromEntries(
    (await cove.sql.query("SELECT key,value FROM prefs")).map((r) => [
      r.key,
      r.value,
    ]),
  );
  lang = prefs.lang === "zh" ? "zh" : "en";
  map = sample(lang);
  const ctx = cove.ui.getContext();
  const snapshot = ctx.surface === "panel" && readPanelMap(ctx.mindMap);
  if (snapshot) {
    map = snapshot.map;
    kind = snapshot.kind;
    route = snapshot.route;
    stop = snapshot.stop;
  } else if (prefs.last) await openSaved(prefs.last);
  cove.actions.register("map.branches", async () => ({
    items: map.routes.map((_, i) => record(map, i, lang)),
  }));
  ready = true;
  render();
} catch {
  say("status", "startup");
}
