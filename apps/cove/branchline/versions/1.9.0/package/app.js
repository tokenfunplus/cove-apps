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
  panelPassageReader,
  MAX_TEXT,
} from "./maps.js";
import { addIdea, branchPrompt, branchRevision, findIdeas, markdownOutline, removeBranch, removeIdea, unusedQuotes } from "./library.js";
import { editorAutosave, migration, recoveryStore } from "./recovery.js";
import { mapPNG } from "./image.js";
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
let recovery, editorDraftID, mapDraftID, recentDraft, renameTarget, proposal;
const readChatPassage = panelPassageReader();
let pendingChat, pendingWeb, chatOrigin;
let overLimit = false;
let zoom = 1, importID, editorWrite = 0, sourceByline = "";

const t = (k) => words(lang, k);
const can = (m) => ready && cove.supports?.(m);
const chromeModel = () => cove.ui.getContext().client === "chrome";
const frozen = () => kind === "answerSnapshot" || kind === "sharedSnapshot";
const say = (id, key) => {
  $(id).textContent = key ? t(key) : "";
};
function controls() {
  $("cancelAI").hidden = !modelWorking || !can("ai.cancel");
  $("build").disabled = busy || !ready || overLimit;
  $("editorLanguage").disabled = busy || !ready;
  $("editor").querySelector(".close").disabled = busy;
  $("cancelPassage").hidden = $("keepDraft").hidden = !chatOrigin || modelWorking;
  $("cancelPassage").disabled = busy;
  $("keepDraft").disabled = busy || !ready || overLimit;
  $("incoming").hidden = frozen() || !(pendingChat || pendingWeb);
  $("incoming").disabled = busy || !ready;
  say("incoming", pendingWeb ? "pendingWeb" : "incoming");
  $("pageSource").hidden = frozen() || !can("web.readPage");
  $("pageSource").disabled = busy || !ready;
  $("resume").hidden = frozen() || !recentDraft || recentDraft.id === mapDraftID;
  $("resume").disabled = busy || !ready;
  $("reviewBranch").hidden = frozen() || kind === "sample";
  $("reviewBranch").disabled = busy || !ready;
  $("savePNG").hidden = $("saveBranchPNG").hidden = !can("files.savePNG");
  $("regenerateBranch").disabled = busy || frozen() || !can("ai.generateLocal");
  $("structureMode").disabled = busy;
  $("topicsMode").disabled = busy || !can("ai.generateLocal");
  $("read").disabled = busy || !can("web.readPage");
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

  $("urlToggle").hidden = Boolean(chatOrigin) || !can("web.readPage");
  $("draft").hidden = !can("chat.addToDraft");
}
function labels() {
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  $("language").textContent = lang === "zh" ? "English" : "中文";
  $("language").setAttribute("aria-label", langLabel(lang));
  $("language").title = langLabel(lang);
  $("editorLanguage").textContent = $("language").textContent;
  $("editorLanguage").setAttribute("aria-label", langLabel(lang));
  $("library").setAttribute("aria-label", t("shelfTitle"));
  for (const [id, key] of Object.entries({
    library: "library",
    new: "paste", pageSource: "url", cancelPassage:"cancelEdit", keepDraft:"keepDraft", chatHelp:"chatHelp",
    resume:"resume", draftTitle:"drafts", renameTitle:"renameMap", renameLabel:"renameLabel", confirmRename:"renameSave",
    fitMap:"fitMap", locate:"locate", reviewBranch:"reviewBranch", reviewHeading:"branchReview",
    regenerateBranch:"regenerateBranch", proposalHeading:"proposalHeading", applyBranch:"applyBranch",
    savePNG:"savePNG", saveBranchPNG:"saveBranchPNG",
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
    topicsHelp: can("ai.generateLocal") ? "topicsHelp" : "aiUnavailable",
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
  $("zoomIn").setAttribute("aria-label", t("zoomIn"));
  $("zoomOut").setAttribute("aria-label", t("zoomOut"));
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
  setZoom(zoom);
  showPoint();
  controls();
}
function load(value, type, id = null, rev = 0) {
  map = value;
  kind = type;
  mapID = id;
  revision = rev;
  mapDraftID = undefined;
  route = 0;
  stop = 0;
  history = [];
  cleanMap = type === "stored" ? value : undefined;
  folded = false;
  overview = false;
  zoom = 1;
  render();
}
function setZoom(value) {
  const graph = $("network").firstElementChild;
  if (!graph) return;
  zoom = Math.max(.24, Math.min(2, value));
  graph.style.zoom = zoom;
  graph.style.width = (100 / Math.min(1, zoom)) + "%";
  $("zoomLevel").value = Math.round(zoom * 100) + "%";
  $("zoomOut").disabled = zoom <= .24;
  $("zoomIn").disabled = zoom >= 2;
}
$("zoomOut").onclick = () => setZoom(zoom / 1.25);
$("zoomIn").onclick = () => setZoom(zoom * 1.25);
$("fitMap").onclick = () => {
  setZoom(1);
  const area = $("network"), graph = area.firstElementChild;
  setZoom(Math.min(1, area.clientHeight / graph.offsetHeight));
  area.scrollTo(0, 0);
};
$("locate").onclick = () => {
  const area = $("network");
  const candidates = [...area.querySelectorAll('[aria-pressed="true"]')];
  const node = candidates.find(el => el.dataset.point && el.getClientRects().length) ??
    candidates.find(el => el.getClientRects().length);
  if (!node) return;
  const from = area.getBoundingClientRect(), to = node.getBoundingClientRect();
  area.scrollBy(to.left - from.left + (to.width - from.width) / 2,
    to.top - from.top + (to.height - from.height) / 2);
  node.focus({ preventScroll:true });
};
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
$("editorLanguage").onclick = $("language").onclick = async (event) => {
  const trigger = event.currentTarget;
  if (busy) return;
  busy = true;
  controls();
  const next = lang === "en" ? "zh" : "en";
  try {
    await pref("lang", next);
    lang = next;
    if (kind === "sample") map = sample(lang);
    if ($("editor").open) {
      labelEditor();
      say("editStatus", "");
      say("editorRecovery", "");
      count();
    }
    say("status", "");
    render();
  } catch {
    say("status", "error");
  } finally {
    busy = false;
    controls();
    trigger.focus({ preventScroll: true });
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
async function refreshResume() {
  [recentDraft] = await recovery.recent();
  controls();
}
function editorState() {
  return { mode:"source", title:$("inputTitle").value, text:$("inputText").value,
    url: sourceURL, byline:chatOrigin ? t("fromChat") : sourceByline, nested:$("nestedMode").checked, method:manualMode };
}
async function storeEditor() {
  if (!editorDraftID || !recovery) return;
  const id = editorDraftID, state = editorState(), written = ++editorWrite;
  if (!state.title.trim() && !state.text.trim()) {
    say("editorRecovery", "");
    return;
  }
  say("editorRecovery", "draftSaving");
  try {
    await recovery.save(id, state.title.trim() || Array.from(state.text.trim()).slice(0,90).join(""), state);
    if (editorDraftID === id && written === editorWrite) say("editorRecovery", "draftPersisted");
    await refreshResume();
    return true;
  } catch {
    if (editorDraftID === id && written === editorWrite) say("editorRecovery", "draftFailed");
    return false;
  }
}
let editorSave = editorAutosave(storeEditor);
function scheduleEditorSave() {
  // A Chat handoff stays transient until the user saves or maps it.
  if (chatOrigin) return;
  say("editorRecovery", "draftSaving");
  editorSave.schedule();
}
function storeMap() {
  if (!recovery || kind !== "preview") return;
  mapDraftID ??= crypto.randomUUID();
  const state = { mode:"map", map, mapID, revision, route, stop };
  void recovery.save(mapDraftID, map.title, state).then(refreshResume, () => say("status", "draftFailed"));
}
async function restoreDraft(id) {
  const state = await recovery.read(id);
  if (!state || $("editor").open) return;
  if ($("shelf").open) $("shelf").close();
  if (state.mode === "source") editor(false, { recovered: state, id });
  else if (state.mode === "map") {
    load(state.map, "preview", state.mapID, state.revision);
    mapDraftID = id;
    pick(Math.min(state.route, map.routes.length - 1), state.stop);
    say("status", "draftPersisted");
  }
}
$("resume").onclick = () => {
  if (recentDraft) void restoreDraft(recentDraft.id).catch(() => say("status", "draftFailed"));
};
function reviewIncoming() {
  if (!ready || busy || frozen() || document.querySelector("dialog[open]")) return;
  if (pendingWeb) {
    void reviewCapture(pendingWeb);
  } else if (pendingChat) {
    const passage = pendingChat;
    pendingChat = undefined;
    editor(false, { passage });
  }
}
$("incoming").onclick = reviewIncoming;
async function reviewCapture(source) {
  pendingWeb = undefined;
  importID = source.id;
  busy = true;
  controls();
  try {
    const input = selection({ text:source.text, url:source.url || "" });
    const existing = await recovery.read(source.id);
    if (!existing) {
      const state = { mode:"source", text:input.text, title:"", url:input.url, byline:source.domain, method:"structure" };
      await recovery.save(source.id, Array.from(input.text).slice(0,90).join(""), state);
    }
    // Acknowledge only after local persistence. Replays recover the edited copy.
    await restoreDraft(source.id);
    await cove.ui.acceptBrowserSelection(source.id);
    await refreshResume();
  } catch {
    importID = undefined;
    pendingWeb ??= source;
    say("status", "draftFailed");
  } finally {
    busy = false;
    controls();
  }
}
function count() {
  const text = $("inputText").value;
  const useAI =
    can("ai.generateLocal") && (manualMode || recommendedMode(text)) === "topics";
  $("topicsMode").checked = useAI;
  say("topicsHelp", !can("ai.generateLocal") ? "aiUnavailable" :
    chromeModel() ? "chromeModel" : "topicsHelp");
  $("structureMode").checked = !useAI;
  explainNesting();
  const size = Array.from(text).length;
  $("length").textContent = size.toLocaleString(lang) + " / 12,000";
  const wasOver = overLimit;
  overLimit = size > MAX_TEXT;
  $("inputText").setAttribute("aria-invalid", String(overLimit));
  if (overLimit) {
    const extra = size - MAX_TEXT;
    $("editStatus").textContent = t(extra === 1 ? "oneTooMany" : "moreText").replace("{count}", extra.toLocaleString(lang));
  } else if (wasOver) say("editStatus", "");
  controls();
}
function explainNesting() {
  say("nestedHelp", $("topicsMode").checked ? "nestedAI" : "nestedStructure");
}
function labelEditor() {
  say("editorTitle", editing ? "editTitle" : "newTitle");
  $("chatNote").hidden = !chatOrigin;
  say("chatFrom", chatOrigin === "answer" ? "chatAnswer" : "chatSelection");
}
function editor(edit, { recovered, id = crypto.randomUUID(), passage, web = false } = {}) {
  void editorSave.flushPending();
  editorSave = editorAutosave(storeEditor);
  editing = edit;
  chatOrigin = passage?.origin;
  overLimit = false;
  editorDraftID = id;
  $("nestedMode").checked =
    edit &&
    map.routes.some((branch) => branch.stops.some((stop) => stop.subtopic));
  manualMode = edit ? map.method || null : (chatOrigin || chromeModel()) ? "structure" : null;
  if (recovered) {
    manualMode = recovered.method;
    $("nestedMode").checked = Boolean(recovered.nested);
  }
  sourceURL = recovered?.url ?? (edit ? map.url : "");
  sourceByline = recovered?.byline ?? (edit ? map.byline || "" : "");
  $("inputUrl").value = sourceURL;
  $("urlbox").hidden = !web && !sourceURL;
  $("inputTitle").value = recovered?.title ?? (edit ? map.title : "");
  $("inputText").value = passage?.text ?? recovered?.text ?? (edit ? map.text : "");
  say("editorRecovery", recovered ? "draftPersisted" : "");
  labelEditor();
  say("editStatus", edit && map.customized ? "rebuild" : "");
  count();
  if (!$("editor").open) $("editor").showModal();
  $("editor").scrollTop = 0;
  $(web ? "inputUrl" : "inputText").focus();
  $("inputText").scrollTop = 0;
}
$("method").onchange = (event) => {
  manualMode = event.target.value;
  explainNesting();
  if (!overLimit) say("editStatus", "");
  scheduleEditorSave();
};
$("nestedMode").onchange = scheduleEditorSave;
$("inputTitle").oninput = scheduleEditorSave;
$("new").onclick = () => editor(false);
$("pageSource").onclick = () => editor(false, { web:true });
$("keepDraft").onclick = async () => {
  if (busy || !chatOrigin || overLimit) return;
  if (!$("inputText").value.trim()) {
    say("editStatus", "invalid");
    $("inputText").focus();
    return;
  }
  busy = true;
  controls();
  try {
    if (await storeEditor()) {
      $("editor").close();
      say("status", "draftKept");
      $("resume").disabled = false;
      $("resume").focus({ preventScroll: true });
    }
  } finally {
    busy = false;
    controls();
  }
};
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
  scheduleEditorSave();
});
$("inputText").oninput = () => {
  count();
  scheduleEditorSave();
};
$("inputUrl").oninput = () => {
  sourceByline = sourceURL = "";
  scheduleEditorSave();
};
$("urlToggle").onclick = () => {
  $("urlbox").hidden = !$("urlbox").hidden;
  if (!$("urlbox").hidden) $("inputUrl").focus();
};
// A new panel can replace this document as soon as the dialog disappears.
// Wait for queued and in-flight writes here, before the browser posts "close".
async function closeEditor() {
  if (busy) return;
  if (chatOrigin) {
    $("editor").close();
    return;
  }
  busy = true;
  controls();
  try {
    if ((await editorSave.flushPending()) === false) {
      const discard = await cove.ui.confirm({ title:t("discard"), message:t("unsavedSource") });
      if (!discard.confirmed) return;
    }
    $("editor").close();
  } catch {
    say("editorRecovery", "draftFailed");
  } finally {
    busy = false;
    controls();
  }
}
for (const b of document.querySelectorAll("[data-close]"))
  b.onclick = () => {
    if (b.dataset.close === "editor") void closeEditor();
    else if (!busy) $(b.dataset.close).close();
  };
$("editor").addEventListener("cancel", (e) => {
  e.preventDefault();
  void closeEditor();
});
$("editor").addEventListener("close", () => {
  if ($("editor").open) return;
  if (chatOrigin) {
    $("inputText").value = $("inputTitle").value = "";
    chatOrigin = undefined;
    controls();
  }
});
$("editor").addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.isComposing && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    $("build").click();
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") void editorSave.flushPending();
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
    sourceByline = new URL(page.url).hostname;
    $("inputUrl").value = sourceURL;
    count();
    await editorSave.flush();
    if (!overLimit) say("editStatus", "readDone");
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
    if (!chatOrigin) await editorSave.flush();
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
        result = await cove.ai.generateLocal(prompt);
      } catch (error) {
        const needsModel = /choose a (?:managed on-device )?model\b/i.test(error.message);
        say("editStatus", modelCanceled ? "cancelled" : needsModel ? "aiNeedsModel" : "aiError");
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
    if (sourceByline) next.byline = sourceByline;
    if (chatOrigin) next.byline = t("fromChat");
    $("editor").close();
    load(next, "preview", editing ? mapID : null, editing ? revision : 0);
    mapDraftID = editorDraftID;
    storeMap();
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
$("build").onclick = () => build($("topicsMode").checked && can("ai.generateLocal"));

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
        storeMap();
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
    if (mapDraftID) {
      const savedDraft = mapDraftID;
      mapDraftID = undefined;
      void recovery.remove(savedDraft).then(refreshResume, () => say("status", "draftFailed"));
    }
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
  storeMap();
}

function undo() {
  if (busy || !history.length || frozen()) return;
  const previous = history.pop();
  ({ map, route, stop } = previous);
  kind = map === cleanMap ? "stored" : mapID ? "preview" : previous.kind;
  folded = false;
  render();
  say("status", "undone");
  if (kind === "preview") storeMap();
  else if (mapDraftID) {
    void recovery.remove(mapDraftID).then(refreshResume, () => say("status", "draftFailed"));
    mapDraftID = undefined;
  }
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

$("reviewBranch").onclick = () => {
  proposal = undefined;
  const unused = unusedQuotes(map);
  const editable = !frozen() && can("ai.generateLocal");
  $("reviewCoverage").textContent = unused.length
    ? t("unmappedCount").replace("{count}", String(unused.length))
    : t("noUnmapped");
  $("unmapped").replaceChildren(...unused.map(quote => {
    const label = element("label", "review-quote", "");
    const choice = document.createElement("input");
    choice.type = "checkbox";
    choice.value = quote;
    choice.disabled = !editable;
    label.append(choice, element("span", "", quote));
    return label;
  }));
  $("regenerateBranch").hidden = frozen();
  $("branchProposal").hidden = true;
  say("branchReviewStatus", map.sourceLimited ? "sourceSample" : frozen() ? "" :
    editable ? "" : "branchNoModel");
  $("reviewDialog").showModal();
};
$("regenerateBranch").onclick = async () => {
  if (busy || frozen() || !can("ai.generateLocal")) return;
  const base = map, index = route, branch = base.routes[index];
  const extras = [...$("unmapped").querySelectorAll("input:checked")].map(input => ({
    quote: input.value,
    label: Array.from(input.value).slice(0, 45).join(""),
  }));
  const ideas = [...branch.stops, ...extras];
  const selected = ideas.slice(0, 32);
  if (ideas.length > 96 || branch.stops.length >= 32 && extras.length) {
    say("branchReviewStatus", "shareLimit");
    return;
  }
  busy = true;
  controls();
  $("branchProposal").hidden = true;
  say("branchReviewStatus", "aiBusy");
  try {
    let rows = selected;
    let prompt = branchPrompt(rows);
    while (Array.from(prompt).length > 8192 && rows.length > 1) {
      rows = rows.slice(0, -1);
      prompt = branchPrompt(rows);
    }
    const next = branchRevision(rows, await cove.ai.generateLocal(prompt));
    if (!next) {
      say("branchReviewStatus", "branchFailed");
      return;
    }
    if (map !== base || route !== index || !$("reviewDialog").open) return;
    const stops = [...next, ...ideas.slice(rows.length)];
    const routes = base.routes.map((r, i) => i === index ? { ...branch, stops } : r);
    const result = { ...base, routes };
    if (new TextEncoder().encode(JSON.stringify(record(result, index, lang))).length > 55_000) {
      say("branchReviewStatus", "shareLimit");
      return;
    }
    proposal = { base, map:result, route:index, stop:0 };
    $("proposalList").replaceChildren(...stops.map(idea => element("li", "", idea.label)));
    $("branchProposal").hidden = false;
    say("branchReviewStatus", "branchReady");
    $("applyBranch").focus();
  } catch (error) {
    say("branchReviewStatus", /managed|model selection|choose a model/i.test(error.message) ? "branchNoModel" : "branchFailed");
  } finally {
    busy = false;
    controls();
  }
};
$("applyBranch").onclick = () => {
  if (busy || !proposal || map !== proposal.base || route !== proposal.route) return;
  applyChange(proposal);
  proposal = undefined;
  $("reviewDialog").close();
  say("status", "applied");
  $("reviewBranch").focus({preventScroll:true});
};
$("reviewDialog").addEventListener("cancel", event => {
  if (busy) event.preventDefault();
});

async function exportImage(branch) {
  if (!can("files.savePNG") || busy) return;
  const buttons = [$("savePNG"), $("saveBranchPNG")];
  for (const button of buttons) button.disabled = true;
  try {
    const name = (branch === undefined ? map.title : map.routes[branch].name)
      .replace(/[^\p{L}\p{N}_ -]/gu, "").trim().slice(0, 55) || "Branchline";
    const base64 = await mapPNG(map, branch);
    if ((await cove.files.savePNG({ name: name + ".png", base64 })).downloaded)
      say("exportStatus", "pngSaved");
  } catch { say("exportStatus", "imageFailed"); }
  finally { for (const button of buttons) button.disabled = false; }
}
$("savePNG").onclick = () => void exportImage();
$("saveBranchPNG").onclick = () => void exportImage(route);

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
      "SELECT id,title,updated,revision,body FROM maps WHERE instr(lower(title), lower(?)) > 0 OR ? = '' ORDER BY updated DESC,id LIMIT 11 OFFSET ?",
      [shelfQuery, shelfQuery, start],
    );
    if (request !== shelfRequest) return;
    offset = start;
    const drafts = (await recovery.recent()).filter(row => !shelfQuery ||
      row.title.toLowerCase().includes(shelfQuery.toLowerCase()));
    if (request !== shelfRequest) return;
    $("draftShelf").hidden = !drafts.length || start !== 0;
    $("draftRecords").replaceChildren(...drafts.map(row => {
      const wrap = element("div", "record-row", "");
      const title = row.title || t("draftUntitled");
      wrap.append(button(title, () => void restoreDraft(row.id).catch(() => say("status", "draftFailed")), "record"));
      const remove = button(t("discardDraft"), async () => {
        try {
          if (!(await cove.ui.confirm({title:t("discardDraft"), message:title})).confirmed) return;
          await recovery.remove(row.id);
          if (mapDraftID === row.id) mapDraftID = undefined;
          if (editorDraftID === row.id) editorDraftID = undefined;
          await refreshResume();
          await shelf(0, false);
        } catch { say("status", "draftFailed"); }
      });
      remove.setAttribute("aria-label", t("discardDraft") + " " + title);
      wrap.append(remove);
      return wrap;
    }));
    $("records").replaceChildren(...rows.slice(0, 10).map(row => {
      const wrap = element("div", "record-row", "");
      const open = button(row.title, async () => {
        try {
          await openSaved(row.id);
          await pref("last", row.id);
          $("shelf").close();
        } catch { say("status", "error"); }
      }, "record");
      const saved = JSON.parse(row.body);
      let sourceName = saved.byline || t("from");
      if (saved.url) sourceName = new URL(saved.url).hostname;
      open.append(element("small", "record-meta", sourceName + " · " +
        new Intl.DateTimeFormat(lang, { dateStyle:"medium", timeStyle:"short" }).format(row.updated)));
      const rename = button(t("renameMap"), () => {
        renameTarget = row;
        $("renameInput").value = row.title;
        say("renameStatus", "");
        $("renameDialog").showModal();
        $("renameInput").select();
      });
      rename.setAttribute("aria-label", t("renameMap") + " " + row.title);
      wrap.append(open, rename);
      return wrap;
    }));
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
$("confirmRename").onclick = async () => {
  const row = renameTarget, title = $("renameInput").value.trim();
  if (!row || !title || $("confirmRename").disabled) return;
  $("confirmRename").disabled = true;
  try {
    const body = { ...JSON.parse(row.body), title };
    const result = await cove.sql.execute(
      "UPDATE maps SET title=?,body=?,updated=?,revision=revision+1 WHERE id=? AND revision=?",
      [title, JSON.stringify(body), Date.now(), row.id, row.revision],
    );
    if (result.changes !== 1) { say("renameStatus", "conflict"); return; }
    $("renameDialog").close();
    if (kind === "stored" && mapID === row.id) load(body, "stored", row.id, row.revision + 1);
    say("status", "renamed");
    void shelf(offset);
  } catch { say("renameStatus", "error"); }
  finally { $("confirmRename").disabled = false; }
};
$("older").onclick = () => shelf(offset + 10);
$("newer").onclick = () => shelf(Math.max(0, offset - 10));
render();
try {
  await cove.ready;
  const sync = (ctx) => {
    document.body.dataset.surface = ctx.surface;
    if (frozen() || ctx.mindMap) return;
    const text = readChatPassage(ctx);
    const source = ctx.browserSelection;
    if (text) pendingChat = { text, origin:ctx.suggestedText.origin };
    else if (ctx.surface === "panel" && source?.format === "cove.browser-selection/1" &&
        !pendingWeb && source.id !== importID && typeof source.id === "string" && source.id &&
        cove.supports?.("ui.acceptBrowserSelection")) pendingWeb = source;
    else return;
    controls();
    reviewIncoming();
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
    migration,
  ]);
  recovery = recoveryStore(cove.sql);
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
  if (frozen()) pendingChat = pendingWeb = undefined;
  ready = true;
  render();
  await refreshResume();
  reviewIncoming();
} catch {
  say("status", "startup");
}
