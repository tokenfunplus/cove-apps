import { createDesk } from "./desk.js";
import { createSpace, spaceMigration } from "./space.js";
import { outline } from "./extras.js";
import { createAppearance } from "./appearance.js";
import { decorate } from "./icons.js";
import {
  makeMap,
  modelMap,
  editMap,
  groupingPrompt,
  selection,
  evidence,
  subgroups,
  readPanelMap,
  panelPassageReader,
  MAX_TEXT,
} from "./maps.js";
import { addIdea, findIdeas, markdownOutline, removeBranch, removeIdea } from "./library.js";
import { editorAutosave, migration, recoveryStore } from "./recovery.js";
import { createExports } from "./output.js";
import { createImport } from "./input.js";
import { createComposer } from "./compose.js";
import { createViews } from "./views.js";
import { createAssistant } from "./assistant.js";
import { prepare, blank, points, locateUid } from "./model.js";
import { createCanvas } from "./network.js";
import { unusedExcerpts, readHandoff, moveNode } from "./sources.js";
import { createShelf, shelfMigration, shelfMigration4, shelfMigration5, fitsShelf } from "./shelf.js";
import { bookFair, createSources } from "./studio.js";
import { createWorkbench } from "./workbench.js";
import { $, words, button, element, langLabel, stationCode } from "./words.js";
let lang = "en",
  map = prepare(bookFair(lang)),
  kind = "sample",
  mapID = null,
  revision = 0,
  route = 0,
  stop = 0,
  editing = false,
  manualMode = "structure",
  editPart = "idea",
  sourceURL = "",
  modelWorking = false,
  modelCanceled = false,
  busy = false,
  ready = false;
let future = [],
  history = [],
  cleanMap,
  sourceChoices = [],
  folded = false,
  overview = false;
let shelf,
  pendingSnapshot,
  lastHandoff,
  viewTimer,
  invalidHandoff = false;
let recovery, editorDraftID, mapDraftID, recentDraft;
const readChatPassage = panelPassageReader();
let pendingChat, pendingWeb, chatOrigin;
let overLimit = false;
let importID,
  editorWrite = 0,
  sourceByline = "";

const t = (k) => words(lang, k);
const can = (m) => ready && cove.supports?.(m);
const chromeModel = () => cove.ui.getContext().client === "chrome";
const frozen = () => kind === "answerSnapshot" || kind === "sharedSnapshot";
const say = (id, key) => {
  $(id).textContent = key ? t(key) : "";
};
const w = (en, zh) => (lang === "zh" ? zh : en);
const notify = (text) => {
  $("status").textContent = text;
};
const get = () => ({
  map,
  route,
  stop,
  id: mapID,
  revision,
  kind,
  frozen: frozen(),
  lang,
  overview,
  busy,
});
const appearance = createAppearance(
  (value) => void pref("appearance", value).catch(() => say("status", "error")),
);
let composer, desk, autoTimer;
const canvas = createCanvas($("network"), {
  pick,
  apply: applyChange,
  notify,
  addChild: (i, j) => {
    pick(i, j, "find");
    composer.add("child");
  },
  connect: (...args) => composer.connect(...args),
  selectMany: (uids) => composer.selectMany(uids),
  createAt: (at) => composer.add("branch", at),
  onFrame: () => {
    composer?.onFrame();
    if (composer) views.caption();
  },
  move(request) {
    if (busy || frozen()) return;
    try {
      applyChange(moveNode(map, request));
      canvas.locate();
    } catch (error) {
      notify(error.message);
    }
  },
  change: () => rememberView(),
});
const sources = createSources({
  get,
  apply: applyChange,
  pick,
  locate: () => {
    if ($("network").hidden) views.set("map");
    canvas.locate();
  },
});
const workbench = createWorkbench({ get, apply: applyChange, pick, can, notify });
function openNew(value) {
  if (busy || !ready || frozen()) return;
  const next = prepare(value);
  if (!fitsShelf(next)) throw Error(limitMessage());
  if ($("editor").open) $("editor").close();
  load(next, "preview");
  storeMap();
  say("status", "review");
}
const assistant = createAssistant({
  get,
  apply: applyChange,
  pick,
  can,
  notify,
  openMap: openNew,
  reveal: () => {
    if ($("network").hidden) views.set("map");
    canvas.locate();
  },
  showSource: () => {
    desk.panel(true);
    sources.showActive();
  },
  setLook: ({ style, palette, pattern, layout }) => {
    appearance.choose({ style, color: palette, pattern });
    if (layout) canvas.setLayout(layout);
  },
});
const views = createViews({
  get,
  pick,
  apply: applyChange,
  canvas,
  notify,
  details: (mode) => composer.details(mode),
  clear: () => composer.clear(),
  slides: () => desk.slides(),
  graph: () => shelf.graph(),
  space: () => space.open(),
});
composer = createComposer({
  get,
  pick,
  apply: applyChange,
  notify,
  locate: () => canvas.locate(),
  ai: (mode) => assistant.open(mode),
  canvas,
  links: () => shelf.links(),
  defaults: () => desk.defaultStyle(),
  revealMap: () => {
    if ($("network").hidden) views.set("map");
  },
});
const space = createSpace({
  get,
  shelf: () => shelf,
  open: async (id) => {
    if (await openSaved(id)) await pref("last", id);
  },
  notify,
});
desk = createDesk({
  get,
  apply: applyChange,
  pick,
  settings: pref,
  views,
  canvas,
  composer,
  appearance,
  assistant,
  notify,
  openNew,
  shelf: () => shelf,
  space,
  ready: () => ready,
  editor: () => editor(false),
});
const output = createExports({ get, can, notify });
const imports = createImport({
  get,
  can,
  accept: (text, title) => {
    if (!$("editor").open || busy) return;
    $("inputText").value = text;
    $("inputTitle").value = title;
    sourceURL = sourceByline = $("inputUrl").value = "";
    manualMode = "structure";
    count();
    scheduleEditorSave();
  },
});
$("assistant").onclick = () => assistant.open();
$("template").onclick = () => assistant.open("template");
$("blank").onclick = () => {
  openNew(
    blank(
      $("inputTitle").value.trim() || w("Untitled map", "\u672a\u547d\u540d\u5bfc\u56fe"),
      w("First topic", "\u9996\u4e2a\u4e3b\u9898"),
      w("First idea", "\u7b2c\u4e00\u4e2a\u60f3\u6cd5"),
    ),
  );
  canvas.locate();
  composer.inline();
};
$("import").onclick = () => imports.open();
$("title").ondblclick = () => {
  if (frozen() || busy || !ready) return;
  const title = element("input", "rename-title", "");
  title.maxLength = 90;
  title.value = map.title;
  $("title").after(title);
  $("title").hidden = true;
  title.focus();
  title.select();
  title.onkeydown = (e) => {
    if (e.isComposing) return;
    if (e.key === "Escape") {
      title.value = map.title;
      title.blur();
    } else if (e.key === "Enter") title.blur();
  };
  title.onblur = () => {
    title.remove();
    $("title").hidden = false;
    if (title.value.trim() && title.value.trim() !== map.title)
      try {
        applyChange({ map: { ...map, title: title.value.trim() }, route, stop });
      } catch (error) {
        notify(error.message);
      }
  };
};
function rememberView() {
  if (!ready || frozen() || !mapID || kind !== "stored") return;
  clearTimeout(viewTimer);
  const id = mapID,
    ver = revision;
  const state = { route, stop, overview, canvas: canvas.state(), revision: ver };
  viewTimer = setTimeout(
    () => void pref("view:" + id, JSON.stringify(state)).catch(() => say("status", "error")),
    220,
  );
}
function controls() {
  $("cancelAI").hidden = !modelWorking || !can("ai.cancel");
  $("build").disabled = busy || !ready || overLimit;
  $("editorLanguage").disabled = busy || !ready;
  $("editor").querySelector(".close").disabled = busy;
  $("cancelPassage").hidden = $("keepDraft").hidden = !chatOrigin || modelWorking;
  $("cancelPassage").disabled = busy;
  $("keepDraft").disabled = busy || !ready || overLimit;
  $("incoming").hidden = !pendingSnapshot && (frozen() || !(pendingChat || pendingWeb));
  $("incoming").disabled = busy || !ready;
  if (pendingSnapshot)
    $("incoming").textContent = w(
      "Open shared selection",
      "\u6253\u5f00\u5df2\u5206\u4eab\u7684\u5206\u652f",
    );
  else say("incoming", pendingWeb ? "pendingWeb" : "incoming");
  $("pageSource").hidden = frozen() || !can("web.readPage");
  $("pageSource").disabled = busy || !ready;
  $("resume").hidden = frozen() || !recentDraft || recentDraft.id === mapDraftID;
  $("resume").disabled = busy || !ready;

  $("reviewBranch").disabled = busy || !ready;
  output.sync();
  const locked = frozen();
  for (const id of ["assistant", "personalTools", "composeTools"]) $(id).hidden = locked;
  for (const id of [
    "assistant",
    "freeBranch",
    "freeIdea",
    "nodeOptions",
    "nodeLinks",
    "present",
    "viewSwitch",
    "blank",
    "template",
    "import",
  ])
    $(id).disabled = !ready || busy;
  $("redo").hidden = locked || !future.length;
  $("redo").disabled = busy || !ready || !future.length;
  $("reviewBranch").hidden = !map.sources.length;
  $("inContext").hidden = !!map.routes[route].stops[stop].kind;
  $("sourcesTab").hidden = !map.sources.length;
  $("addIdea").hidden = locked || !map.sources.length;
  $("targetMap").disabled = busy;
  $("reviewPane").inert = busy || !ready;
  $("share").hidden =
    !points(map).some((s) => !s.kind && s.quote) ||
    (!can("chat.addToDraft") && !can("ui.reviewContext"));
  $("source").hidden =
    frozen() || map.sources.length !== 1 || !!map.sourceLimited || !!map.sources[0]?.lengths;
  $("related").hidden = $("append").hidden = frozen();
  $("structureMode").disabled = busy;
  $("topicsMode").disabled = busy || !can("ai.generateLocal");
  $("read").disabled = busy || !can("web.readPage");
  $("nestedMode").disabled = busy;
  for (const id of [
    "new",
    "append",
    "related",
    "share",
    "aiTab",
    "sourcesTab",
    "inContext",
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
  $("appearance").disabled = $("find").disabled = !ready || busy;
  $("overview").disabled = !ready || busy;
  $("download").disabled = !ready || busy;
  $("addIdea").disabled = !ready || busy;
  $("moveGroup").disabled = !ready || busy;
  $("moveGroup").hidden = frozen() || !map.routes[route].stops[stop].subtopic;
  $("removeIdea").disabled =
    !ready || busy || (map.routes.length === 1 && map.routes[0].stops.length === 1);
  $("removeIdea").hidden = frozen();

  for (const id of ["editBranch", "editIdea", "new", "library"]) $(id).hidden = frozen();
  $("inputText").readOnly = busy;
  $("inputTitle").readOnly = busy;
  $("inputUrl").readOnly = busy;

  $("urlToggle").hidden = Boolean(chatOrigin) || !can("web.readPage");
  $("draft").hidden = !can("chat.addToDraft");
  desk.sync();
  decorate();
}
function labels() {
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  $("blank").textContent = w("Blank map", "\u7a7a\u767d\u5bfc\u56fe");
  $("template").textContent = w("AI template", "AI \u6a21\u677f");
  $("import").textContent = w("Import", "\u5bfc\u5165");
  $("assistant").textContent = w("AI studio", "AI \u5de5\u4f5c\u53f0");
  $("freeIdea").textContent = w("+ Idea", "+ \u60f3\u6cd5");
  $("freeBranch").textContent = w("+ Branch", "+ \u5206\u652f");
  $("nodeOptions").textContent = w("Details & style", "\u8be6\u60c5\u4e0e\u6837\u5f0f");
  $("nodeLinks").textContent = w("Connect", "\u5efa\u7acb\u5173\u7cfb");
  $("redo").textContent = w("Redo", "\u91cd\u505a");
  $("title").title = frozen() ? "" : w("Double-click to rename", "\u53cc\u51fb\u91cd\u547d\u540d");
  $("appearance").textContent = w("Style", "\u6837\u5f0f");
  $("language").textContent = lang === "zh" ? "English" : "\u4e2d\u6587";
  $("language").setAttribute("aria-label", langLabel(lang));
  $("language").title = langLabel(lang);
  $("editorLanguage").textContent = $("language").textContent;
  $("editorLanguage").setAttribute("aria-label", langLabel(lang));
  $("library").setAttribute("aria-label", t("shelfTitle"));
  for (const [id, key] of Object.entries({
    library: "library",
    new: "paste",
    pageSource: "url",
    cancelPassage: "cancelEdit",
    keepDraft: "keepDraft",
    chatHelp: "chatHelp",
    resume: "resume",
    savePNG: "savePNG",
    saveBranchPNG: "saveBranchPNG",
    source: "sourceEdit",
    draft: "draft",
    boardLabel: "board",
    legend: "legend",
    quoteLabel: "quote",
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
    find: "find",
    findTitle: "find",
    findLabel: "findLabel",
    download: "exportMap",
    exportTitle: "exportMap",
    exportLabel: "exportLabel",
    selectMarkdown: "selectMarkdown",
    saveMarkdown: "saveMarkdown",
    undo: "undo",
    addIdea: "addIdea",
    addTitle: "addIdea",
    removeIdea: "removeIdea",
    moveGroup: "moveGroup",
    removeBranch: "removeBranch",
    newIdeaLabel: "newIdeaName",
    newBranchLabel: "newBranchLabel",
    branchNameLabel: "newBranchName",
    newSubtopicLabel: "optionalSubtopic",
    addSourceLabel: "selectQuote",
    commitIdea: "addIdea",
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
  $("inspector").dataset.tone = route % 6;
  $("routeName").textContent = current.name;
  $("routeName").title = current.name;
  $("sourceCode").textContent = stationCode(route, stop);
  $("quoteLabel").textContent = active.kind
    ? active.kind === "ai"
      ? w("AI suggestion", "AI \u5efa\u8bae")
      : active.kind === "task"
        ? w("Task", "\u5f85\u529e")
        : w("My idea", "\u4e2a\u4eba\u60f3\u6cd5")
    : t("quote");
  $("quote").textContent = active.kind ? active.label : active.quote;
  $("personalNote").textContent = [
    active.status
      ? {
          todo: w("To do", "\u5f85\u529e"),
          doing: w("Doing", "\u8fdb\u884c\u4e2d"),
          done: w("Done", "\u5df2\u5b8c\u6210"),
        }[active.status]
      : null,
    active.due,
    active.note,
  ]
    .filter(Boolean)
    .join(" · ");
  const citations = $("citationLinks");
  citations.replaceChildren();
  if (active.refs?.length) {
    citations.append(element("small", "", w("References", "\u53c2\u8003\u8282\u70b9")));
    for (const uid of new Set(active.refs)) {
      const { route: i, stop: j } = locateUid(map, uid);
      const target = map.routes[i].stops[j];
      if (target.uid !== uid || uid === active.uid) {
        citations.append(
          element("small", "", w("Reference removed", "\u5f15\u7528\u8282\u70b9\u5df2\u79fb\u9664")),
        );
        continue;
      }
      const jump = button(stationCode(i, j) + " · " + target.label + " ↗", () => {
        pick(i, j, "find");
        canvas.locate();
      });
      jump.title = target.quote || target.note || target.label;
      citations.append(jump);
    }
  }
  $("draft").textContent = active.kind ? w("Add to draft", "\u52a0\u5165\u8349\u7a3f") : t("draft");
  $("nodeLinks").textContent =
    w("Connect", "\u5efa\u7acb\u5173\u7cfb") +
    " · " +
    map.relations.filter((r) => [r.from, r.to].includes(active.uid)).length;
  $("quote").scrollTop = 0;
  $("stoplist").replaceChildren(
    ...subgroups(current.stops).flatMap(({ name, entries }) => [
      ...(name ? [element("div", "subheading", name)] : []),
      ...entries.map(({ stop: idea, index: j }) => {
        const b = button(idea.label, () => pick(route, j, "stop"), "stop");
        b.replaceChildren(
          element(
            "span",
            "station-code",
            idea.kind
              ? { note: "✎", task: idea.status === "done" ? "☑" : "☐", ai: "✦ AI" }[idea.kind]
              : stationCode(route, j),
          ),
          element("span", "stop-name", idea.label),
        );
        b.dataset.stop = j;
        b.title = idea.label;
        b.setAttribute("aria-pressed", String(j === stop));
        return b;
      }),
    ]),
  );
  sources.sync();
  const list = $("stoplist"),
    activeItem = list.querySelector('[aria-pressed="true"]');
  if (activeItem && !folded && !$("branchPane").hidden) {
    const rect = activeItem.getBoundingClientRect(),
      bounds = list.getBoundingClientRect();
    if (rect.bottom > bounds.bottom || rect.top < bounds.top)
      list.scrollTop += rect.top - bounds.top - 30;
  }
  $("prev").disabled = map.routes.length < 2;
  $("next").disabled = map.routes.length < 2;
}
function pick(i, j, where) {
  if (i !== route || where === "stop" || where === "find") folded = false;
  if (!map.routes[i]?.stops[j]) return;
  route = i;
  stop = j;
  if (where === "find" || map.routes[route].stops[stop].kind) sources.branch();
  else sources.onPick();
  showPoint();
  canvas.select(route, stop);
  composer.sync(where || "choose");
  assistant.sync?.();
  views.sync();
  rememberView();
  controls();
  if (where === "stop") document.querySelector('[data-stop="' + j + '"]').focus({ preventScroll: true });
}
function render() {
  labels();
  say("mapKind", kind);
  $("mapKind").dataset.kind = kind;
  say("keep", frozen() ? "copyMap" : kind === "stored" ? "saved" : "keep");
  $("title").textContent = map.title;
  const sourceName =
    map.byline || (map.url ? new URL(map.url).hostname : frozen() ? t("snapshotSource") : t("from"));
  $("origin").textContent = map.method ? sourceName + " · " + t(map.method) : sourceName;
  const ideas = map.routes.reduce((total, branch) => total + branch.stops.length, 0);
  if (map.sources.length > 1)
    $("origin").textContent = w(
      map.sources.length + " sources",
      map.sources.length + " \u4efd\u539f\u6587",
    );
  if (!map.sources.length) $("origin").textContent = w("Personal map", "\u4e2a\u4eba\u5bfc\u56fe");
  $("count").textContent =
    map.routes.length +
    " " +
    t(map.routes.length === 1 ? "oneRoute" : "routes") +
    " · " +
    ideas +
    " " +
    t(ideas === 1 ? "oneIdea" : "stops");
  $("overview").setAttribute("aria-expanded", String(!overview));
  say("overview", overview ? "expandMap" : "collapseMap");
  canvas.render(map, lang, route, stop, { frozen: frozen(), overview });
  composer.sync();
  views.sync();
  showPoint();
  controls();
  assistant.sync?.();
}
function load(value, type, id = null, rev = 0, view = {}) {
  clearTimeout(autoTimer);
  assistant.dismiss?.();
  views.reset();
  future = [];
  map = prepare(value);
  invalidHandoff = false;
  kind = type;
  mapID = id;
  revision = rev;
  mapDraftID = undefined;
  route = map.routes[view.route] ? Number(view.route) : 0;
  stop = map.routes[route].stops[view.stop] ? Number(view.stop) : 0;
  history = [];
  cleanMap = type === "stored" ? map : undefined;
  folded = false;
  overview = !!view.overview;
  canvas.reset();
  if (view.canvas) canvas.restore(view.canvas);
  else if (!frozen() && desk.layout()) canvas.restore({ layout: desk.layout(), fitMode: "read" });
  render();
  if (type === "sample") sources.gaps();
  desk.sync();
  decorate();
}
$("overview").onclick = () => {
  overview = !overview;
  render();
  rememberView();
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
$("stoplist").onkeydown = (e) => {
  if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
  e.preventDefault();
  const buttons = [...$("stoplist").querySelectorAll("[data-stop]")];
  const i = buttons.findIndex((button) => Number(button.dataset.stop) === stop);
  pick(
    route,
    Number(buttons[wrap(i + (e.key === "ArrowDown" ? 1 : -1), buttons.length)].dataset.stop),
    "stop",
  );
};
async function pref(key, value) {
  await cove.sql.execute("INSERT OR REPLACE INTO prefs (key,value) VALUES (?,?)", [key, value]);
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
    const showGaps = kind === "sample" && $("reviewBranch").getAttribute("aria-pressed") === "true";
    if (kind === "sample") map = prepare(bookFair(lang));
    render();
    if (showGaps) sources.gaps();
    if ($("editor").open) {
      labelEditor($("targetMap").value === "append");
      say("editStatus", "");
      say("editorRecovery", "");
      count();
    }
    say("status", "");
  } catch {
    say("status", "error");
  } finally {
    busy = false;
    controls();
    trigger.focus({ preventScroll: true });
  }
};
async function refreshResume() {
  [recentDraft] = await recovery.recent();
  controls();
}
function editorState() {
  return {
    mode: "source",
    title: $("inputTitle").value,
    text: $("inputText").value,
    appendTo:
      $("targetMap").value === "append"
        ? mapID || mapDraftID || (kind === "sample" ? "sample" : null)
        : null,
    url: sourceURL,
    byline: chatOrigin ? t("fromChat") : sourceByline,
    nested: $("nestedMode").checked,
    method: manualMode,
  };
}
async function storeEditor() {
  if (!editorDraftID || !recovery) return;
  const id = editorDraftID,
    state = editorState(),
    written = ++editorWrite;
  if (!state.title.trim() && !state.text.trim()) {
    say("editorRecovery", "");
    return;
  }
  say("editorRecovery", "draftSaving");
  try {
    await recovery.save(
      id,
      state.title.trim() || Array.from(state.text.trim()).slice(0, 90).join(""),
      state,
    );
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
function storeMap(removeAfterSave) {
  if (!recovery || kind !== "preview") return;
  mapDraftID ??= crypto.randomUUID();
  const state = { mode: "map", map, mapID, revision, route, stop, canvas: canvas.state(), overview };
  const captured = map;
  desk.saving();
  clearTimeout(autoTimer);
  const draft = mapDraftID;
  if (mapID && desk.autosave()) {
    const publish = () => {
      if (captured !== map || !mapID || kind !== "preview" || draft !== mapDraftID || !desk.autosave())
        return;
      if (
        busy ||
        document.querySelector("dialog[open],.inline-name,.rename-title") ||
        assistant.ghosting?.()
      ) {
        autoTimer = setTimeout(publish, 2000);
        return;
      }
      $("keep").click();
    };
    autoTimer = setTimeout(publish, 4500);
  }
  void recovery
    .save(mapDraftID, map.title, state)
    .then(async () => {
      if (captured === map && kind === "preview") desk.savedDraft();
      if (removeAfterSave) await recovery.remove(removeAfterSave);
      await refreshResume();
    })
    .catch(() => {
      if (captured === map) {
        desk.failed();
        say("status", "draftFailed");
      }
    });
}
async function restoreDraft(id) {
  const state = await recovery.read(id);
  if (!state || $("editor").open) return;
  if ($("shelf").open) $("shelf").close();
  if (state.mode === "source") editor(false, { recovered: state, id });
  else if (state.mode === "map") {
    load(state.map, "preview", state.mapID, state.revision, state);
    mapDraftID = id;

    say("status", "draftPersisted");
  }
}
$("resume").onclick = () => {
  if (recentDraft) void restoreDraft(recentDraft.id).catch(() => say("status", "draftFailed"));
};
function reviewIncoming() {
  if (!ready || busy || document.querySelector("dialog[open]")) return;
  if (pendingSnapshot) {
    const next = pendingSnapshot;
    pendingSnapshot = undefined;
    if (next.invalid) {
      invalidHandoff = true;
      say("status", "missing");
      controls();
      return;
    }
    load(next.map, next.kind, null, 0, next);
    say("status", "");
    return;
  }
  if (frozen()) return;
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
    const input = selection({ text: source.text, url: source.url || "" });
    const existing = await recovery.read(source.id);
    if (!existing) {
      const state = {
        mode: "source",
        text: input.text,
        title: "",
        url: input.url,
        byline: source.domain,
        method: "structure",
      };
      await recovery.save(source.id, Array.from(input.text).slice(0, 90).join(""), state);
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
  const useAI = can("ai.generateLocal") && manualMode === "topics";
  $("topicsMode").checked = useAI;
  say(
    "topicsHelp",
    !can("ai.generateLocal") ? "aiUnavailable" : chromeModel() ? "chromeModel" : "topicsHelp",
  );
  $("structureMode").checked = !useAI;
  explainNesting();
  const size = Array.from(text).length;
  $("length").textContent = size.toLocaleString(lang) + " / 12,000";
  const wasOver = overLimit;
  overLimit = size > MAX_TEXT;
  $("inputText").setAttribute("aria-invalid", String(overLimit));
  if (overLimit) {
    const extra = size - MAX_TEXT;
    $("editStatus").textContent = t(extra === 1 ? "oneTooMany" : "moreText").replace(
      "{count}",
      extra.toLocaleString(lang),
    );
  } else if (wasOver) say("editStatus", "");
  controls();
}
function explainNesting() {
  say("nestedHelp", $("topicsMode").checked ? "nestedAI" : "nestedStructure");
}
function labelDestination() {
  const append = !editing && $("targetMap").value === "append";
  $("blank").hidden = $("template").hidden = append;
  $("editorTitle").textContent = append
    ? w("Add source", "\u8ffd\u52a0\u6765\u6e90")
    : t(editing ? "editTitle" : "newTitle");
  $("titleLabel").textContent = append
    ? w("Source title (optional)", "\u6765\u6e90\u6807\u9898（\u9009\u586b）")
    : t("titleLabel");
  $("build").textContent = append ? w("Review merge", "\u9884\u89c8\u5408\u5e76") : t("build");
}
function labelEditor(append = false) {
  $("sourceTarget").hidden = editing;
  $("startTools").hidden = !!chatOrigin || editing;
  $("targetLabel").textContent = w("Destination", "\u5bfc\u56fe");
  $("targetMap").replaceChildren(
    new Option(w("New map", "\u65b0\u5efa\u5bfc\u56fe"), "new"),
    new Option(w("Add to ", "\u8ffd\u52a0\u5230 ") + map.title, "append"),
  );
  $("targetMap").value = append ? "append" : "new";
  labelDestination();
  $("chatNote").hidden = !chatOrigin;
  say("chatFrom", chatOrigin === "answer" ? "chatAnswer" : "chatSelection");
}
function editor(
  edit,
  { recovered, id = crypto.randomUUID(), passage, web = false, append = false } = {},
) {
  void editorSave.flushPending();
  editorSave = editorAutosave(storeEditor);
  editing = edit;
  chatOrigin = passage?.origin;
  overLimit = false;
  editorDraftID = id;
  $("nestedMode").checked =
    edit && map.routes.some((branch) => branch.stops.some((stop) => stop.subtopic));
  manualMode = edit ? map.method || "structure" : "structure";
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
  labelEditor(
    append ||
      (!!recovered?.appendTo &&
        recovered.appendTo === (mapID || mapDraftID || (kind === "sample" ? "sample" : null))),
  );
  say("editStatus", edit ? "rebuild" : "");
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
$("targetMap").onchange = () => {
  labelDestination();
  scheduleEditorSave();
};
$("nestedMode").onchange = scheduleEditorSave;
$("inputTitle").oninput = scheduleEditorSave;
$("new").onclick = () => editor(false);
$("append").onclick = () => editor(false, { append: true });
$("mergeApply").onclick = () => {
  if (busy || !$("editor").open) return;
  if (sources.commitMerge()) {
    $("editor").close();

    say("status", "applied");
  }
};
$("pageSource").onclick = () => editor(false, { web: true });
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
  if (
    !ready ||
    frozen() ||
    busy ||
    document.querySelector("dialog[open]") ||
    event.target.closest?.("input, textarea, [contenteditable], blockquote")
  )
    return;
  const text = event.clipboardData?.getData("text/plain");
  if (!text?.trim()) return;
  event.preventDefault();
  const structured = outline(text, w("Pasted outline", "\u7c98\u8d34\u7684\u5927\u7eb2"));
  if (structured && Array.from(text).length <= MAX_TEXT) {
    desk.pasteOutline(structured, text);
    return;
  }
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
      const discard = await cove.ui.confirm({ title: t("discard"), message: t("unsavedSource") });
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
          rows = Array.from(
            { length: count },
            (_, i) => available[Math.round((i * (available.length - 1)) / (count - 1))],
          );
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
    if (next.byline) next.sources[0].byline = next.byline;
    if (!editing && $("targetMap").value === "append") {
      sources.preview(next);
      return;
    }
    if (!fitsShelf(next)) {
      $("editStatus").textContent = limitMessage();
      return;
    }
    $("editor").close();
    // Rebuilding can reuse source offsets for unrelated text. Keep the
    // original identity and its incoming links on the saved map.
    load(next, "preview");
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
    if ($("editor").open && !$("mergeDialog").open) $("inputText").focus({ preventScroll: true });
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
  if (isIdea) $("destination").append(new Option(t("newBranch"), "new"));
  $("destination").disabled = !isIdea && map.routes.length === 1;
  $("createdBranch").value = "";
  $("createdLabel").textContent = t("newBranchName");
  $("orderLabel").textContent = w("Idea position", "\u8282\u70b9\u987a\u5e8f");
  orderOptions();
  $("subtopicEdit").hidden = !isIdea;
  $("subtopicName").value = isIdea ? branch.stops[stop].subtopic || "" : "";
  $("editEvidence").hidden = !isIdea || !!branch.stops[stop].kind;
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
function orderOptions() {
  const creating = $("destination").value === "new",
    to = Number($("destination").value);
  $("branchCreator").hidden = !creating;
  $("orderField").hidden = creating || editPart !== "idea";
  if (creating || editPart !== "idea") return;
  const choices = map.routes[to].stops.flatMap((s, i) =>
    to === route && i === stop
      ? []
      : [new Option(w("Before ", "\u6392\u5728\u6b64\u9879\u4e4b\u524d ") + s.label, String(i))],
  );
  $("ideaOrder").replaceChildren(...choices, new Option(w("At the end", "\u672b\u5c3e"), "end"));
  $("ideaOrder").value =
    to === route && stop + 1 < map.routes[to].stops.length ? String(stop + 1) : "end";
}
$("destination").onchange = () => {
  orderOptions();
  editNotice();
};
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
  try {
    let update;
    if (editPart === "idea") {
      const group = $("subtopicName").value.trim();
      const atEnd = $("ideaOrder").value === "end";
      const creating = $("destination").value === "new";
      const target = creating ? map.routes.length : destination;
      const title = $("createdBranch").value.trim();
      if (creating && !title) {
        $("createdBranch").focus();
        return;
      }
      const renamed = editMap(map, {
        part: "idea",
        route,
        stop,
        destination: route,
        name,
        subtopic: group,
      });
      if (creating) renamed.map.routes.push({ name: title, stops: [] });
      const before = creating || atEnd ? undefined : Number($("ideaOrder").value);
      update = moveNode(renamed.map, {
        part: "idea",
        route,
        stop,
        destination: target,
        before,
        subtopic: group,
      });
    } else update = editMap(map, { part: editPart, route, stop, destination, name });
    if (JSON.stringify(map.routes) !== JSON.stringify(update.map.routes)) {
      applyChange(update);
      say("status", "applied");
    }
  } catch (error) {
    $("nodeStatus").textContent =
      error.message === limitMessage()
        ? error.message
        : t(error.message === "invalidSubtopic" ? "invalidSubtopic" : "invalidName");
    return;
  }
  $("mapEditor").close();
  $(editPart === "idea" ? "editIdea" : editPart === "group" ? "moveGroup" : "editBranch").focus({
    preventScroll: true,
  });
};
$("keep").onclick = async () => {
  if (busy || kind === "stored") return;
  clearTimeout(autoTimer);
  const creatingCopy = frozen();
  busy = true;
  controls();
  const id = mapID || crypto.randomUUID();
  try {
    if (!fitsShelf(map)) {
      notify(limitMessage());
      return;
    }
    const originalID = mapID,
      original = map,
      originalRevision = revision;
    const saved = await shelf.save(id, map, revision);
    if (original !== map || originalID !== mapID || originalRevision !== revision) return;
    if (!saved) {
      mapID = null;
      revision = 0;
      storeMap();
      say("status", "conflict");
      return;
    }
    mapID = id;
    revision++;
    kind = "stored";
    cleanMap = map;
    rememberView();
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
    if (creatingCopy && kind === "stored") $("editIdea").focus({ preventScroll: true });
  }
};
$("draft").onclick = workbench.quote;
function limitMessage() {
  return w(
    "This map is too large to save. Use a shorter passage or start a separate map.",
    "\u5bfc\u56fe\u8d85\u8fc7\u672c\u5730\u5b58\u50a8\u9650\u5236，\u8bf7\u7f29\u77ed\u9009\u6bb5\u6216\u53e6\u5efa\u5bfc\u56fe。",
  );
}
function applyChange(update) {
  if (busy || frozen()) throw Error(t("working"));
  const result = prepare({ ...update.map, customized: true });
  if (!fitsShelf(result)) throw Error(limitMessage());
  future = [];
  history.push({ map, route, stop, kind });
  if (history.length > 30) history.shift();
  map = result;
  invalidHandoff = false;
  route = update.route;
  stop = update.stop;
  kind = "preview";
  folded = overview = false;
  render();
  say("status", "applied");
  storeMap($("mergeDialog").open && editorDraftID !== mapDraftID ? editorDraftID : undefined);
}

function undo(redo = false) {
  const from = redo ? future : history,
    to = redo ? history : future;
  if (busy || !from.length || frozen()) return;
  to.push({ map, route, stop, kind });
  const previous = from.pop();
  ({ map, route, stop } = previous);
  kind = map === cleanMap ? "stored" : mapID ? "preview" : previous.kind;
  folded = false;
  render();
  say("status", redo ? "applied" : "undone");
  if (kind === "preview") storeMap();
  else if (mapDraftID) {
    clearTimeout(autoTimer);
    void recovery.remove(mapDraftID).then(refreshResume, () => say("status", "draftFailed"));
    mapDraftID = undefined;
  }
  (history.length ? $("undo") : $("keep").disabled ? $("find") : $("keep")).focus();
}
$("undo").onclick = () => undo();
$("redo").onclick = () => undo(true);
document.addEventListener("keydown", (event) => {
  if (
    (event.metaKey || event.ctrlKey) &&
    ["z", "y"].includes(event.key.toLowerCase()) &&
    !document.querySelector("dialog[open]") &&
    !event.target.closest?.("input,textarea,[contenteditable]")
  ) {
    event.preventDefault();
    undo(event.shiftKey || event.key.toLowerCase() === "y");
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
  sourceChoices = unusedExcerpts(map);
  $("newIdeaName").value = "";
  $("newIdeaSubtopic").value = map.routes[route].stops[stop].subtopic || "";
  $("newBranchName").value = "";
  $("newQuote").hidden = true;
  $("newQuote").textContent = "";
  $("newBranchField").hidden = true;
  $("newIdeaBranch").replaceChildren(
    ...map.routes.map((branch, i) => new Option(branch.name, String(i))),
    new Option(t("newBranch"), "new"),
  );
  $("newIdeaBranch").value = String(route);
  $("addSource").replaceChildren(
    new Option(t("quotePlaceholder"), ""),
    ...sourceChoices.map(
      ({ quote }, i) => new Option(quote.length > 92 ? quote.slice(0, 92) + "…" : quote, String(i)),
    ),
  );
  const noQuotes = sourceChoices.length === 0;
  $("addSource").disabled = noQuotes;
  $("commitIdea").disabled = true;
  say(
    "addStatus",
    noQuotes
      ? map.sourceLimited
        ? "savedSourceOnly"
        : "noQuotes"
      : map.sourceLimited
        ? "sourceSample"
        : "",
  );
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
  $("newQuote").textContent = index ? sourceChoices[Number(index)].quote : "";
  $("commitIdea").disabled = !index;
  say("addStatus", map.sourceLimited ? "sourceSample" : "");
};
$("commitIdea").onclick = () => {
  const to = $("newIdeaBranch").value,
    index = $("addSource").value;
  if (!index || (to === "new" && !$("newBranchName").value.trim())) {
    say("addStatus", "invalidNewIdea");
    return;
  }
  try {
    applyChange(
      addIdea(
        map,
        Number(to),
        $("newIdeaName").value,
        sourceChoices[Number(index)].quote,
        to === "new" ? $("newBranchName").value : "",
        $("newIdeaSubtopic").value,
        sourceChoices[Number(index)].id,
      ),
    );
    $("addDialog").close();
    say("status", "addSuccess");
    document.querySelector('[data-stop="' + stop + '"]')?.focus({ preventScroll: true });
  } catch (error) {
    say(
      "addStatus",
      ["invalidNewIdea", "branchLimit", "shareLimit"].includes(error.message) ? error.message : "error",
    );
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
  $("findResults").replaceChildren(
    ...hits.map(({ path, route, stop }) =>
      button(
        path,
        () => {
          $("findDialog").close();
          pick(route, stop, "find");
          canvas.locate();
          const hit = document.querySelector('[data-stop="' + stop + '"]');
          hit?.focus();
          hit?.scrollIntoView({ block: "nearest" });
        },
        "record",
      ),
    ),
  );
  say("findStatus", query.trim() && !hits.length ? "findNone" : "");
}
$("findInput").oninput = updateSearch;

async function openSaved(id, r, j, uid) {
  const [row] = await cove.sql.query("SELECT body,revision FROM maps WHERE id=? AND trashed IS NULL", [
    id,
  ]);
  if (!row) {
    say("status", "missing");
    return false;
  }
  const value = prepare(JSON.parse(row.body));
  if (uid) {
    const loc = locateUid(value, uid);
    if (value.routes[loc.route].stops[loc.stop].uid !== uid) {
      say("status", "missing");
      return false;
    }
    r = loc.route;
    j = loc.stop;
  }
  const [prefRow] = await cove.sql.query("SELECT value FROM prefs WHERE key=?", ["view:" + id]);
  let saved;
  try {
    saved = JSON.parse(prefRow?.value || "null");
  } catch {}
  const view = r !== undefined ? { route: r, stop: j } : saved?.revision === row.revision ? saved : {};
  load(value, "stored", id, Number(row.revision), view);
  if (r !== undefined) canvas.locate();
  say("status", "");
  return true;
}
$("library").onclick = () => shelf.open();
$("related").onclick = () => shelf.related();
document.addEventListener("keydown", (e) => {
  if (
    (e.ctrlKey || e.metaKey) &&
    e.key.toLowerCase() === "f" &&
    ready &&
    !busy &&
    !document.querySelector("dialog[open]")
  ) {
    e.preventDefault();
    $("find").click();
  }
});
render();
try {
  await cove.ready;
  const sync = (ctx) => {
    document.body.dataset.surface = ctx.surface;
    if (ready) output.sync();
    const handoff = ctx.surface === "panel" && ctx.handoff;
    if (handoff && handoff.id !== lastHandoff) {
      lastHandoff = handoff.id;
      const next = readHandoff(handoff);
      if (next) pendingSnapshot = next;
      else pendingSnapshot = { invalid: true };
      controls();
      if (ready && kind !== "preview") reviewIncoming();
      return;
    }
    if (frozen() || ctx.mindMap || pendingSnapshot) return;
    const text = readChatPassage(ctx);
    const source = ctx.browserSelection;
    if (text) pendingChat = { text, origin: ctx.suggestedText.origin };
    else if (
      ctx.surface === "panel" &&
      source?.format === "cove.browser-selection/1" &&
      !pendingWeb &&
      source.id !== importID &&
      typeof source.id === "string" &&
      source.id &&
      cove.supports?.("ui.acceptBrowserSelection")
    )
      pendingWeb = source;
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
    shelfMigration,
    shelfMigration4,
    shelfMigration5,
    spaceMigration,
  ]);
  recovery = recoveryStore(cove.sql);
  shelf = createShelf({
    sql: cove.sql,
    getLang: () => lang,
    getCurrent: get,
    notify,
    templates: () => desk.templates(),
    createMap: () => editor(false),
    board: () => space.open(),
    openMap: async (id, r, j, sourceHit, uid) => {
      if (!(await openSaved(id, r, j, uid))) return false;
      if (sourceHit) {
        desk.panel(true);
        sources.jump(sourceHit);
      }
      await pref("last", id);
    },
    openCopy: async (value) => {
      load(value, "preview");
      storeMap();
      say("status", "pending");
    },
    restoreDraft,
    discardDraft: async (id) => {
      await recovery.remove(id);
      if (mapDraftID === id) {
        clearTimeout(autoTimer);
        mapDraftID = undefined;
      }
      if (editorDraftID === id) editorDraftID = undefined;
      await refreshResume();
    },
    onDelete: (id) => {
      if (mapID !== id) return;
      if (kind === "stored") load(bookFair(lang), "sample");
      else {
        mapID = null;
        revision = 0;
        storeMap();
      }
    },
  });
  const prefs = Object.fromEntries(
    (
      await cove.sql.query(
        "SELECT key,value FROM prefs WHERE key IN ('lang','last','appearance','desk4')",
      )
    ).map((r) => [r.key, r.value]),
  );
  appearance.restore(prefs.appearance);
  desk.restore(prefs.desk4);
  lang = prefs.lang === "zh" ? "zh" : "en";
  const ctx = cove.ui.getContext();
  const snapshot = ctx.surface === "panel" && readPanelMap(ctx.mindMap);
  if (!pendingSnapshot && ctx.surface === "panel" && ctx.mindMap && !snapshot)
    pendingSnapshot = { invalid: true };
  if (!pendingSnapshot) {
    if (snapshot) load(snapshot.map, snapshot.kind, null, 0, snapshot);
    else if (prefs.last) await openSaved(prefs.last);
    if (kind === "sample") load(bookFair(lang), "sample");
  } else if (pendingSnapshot.invalid) load(bookFair(lang), "sample");
  if (pendingSnapshot && !pendingSnapshot.invalid) {
    const next = pendingSnapshot;
    pendingSnapshot = undefined;
    load(next.map, next.kind, null, 0, next);
  }
  cove.actions.register("map.branches", () =>
    pendingSnapshot || invalidHandoff ? { items: [] } : workbench.records(),
  );
  if (frozen()) pendingChat = pendingWeb = undefined;
  ready = true;
  controls();
  await refreshResume();
  reviewIncoming();
} catch {
  say("status", "startup");
}
