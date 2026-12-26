let state;
let selection;
let busy = false;
let committing = false;
let version = 0;
let draft;
let resetSuggestions;
let selectedOnly = false;
let replaceId;
let timer;
let drag;
const grip = $("grip");
const library = $("library");
const stage = $("stage");
const home = $("home");
let tabsAvailable = false;
const undo = () => state?.mode === "undo";
const modal = () => document.querySelector("dialog[open]");
const textCount = (n, singular) => `${n} ${singular}${n === 1 ? "" : "s"}`;

function message(text, persistent = false) {
  clearTimeout(timer);
  $("notice").hidden = !text;
  $("notice").textContent = text;
  if (text && !persistent) timer = setTimeout(() => message(state?.conflict || "", true), 3600);
}

function draw() {
  const selected = selection.ids;
  const n = selected.length, count = state.tabs.length;
  const map = new Map(state.tabs.map(tab => [tab.id,tab]));
  const restoring = undo();
  document.body.dataset.mode = state.mode;
  $("openCount").textContent = restoring ? textCount(state.pulledCount ?? count,"pulled tab") : textCount(state.total,"open tab");
  $("openCount").disabled = !count;
  const refreshLabel = restoring ? "Refresh return" : "Refresh tabs and reset selection";
  $("refresh").title = refreshLabel;
  $("refresh").setAttribute("aria-label", refreshLabel);
  $("count").textContent = restoring && state.pulledCount > n ? n + " of " + state.pulledCount : n;
  $("noun").textContent = restoring ? "ready to return" : "selected";
  $("browse").disabled = !count;
  $("find").hidden = !count;
  $("adjust").hidden = restoring || !selection.limit;
  $("undoEdit").hidden = restoring || !selection.back.length;
  $("redoEdit").hidden = restoring || !selection.forward.length;
  $("pager").hidden = selection.lastPage === 0;
  $("prevPage").disabled = selection.current.page === 0;
  $("nextPage").disabled = selection.current.page === selection.lastPage;
  const range = selection.start + 1 === selection.end ? selection.end : (selection.start + 1) + "–" + selection.end;
  $("pageRange").textContent = n ? range + " / " + n : "";
  $("adjust").textContent = n > 4 ? `View all ${n}` : "Drag to adjust";
  $("dismiss").hidden = !restoring;
  $("action").disabled = busy || !n;
  $("action").firstElementChild.textContent = restoring
    ? (state.conflict ? "Review return" : "Return tabs")
    : "Pull into new window";
  $("action").lastElementChild.textContent = restoring ? "↩" : "↗";
  $("empty").hidden = n > 0;
  $("empty").classList.toggle("pick", !restoring && count > 0);
  if (!n) {
    $("empty").querySelector("h1").textContent = restoring ? "No tabs to return" : count ? "Pick your tabs" : "No available tabs";
    $("empty").querySelector("p").textContent = restoring ? state.conflict : count
      ? "Choose pages to pull together. Your current tabs stay open."
      : "Open a regular web page in this window. Pinned, grouped, audible and split tabs stay put.";
    $("emptyAction").textContent = restoring ? "Clear this return" : count ? "Browse tabs" : "Check again";
  }
  grip.hidden = restoring || !selection.limit;
  grip.setAttribute("aria-valuemax", selection.limit);
  grip.setAttribute("aria-valuenow", n);
  grip.setAttribute("aria-valuetext", `${n} of ${selection.limit} available tabs`);
  grip.querySelector("output").textContent = drag ? `${n} / ${selection.limit}` :
    n === selection.limit ? "← Drag for fewer" : n === 0 ? "Drag for more →" : "← Fewer · More →";
  const visible = selected.slice(selection.start,selection.end);
  scene.display(visible.map(id => map.get(id)), !restoring, removeTab,
    !restoring && count > n ? swap : null);
  const extra = restoring ? [] : selection.current.order.slice(n,n + 3);
  scene.rail(extra.map(id => map.get(id)), addTab);
}

function addTab(id) {
  if (busy || undo() || drag) return;
  selection.select([...selection.ids, id]);
  draw();
}

function removeTab(id) {
  if (busy || undo() || drag) return;
  selection.select(selection.ids.filter(item => item !== id));
  draw();
}

function editHistory(redo) {
  if (busy || undo() || drag) return;
  selection.travel(redo);
  draw();
}

function pageBy(direction) {
  if (busy || drag) return;
  selection.browse(selection.current.page + direction);
  draw();
}

function clearSelection() {
  modal()?.close();
  drag = draft = selection = state = replaceId = resetSuggestions = undefined;
  document.body.classList.remove("dragging");
  scene.clear();
  $("choices").replaceChildren();
  $("swapTitle").textContent = $("search").value = "";
  $("empty").querySelector("p").textContent = "";
  message("");
}

function showHome(status = "", preserveWipe = false) {
  ++version;
  if (!preserveWipe) tabMotion.cancel();
  clearSelection();
  busy = false;
  stage.inert = false;
  stage.hidden = true;
  home.hidden = false;
  document.body.dataset.mode = "home";
  $("homeStatus").textContent = status;
  $("connectTabs").disabled = false;
  $("chromeSetup").disabled = false;
}

function updateSurface() {
  const context = cove.ui.getContext();
  // The Chat workspace and the extension both report "panel".
  const inChrome = context.surface === "panel" && !cove.supports("ui.requestExpand");
  const methods = ["list", "prepare", "commit"];
  const hasSDK = methods.every(method => typeof cove.browser?.tabs?.[method] === "function");
  const enabled = inChrome && hasSDK && methods.every(method => cove.supports("browser.tabs." + method));
  if (!committing && undo() && state.returnId && context.endedTabReturn === state.returnId)
    showHome("This return has ended. Connect again to review this window.");
  if (enabled !== tabsAvailable || document.body.dataset.mode === "loading") showHome();
  tabsAvailable = enabled;
  $("setupGuide").hidden = inChrome || !hasSDK;
  $("panelGuide").hidden = !inChrome || !hasSDK || enabled;
  $("hostGuide").hidden = hasSDK;
  $("connectGuide").hidden = !enabled;
  $("chromeSetup").hidden = inChrome || !hasSDK || !cove.supports("ui.openChromeSetup") || !cove.ui.openChromeSetup;
}

function adopt(next) {
  if (!next?.ok || !["pick", "undo"].includes(next.mode) || !Array.isArray(next.tabs) ||
      !Array.isArray(next.selected) || !next.token) throw new Error("Tab review unavailable.");
  clearSelection();
  state = next;
  selection = new TabSelection(next.tabs, next.selected);
  home.hidden = true;
  stage.hidden = false;
  stage.inert = busy = false;
  draw();
  if (selection.ids.length && next.conflict) message(next.conflict, true);
}

// Chrome and service errors may contain URLs. Only show actionable, known messages.
function recovery(error, connecting) {
  switch (error?.code) {
    case "app_view_expired": case "refresh_required": case "app_unavailable":
      return "Reopen PULL from Apps in Ask Cove to refresh this session.";
    case "extension_disconnected":
      return "Pair Ask Cove again in Cove Settings, then open PULL.";
    case "service_unreachable":
      return "Open Cove on this Mac, then try Connect tabs again.";
    case "tabs_permission":
      return "Select Connect tabs, then allow tab access in the Chrome prompt.";
    case "tabs_hidden":
      return "Bring this Chrome window to the front and try again.";
    case "tab_commit_unknown":
      return "Chrome may have moved the tabs. Choose Connect tabs to check for a pending return.";
    case "tabs_storage":
      return "Ask Cove couldn’t save the return. The first tab is back in place. Try a smaller selection.";
    case "tabs_manual_return":
      return "Ask Cove couldn’t save the return. Check the new window and drag the first tab back if needed.";
    case "app_operation_unavailable":
      return "Check which Ask Cove extension is paired, then reopen PULL from Apps.";
  }
  if (/^Open Ask Cove in a regular/.test(error?.message)) return "Open PULL in a regular Chrome window.";
  if (/^Allow tab access/.test(error?.message)) return "Connect tabs again and allow tab access in Chrome.";
  if (/^Chrome could not move every tab/.test(error?.message))
    return "Some tabs stayed behind. Connect again to review the tabs that moved.";
  return connecting ? "Reopen PULL from Apps, then choose Connect tabs and approve sharing." :
    "The tabs or review changed. Connect again to review the current tabs.";
}

async function connect() {
  if (busy || !tabsAvailable || drag) return;
  const refreshing = state?.mode === "pick";
  showHome("Review this window in Ask Cove.");
  const current = version;
  $("connectTabs").disabled = busy = true;
  try {
    const next = await cove.browser.tabs.list();
    if (current !== version) return;
    if (next?.permissionDenied) return showHome("Chrome did not grant access. Choose Connect tabs to try again.");
    if (next?.cancelled) return showHome("Cancelled. No tabs shared.");
    adopt(next);
    if (refreshing && next.mode === "pick" && next.tabs.length)
      message("Selection reset. Review the new suggestions before moving tabs.");
  } catch (error) {
    if (current === version) showHome(recovery(error, true));
  }
}

async function apply(action) {
  if (busy || !tabsAvailable || !state || drag || modal()) return;
  const ids = action === "dismiss" ? [] : selection.ids;
  if (action !== "dismiss" && !ids.length) return;
  const current = ++version;
  stage.inert = busy = true;
  message("Review in Ask Cove.", true);
  try {
    // Only the host can authorize this exact snapshot and set of tab handles.
    const result = await cove.browser.tabs.prepare({action, token: state.token, ids});
    if (current !== version) return;
    message("");
    if (result?.cancelled) {
      message(state.conflict || "", true);
      return;
    }
    if (!result?.ok || !result.approval) throw new Error("Review unavailable.");
    if (action !== "dismiss" && !result.dismissed) {
      const proceed = await tabMotion.play(action, result.returnedCount ?? ids.length);
      if (current !== version) return;
      if (!proceed || document.hidden) {
        message("Cancelled. No tabs moved.");
        return;
      }
    }
    committing = true;
    const next = await cove.browser.tabs.commit({approval: result.approval});
    if (current !== version) return;
    if (!next?.ok) throw new Error("Connect again to review tabs.");
    tabMotion.clear(true);
    const notice = action === "pull" ? "Tabs moved. Return them from Ask Cove in either window." :
      next.dismissed || action === "dismiss" ? "Windows kept separate." :
      next.skippedCount ? "Returned " + textCount(next.returnedCount,"tab") + ". Skipped " + next.skippedCount + "." :
      "Tabs returned.";
    if (next.mode === "home") return showHome(notice, true);
    adopt(next);
    if (!next.conflict) message(notice);
  } catch (error) {
    if (current === version) showHome(recovery(error, false));
  } finally {
    committing = false;
    if (current === version) {
      tabMotion.clear(false);
      stage.inert = busy = false;
    }
  }
}

function act() {
  return apply(undo() ? "restore" : "pull");
}

function list() {
  const query = $("search").value.toLocaleLowerCase().trim();
  const choices = $("choices");
  choices.replaceChildren();
  const results = state.tabs.filter(t => (!selectedOnly || draft.has(t.id)) &&
    (replaceId == null || !draft.has(t.id)) &&
    `${t.title} ${t.host}`.toLocaleLowerCase().includes(query));
  $("filterSelected").setAttribute("aria-pressed",selectedOnly);
  $("available").textContent = textCount(results.length,"tab") + (query ? " found" : undo() ? " pulled" : " available");
  $("summary").textContent = replaceId != null ? "Choose a replacement" :
    `${draft.size} ${undo() ? "ready to return" : "selected"}`;
  for (const tab of results) {
    const row = element("button");
    const info = element("span", null, "info");
    const label = element("b", tab.title);
    label.dir = "auto";
    const status = undo() ? (draft.has(tab.id) ? "Will return" : "Will stay in place") : tab.reason;
    info.append(label, element("small",`${tab.host} · ${status}`));
    const mark = element("span", replaceId != null ? "⇄" : draft.has(tab.id) ? "✓" : undo() ? "–" : "+");
    row.dataset.id = tab.id;
    row.title = `${tab.title}\n${tab.host}`;
    row.append(initial(tab),info,mark);
    row.setAttribute("aria-pressed",draft.has(tab.id));
    if (replaceId != null) row.onclick = () => {
      const next = selection.ids.map(id => id === replaceId ? tab.id : id);
      selection.select(next);
      library.close();
      draw();
    };
    else if (undo()) row.setAttribute("aria-disabled","true");
    else row.onclick = () => {
      if (draft.has(tab.id)) draft.delete(tab.id);
      else draft.add(tab.id);
      row.setAttribute("aria-pressed",draft.has(tab.id));
      mark.textContent = draft.has(tab.id) ? "✓" : "+";
      $("summary").textContent = `${draft.size} selected`;
      if (selectedOnly) list();
    };
    choices.append(row);
  }
  if (!results.length) choices.append(element("p",selectedOnly ? "No selected tabs match. Turn off Selected only to see more." : "No matching tabs."));
}

function browse() {
  openLibrary(null);
}

function swap(tab) {
  openLibrary(tab);
}

function openLibrary(replacing) {
  if (!state || busy || drag || !state.tabs.length) return;
  replaceId = replacing?.id;
  draft = new Set(selection.ids);
  resetSuggestions = undefined;
  selectedOnly = false;
  $("libraryTitle").textContent = replacing ? "Replace tab" : undo() ? "Pulled tabs" : "Edit selection";
  $("swapTitle").hidden = !replacing;
  $("swapTitle").textContent = replacing ? replacing.title + " · " + replacing.host : "";
  $("filterSelected").hidden = !!replacing;
  $("done").textContent = replacing ? "Cancel" : "Done";
  $("search").value = "";
  $("reset").hidden = undo() || !!replacing;
  list();
  library.showModal();
  $("search").focus();
}

function changeSize(n) {
  const before = selection.current;
  const size = Math.max(0,Math.min(n,selection.limit));
  if (size === before.size) return;
  selection.resize(size);
  if (!drag) selection.commit(before);
  draw();
}
function stopDrag(cancel = false) {
  if (!drag) return;
  if (cancel) selection.current = drag.before;
  else selection.commit(drag.before);
  drag = null;
  document.body.classList.remove("dragging");
  scene.release();
  draw();
}

grip.onpointerdown = e => {
  if (busy || drag || e.button !== 0 || undo()) return;
  grip.setPointerCapture(e.pointerId);
  scene.grab();
  drag = {id:e.pointerId,x:e.clientX,before:selection.current};
  document.body.classList.add("dragging");
  draw();
};
grip.onpointermove = e => {
  if (drag?.id !== e.pointerId) return;
  const dx = e.clientX - drag.x;
  const step = Math.max(23, Math.min(68,innerWidth * .05));
  scene.drag(dx);
  changeSize(drag.before.size + Math.round(dx/step));
};
grip.onlostpointercapture = grip.onpointercancel = () => stopDrag(true);
grip.onpointerup = () => stopDrag();
$("adjust").onclick = () => selection.ids.length > 4 ? browse() : grip.focus();
$("prevPage").onclick = () => pageBy(-1);
$("nextPage").onclick = () => pageBy(1);
$("undoEdit").onclick = () => editHistory(false);
$("redoEdit").onclick = () => editHistory(true);
$("search").oninput = list;
$("filterSelected").onclick = () => { selectedOnly = !selectedOnly; list(); };
$("reset").onclick = () => {
  resetSuggestions = state.selected;
  draft = new Set(resetSuggestions);
  list();
};
$("done").onclick = () => {
  if (!undo() && replaceId == null) selection.select([...draft], resetSuggestions);
  library.close();
  draw();
};
$("find").onclick = $("openCount").onclick = $("browse").onclick = browse;
$("help").onclick = () => $("instructions").showModal();
$("action").onclick = act;
$("dismiss").onclick = () => apply("dismiss");
$("emptyAction").onclick = () => undo() ? apply("dismiss") : state.tabs.length ? browse() : connect();
$("cancel").onclick = () => {
  if (busy) return;
  showHome();
  $("connectTabs").focus();
};
$("connectTabs").onclick = $("refresh").onclick = connect;
$("chromeSetup").onclick = async () => {
  if (busy || !cove.supports("ui.openChromeSetup")) return;
  const current = version;
  $("chromeSetup").disabled = true;
  try {
    await cove.ui.openChromeSetup();
  } catch {
    if (current === version) $("homeStatus").textContent = "In Cove, open Settings → General → Chrome extension.";
  } finally {
    $("chromeSetup").disabled = false;
  }
};
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.onclick = e => {
    if (e.target === dialog && !dialog.matches(":hover")) dialog.close();
  };
}
document.addEventListener("keydown", e => {
  if (e.repeat && e.key === "Enter") { e.preventDefault(); return; }
  if (modal() || e.altKey || !state || busy) return;
  if (e.metaKey || e.ctrlKey) {
    if (e.key.toLowerCase() === "z" && !undo()) {
      e.preventDefault();
      editHistory(e.shiftKey);
    }
    return;
  }
  if (e.key === "Escape") {
    if (drag) stopDrag(true);
    else $("cancel").click();
  } else if (drag) return;
  else if (e.key === "?") $("help").click();
  else if (e.key === "/") { e.preventDefault(); browse(); }
  else if (e.key === "PageUp" || e.key === "PageDown") {
    e.preventDefault();
    pageBy(e.key === "PageUp" ? -1 : 1);
  }
  else if (e.key === " " || e.key === "Enter") {
    if (e.target.closest("button")) return;
    e.preventDefault();
    if (e.key === " ") browse();
    else act();
  } else if (!undo() && !drag && ["ArrowLeft","ArrowDown","ArrowRight","ArrowUp","Home","End"].includes(e.key)) {
    e.preventDefault();
    const count = selection.ids.length;
    const next = {ArrowLeft:count-1,ArrowDown:count-1,ArrowRight:count+1,ArrowUp:count+1,Home:0,End:state.tabs.length};
    changeSize(next[e.key]);
    grip.focus();
  }
});

async function start() {
  try {
    if (!window.cove) throw new Error("Cove is required.");
    await cove.ready;
    cove.ui.onContextChange(updateSurface);
    updateSurface();
  } catch {
    showHome("Open this Mini App in Cove or the paired Ask Cove side panel.");
    $("setupGuide").hidden = false;
  }
}

window.addEventListener("pagehide", () => showHome());
start();
