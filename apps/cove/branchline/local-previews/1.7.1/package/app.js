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
import { addIdea, findIdeas, markdownOutline, removeBranch, removeIdea, unusedQuotes } from "./library.js";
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
let history = [], cleanMap, sourceChoices = [], folded = false, overview = false;
let shelfQuery = "", shelfRequest = 0;
const t = (k) => words(lang, k);
const can = (m) => ready && cove.supports?.(m);
const chromeModel = () => can("ai.generateLocal") && !can("web.readPage");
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
  $("undo").disabled = !ready || busy || !history.length;
  $("undo").hidden = frozen() || kind === "sample";
  $("find").disabled = !ready || busy;
  $("overview").disabled = !ready || busy;
  $("download").disabled = !ready || busy;
  $("addIdea").disabled = !ready || busy;
  $("moveGroup").disabled = !ready || busy;
  $("moveGroup").hidden = frozen() || kind === "sample" || !map.routes[route].stops[stop].subtopic;
  $("removeIdea").disabled = !ready || busy || (map.routes.length === 1 && map.routes[0].stops.length === 1);
  $("addIdea").hidden = $("removeIdea").hidden = frozen() || kind === "sample";
  $("saveMarkdown").hidden = !can("files.save");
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
  $("language").textContent = lang === "zh" ? "English" : "中文";
  $("language").setAttribute("aria-label", langLabel(lang));
  $("language").title = langLabel(lang);
  $("library").setAttribute("aria-label", t("shelfTitle"));
  for (const [id, key] of Object.entries({
    library: "library",
    new: "paste",
    source: "sourceEdit",
    draft: "draft",
    boardLabel: "board",
    legend: "legend",
    quoteLabel: "quote",
    shelfTitle: "shelfTitle",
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
    find: "find", findTitle: "find", findLabel: "findLabel",
    download: "exportMap", exportTitle: "exportMap", exportLabel: "exportLabel",
    selectMarkdown: "selectMarkdown", saveMarkdown: "saveMarkdown", undo: "undo",
    addIdea: "addIdea", addTitle: "addIdea", removeIdea: "removeIdea",
    moveGroup: "moveGroup", removeBranch: "removeBranch",
    newIdeaLabel: "newIdeaName", newBranchLabel: "newBranchLabel", branchNameLabel: "newBranchName",
    newSubtopicLabel: "optionalSubtopic", addSourceLabel: "selectQuote", commitIdea: "addIdea",
    shelfSearchLabel: "shelfSearch",
  }))
    say(id, key);
  for (const b of document.querySelectorAll(".close[data-close]"))
    b.setAttribute("aria-label", t("close"));
  for (const id of ["prev", "next"]) $(id).setAttribute("aria-label", t(id));
  $("inputText").placeholder = t("placeholder");
}
function showPoint() {
  $("stoplist").hidden = folded;
  $("fold").setAttribute("aria-expanded", String(!folded));
  say("fold", folded ? "unfold" : "fold");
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
  if (i !== route || where === "stop" || where === "find") folded = false;
  route = i;
  stop = j;
  showPoint();
  controls();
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
  $("count").textContent = map.routes.length + " " +
    t(map.routes.length === 1 ? "oneRoute" : "routes") + " · " +
    ideas + " " + t(ideas === 1 ? "oneIdea" : "stops");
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
  $("overview").setAttribute("aria-expanded", String(!overview));
  say("overview", overview ? "expandMap" : "collapseMap");
  drawNetwork($("network"), map, lang, pick, overview);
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
  history = [];
  cleanMap = type === "stored" ? value : undefined;
  folded = false;
  overview = false;
  render();
}
$("overview").onclick = () => {
  overview = !overview;
  render();
};
$("fold").onclick = () => {
  folded = !folded;
  showPoint();
};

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
    overview && b.dataset.mini === undefined ? '[data-route="' + r + '"]' : b.dataset.mini !== undefined
      ? '[data-mini="' + r + '"]'
      : '[data-point="' + r + "-" + s + '"]',
  );
  next?.focus({ preventScroll: true });
  next?.scrollIntoView({ block: "nearest", inline: "nearest" });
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
  say("topicsHelp", !can("ai.generate") ? "aiUnavailable" :
    chromeModel() ? "chromeModel" : "topicsHelp");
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
  manualMode = edit ? map.method || null : chromeModel() ? "structure" : null;
  sourceURL = edit ? map.url : "";
  $("inputUrl").value = sourceURL;
  $("urlbox").hidden = !sourceURL;
  $("inputTitle").value = edit ? map.title : "";
  $("inputText").value = edit ? map.text : "";
  say("editorTitle", edit ? "editTitle" : "reviewTitle");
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
document.addEventListener("paste", (event) => {
  if (!ready || frozen() || busy || document.querySelector("dialog[open]") ||
      event.target.closest?.("input, textarea, [contenteditable], blockquote")) return;
  const text = event.clipboardData?.getData("text/plain");
  if (!text?.trim()) return;
  event.preventDefault();
  editor(false);
  $("inputText").value = text;
  count();
});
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
      let rows = evidence(input.text);
      let prompt = groupingPrompt(rows, nested);
      if (chromeModel()) {
        const available = rows;
        for (let count = available.length - 1; Array.from(prompt).length > 8192 && count > 1; count--) {
          rows = Array.from({ length: count }, (_, i) =>
            available[Math.round(i * (available.length - 1) / (count - 1))]);
          prompt = groupingPrompt(rows, nested);
        }
      }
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
  const isIdea = part === "idea";
  const branch = map.routes[route];
  say("mapEditorTitle", isIdea ? "editIdea" : part === "group" ? "moveGroup" : "editBranch");
  say("nameLabel", isIdea ? "ideaName" : part === "group" ? "subtopicName" : "branchName");
  say("destinationLabel", part === "branch" ? "position" : "target");
  $("nodeName").maxLength = part === "group" ? 40 : 80;
  $("nodeName").value = editedLabel();
  $("removeBranch").hidden = part !== "branch" || map.routes.length < 2;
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
$("moveGroup").onclick = () => openMapEdit("group");
function editedLabel() {
  const branch = map.routes[route];
  if (editPart === "idea") return branch.stops[stop].label;
  if (editPart === "group") return branch.stops[stop].subtopic;
  return branch.name;
}
$("removeBranch").onclick = () => {
  const update = removeBranch(map, route);
  if (!update || busy || frozen()) return;
  applyChange(update);
  $("mapEditor").close();
  $("undo").focus();
  say("status", "branchRemoved");
};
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
  const original = editedLabel();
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
      applyChange(updated);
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
  $(editPart === "idea" ? "editIdea" : editPart === "group" ? "moveGroup" : "editBranch").focus({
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
    cleanMap = map;
    render();
    say("status", creatingCopy ? "copyCreated" : "publishedVersion");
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
function applyChange(update) {
  history.push({ map, route, stop, kind });
  if (history.length > 30) history.shift();
  map = { ...update.map, customized: true };
  route = update.route;
  stop = update.stop;
  kind = "preview";
  folded = false;
  render();
}

function undo() {
  if (busy || !history.length || frozen()) return;
  const previous = history.pop();
  ({ map, route, stop } = previous);
  kind = map === cleanMap ? "stored" : mapID ? "preview" : previous.kind;
  folded = false;
  render();
  say("status", "undone");
  (history.length ? $("undo") : $("keep").disabled ? $("find") : $("keep")).focus();
}
$("undo").onclick = undo;
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && !event.shiftKey &&
      event.key.toLowerCase() === "z" && history.length &&
      !document.querySelector("dialog[open]") &&
      !event.target.closest?.("input,textarea,[contenteditable]")) {
    event.preventDefault();
    undo();
  }
});

$("removeIdea").onclick = () => {
  if (frozen() || busy) return;
  const update = removeIdea(map, route, stop);
  if (!update) return;
  applyChange(update);
  say("status", "removed");
  ($("removeIdea").disabled ? $("undo") : $("removeIdea")).focus();
};
$("addIdea").onclick = () => {
  if (frozen() || busy) return;
  sourceChoices = unusedQuotes(map);
  $("newIdeaName").value = "";
  $("newIdeaSubtopic").value = map.routes[route].stops[stop].subtopic || "";
  $("newBranchName").value = "";
  $("newQuote").hidden = true;
  $("newQuote").textContent = "";
  $("newBranchField").hidden = true;
  $("newIdeaBranch").replaceChildren(
    ...map.routes.map((branch, i) => new Option(branch.name, String(i))),
    ...(map.routes.length < 12 ? [new Option(t("newBranch"), "new")] : []),
  );
  $("newIdeaBranch").value = String(route);
  $("addSource").replaceChildren(new Option(t("quotePlaceholder"), ""),
    ...sourceChoices.map((quote, i) => new Option(
      quote.length > 92 ? quote.slice(0, 92) + "…" : quote, String(i))));
  const noQuotes = sourceChoices.length === 0;
  $("addSource").disabled = noQuotes;
  $("commitIdea").disabled = true;
  say("addStatus", noQuotes ? (map.sourceLimited ? "savedSourceOnly" : "noQuotes")
    : map.sourceLimited ? "sourceSample" : "");
  $("addDialog").showModal();
  (noQuotes ? $("addDialog").querySelector(".close") : $("newIdeaName")).focus();
};
$("newIdeaBranch").onchange = () => {
  const newBranch = $("newIdeaBranch").value === "new";
  $("newBranchField").hidden = !newBranch;
  if (newBranch) $("newBranchName").focus();
};
$("addSource").onchange = () => {
  const index = $("addSource").value;
  $("newQuote").hidden = !index;
  $("newQuote").textContent = index ? sourceChoices[Number(index)] : "";
  $("commitIdea").disabled = !index;
  say("addStatus", map.sourceLimited ? "sourceSample" : "");
};
$("commitIdea").onclick = () => {
  const to = $("newIdeaBranch").value, index = $("addSource").value;
  if (!index || (to === "new" && !$("newBranchName").value.trim())) {
    say("addStatus", "invalidNewIdea");
    return;
  }
  try {
    applyChange(addIdea(map, Number(to), $("newIdeaName").value, sourceChoices[Number(index)],
      to === "new" ? $("newBranchName").value : "", $("newIdeaSubtopic").value));
    $("addDialog").close();
    say("status", "addSuccess");
    document.querySelector('[data-stop="' + stop + '"]')?.focus({ preventScroll: true });
  } catch (error) {
    say("addStatus", ["invalidNewIdea", "branchLimit", "shareLimit"].includes(error.message)
      ? error.message : "error");
  }
};

$("find").onclick = () => {
  $("findInput").value = "";
  updateSearch();
  $("findDialog").showModal();
  $("findInput").focus();
};
function updateSearch() {
  const query = $("findInput").value;
  const hits = findIdeas(map, query);
  $("findResults").replaceChildren(...hits.map(({ path, route, stop }) =>
    button(path, () => {
      $("findDialog").close();
      pick(route, stop, "find");
      const hit = document.querySelector('[data-stop="' + stop + '"]');
      hit?.focus();
      hit?.scrollIntoView({ block: "nearest" });
    }, "record"),
  ));
  say("findStatus", query.trim() && !hits.length ? "findNone" : "");
}
$("findInput").oninput = updateSearch;

$("download").onclick = () => {
  $("markdown").value = markdownOutline(map);
  say("exportStatus", "");
  $("exportDialog").showModal();
};
$("selectMarkdown").onclick = () => {
  $("markdown").select();
  say("exportStatus", "copyMarkdown");
};
$("saveMarkdown").onclick = async () => {
  $("saveMarkdown").disabled = true;
  try {
    const name = map.title.replace(/[^\p{L}\p{N}_ -]/gu, "").trim().slice(0, 72) || "Branchline";
    if ((await cove.files.save({ name: name + ".md", text: $("markdown").value })).downloaded)
      say("exportStatus", "downloadReady");
  } catch {
    say("exportStatus", "error");
  } finally {
    $("saveMarkdown").disabled = false;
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
async function shelf(start, focus = true) {
  const request = ++shelfRequest;
  try {
    const rows = await cove.sql.query(
      "SELECT id,title FROM maps WHERE instr(lower(title), lower(?)) > 0 OR ? = '' ORDER BY updated DESC,id LIMIT 11 OFFSET ?",
      [shelfQuery, shelfQuery, start],
    );
    if (request !== shelfRequest) return;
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
    if (!$("shelf").open) {
      if (!focus) return;
      $("shelf").showModal();
      $("shelfSearch").focus();
    } else if (focus) $("records").querySelector("button")?.focus();
  } catch {
    say("status", "error");
  }
}
$("library").onclick = () => {
  $("shelfSearch").value = shelfQuery = "";
  void shelf(0);
};
$("shelfSearch").oninput = () => {
  shelfQuery = $("shelfSearch").value.trim();
  void shelf(0, false);
};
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
