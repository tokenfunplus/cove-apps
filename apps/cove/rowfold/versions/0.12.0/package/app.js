import { markdownTables, markdownTable, scanGrid, scannedTable, textGrid, alignment } from "./intake.js";
import { guide } from "./tour.js";
import { t, zh, language } from "./locale.js";
import { storedTable, selectionTable, extensionRows, revisits, repeatedPrices, mapColumns, suggestColumn, pageIdentity, priceHistory, distinctHeaders, renameColumns, settings, validate, parse, planAppend, planUpdate, csv, snapshot, sharedState, browserTable, reference, bytes } from "./table.js";
import { comparison, button, element } from "./compare.js";
import { mixedRatings } from "./metrics.js";

const steps = [[{"sql":"CREATE TABLE collections(id TEXT PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, revision INTEGER NOT NULL, updated INTEGER NOT NULL)","params":[]}],[{"sql":"CREATE TABLE drafts(id TEXT PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, updated INTEGER NOT NULL)","params":[]}],[{"sql":"CREATE TABLE preferences(id TEXT PRIMARY KEY, value TEXT NOT NULL)","params":[]}]];
const sample = {
  headers: ["Book", "Price", "Shipping", "Rating"],
  rows: [["Tide Pools", "£12.50", "£2.00", "4.7 ★"], ["The Long Way Home", "£8.00", "£4.50", "4.3 ★"],
    ["The Atlas of Trees", "£11.00", "£0.00", "4.8 ★"], ["Quiet Cities", "£9.75", "£1.50", "4.6 ★"],
    ["Studio Notes", "£15.00", "£0.50", "4.9 ★"], ["The Night Ferry", "£10.00", "£3.50", "4.4 ★"]],
  sources: Array(6).fill("Sample"),
};
const get = id => document.getElementById(id);
let statusMessage = "";
const say = message => { statusMessage = message; get("status").textContent = t(message); };
const confirm = ({title,message}) => cove.ui.confirm({title:t(title),message:t(message)});
const title = get("title");
let data, view, record, staged, dirty, busy, offline, token, ready = false, lastHandoff;
let activeRevision = 0, shareIndex = 0, lastMerge;
let linkedBatch, stagedBatch, deliveryDraft, draftOrigin;
// The Chat panel should still open the latest saved table for context review.
const pickerPanel = () => cove.ui.getContext().surface === "panel" && !cove.supports("ui.reviewContext");
let session, linkedHandles, stagedSession, stagedAnchors, activeDraft, writing = Promise.resolve();
const detail = get("web-detail");
const matches = get("page-matches");
const priorMatch = get("match-previous"), nextMatch = get("match-next"), currentMatch = get("match-locate");
const tour = guide({
  get,
  openPractice: (table,close) => guard(async () => {
    if (!await discard()) return;
    if (staged || !get("intake").hidden) return;
    close();
    expand("shelf",false);
    // A collapsed import can still hold a pasted list or a file preview.
    display(table,t("Practice book list"));
    say("Practice table · Set a budget, star a book and save to keep it.");
    title.focus();
  })()
});
function clearDraft() {
  const id = activeDraft;
  activeDraft = undefined;
  if (id) queueDraft(() => cove.sql.execute("DELETE FROM drafts WHERE id=?", [id]));
}
function queueDraft(task) {
  writing = writing.then(task).then(() => observe(true)).catch(() => {
    say("Draft recovery unavailable. Save before closing.");
  });
}
// A reviewed browser delivery may replace the entire panel. Only a draft
// based on this exact saved revision can be offered as its continuation.
function draftBody(table,state,saved) {
  return JSON.stringify({...storedTable(table),state,...(saved && {resume:{id:saved.id,revision:saved.revision}})});
}
function retireOrigin(draft) {
  if (draft) queueDraft(()=>cove.sql.execute("DELETE FROM drafts WHERE id=? AND updated=?",[draft.id,draft.updated]));
}
function checkpoint() {
  if (!ready || offline) return;
  const id = activeDraft ??= crypto.randomUUID();
  const revision = activeRevision, origin = draftOrigin;
  const saved = pickerPanel() || record?.continuing ? record : undefined;
  queueDraft(async () => {
    if (id !== activeDraft || revision !== activeRevision || !dirty) return;
    const body = draftBody(data,view.state(),saved);
    await cove.sql.execute("INSERT OR REPLACE INTO drafts(id,title,body,updated) VALUES(?,?,?,?)",
      [id, title.value.trim() || "Untitled", body, Date.now()]);
    if (origin && origin === draftOrigin && id === activeDraft) {
      draftOrigin = undefined;
      retireOrigin(origin);
    }
    if (revision === activeRevision && dirty && id === activeDraft)
      say(saved && pickerPanel() ? "Draft ready · Pick another page or save." : "Draft backed up locally · Recover from Saved.");
  });
}
function release(close = true) {
  const prev = session;
  session = linkedHandles = linkedBatch = undefined;
  markActive();
  matches.hidden = true;
  priorMatch.onclick = nextMatch.onclick = currentMatch.onclick = matches.onkeydown = null;
  detail.textContent = "";
  view?.link(null);
  get("comparison").querySelectorAll(".locate").forEach(el => el.remove());
  if (close && prev) void prev.close().catch(()=>{});
}
function linkPage(link, handles, batch = linkedBatch) {
  linkedBatch = batch;
  session = link;
  linkedHandles = handles;
  let timer, hover, cursor = 0, available = [];
  // This cursor follows the visible ranking. Only handles issued for the
  // current document are valid after a page turn. Never persist the cursor.
  function showMatch() {
    const row = available[cursor];
    const name = row && (data.rows[row.i][0]?.trim() || t("Row") + " " + (row.i + 1));
    const label = row ? t("Locate") + " " + (row.place ? "#" + row.place + " · " : "") + name : t("No matches on this page");
    get("match-label").textContent = label;
    currentMatch.title = label;
    get("match-count").textContent = row ? (cursor + 1) + " / " + available.length : "";
    currentMatch.disabled = !row;
    priorMatch.disabled = nextMatch.disabled = available.length < 2;
    matches.hidden = false;
  }
  function jump(index) {
    if (session !== link || !available.length || busy || offline || staged) return;
    clearTimeout(hover);
    cursor = (index + available.length) % available.length;
    showMatch();
    const anchor = handles[available[cursor].i];
    void link.locate(anchor).catch(error => {
      if (session === link && handles[available[cursor]?.i] === anchor) report(error);
    });
  }
  currentMatch.onclick = () => jump(cursor);
  priorMatch.onclick = () => jump(cursor - 1);
  nextMatch.onclick = () => jump(cursor + 1);
  matches.onkeydown = event => {
    if (event.altKey || event.metaKey || event.ctrlKey || !available.length) return;
    const target = {ArrowLeft:cursor - 1, ArrowRight:cursor + 1, Home:0, End:available.length - 1}[event.key];
    if (typeof target !== "number") return;
    event.preventDefault();
    if (!event.repeat) jump(target);
  };
  const outline = anchor => {
    clearTimeout(hover);
    hover = setTimeout(()=>{
      if (session === link && cove.supports("browser.highlight"))
        void link.highlight(anchor).catch(()=>{});
    },45);
  };
  view.link(rows => {
    if (session !== link) return;
    available = rows.filter(row => handles[row.i]);
    cursor = 0;
    showMatch();
    const cells = get("comparison").querySelectorAll("tbody tr");
    rows.forEach(({i},pos) => {
      if (!handles[i]) return;
      const locate = button(t("Locate"), () => jump(available.findIndex(row => row.i === i)), "locate");
      locate.setAttribute("aria-label", zh() ? "定位第 " + (i+1) + " 行" : "Locate row " + (i + 1) + " on page");
      cells[pos].onmouseenter = locate.onfocus = () => outline(handles[i]);
      cells[pos].onmouseleave = locate.onblur = () => outline(null);
      (cells[pos].querySelector(".name") || cells[pos].lastElementChild).append(locate);
    });
    markActive(cove.ui.getContext().browserSession?.activeAnchor);
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (session !== link) return;
      const byIndex = new Map(rows.map(row => [row.i,row.place ?? 0]));
      const marks = handles.flatMap((anchor,i) => anchor ? [{anchor,rank:byIndex.get(i) ?? null}] : []);
      void link.annotate(marks).catch(report);
    }, 50);
  });
  detail.textContent = handles.filter(Boolean).length + (zh() ? " 行已关联" : " linked rows");
  buttons();
}
function markActive(anchor) {
  get("comparison").querySelector("tr[data-active]")?.removeAttribute("data-active");
  const i = anchor && linkedHandles?.indexOf(anchor);
  if (!(i >= 0)) return;
  const row = get("comparison").querySelector('tbody tr[data-index="' + i + '"]');
  if (!row) return;
  row.toggleAttribute("data-active",true);
  const area = row.closest(".scroll");
  const box = row.getBoundingClientRect(), viewport = area.getBoundingClientRect();
  if (box.bottom > viewport.bottom || box.top < viewport.top + 32)
    area.scrollTop += box.top - viewport.top - 36;
}
function updateMergeHint() {
  const visible = new Set(view.visible());
  const hidden = lastMerge?.added?.filter(i=>!visible.has(i)) ?? [];
  get("merge-hidden").hidden = !hidden.length;
  if (!hidden.length) return;
  get("merge-hidden").querySelector("span").textContent = zh() ?
    "当前筛选或比较条件隐藏了 " + hidden.length + " 行新数据。" :
    "New rows hidden by filters or ranking · " + hidden.length;
  get("show-all").onclick = guard(()=>{
    view.assertValid();
    view.showAll(hidden[0]);
  });
}
function reviewWindow() {
  updateMergeHint();
  const chosen = view.selected();
  const state = {...view.state(),language:document.documentElement.lang}, ranking = view.ranking();
  const pages = [[]];
  let size = 0;
  for (const i of chosen) {
    let cost;
    try { cost = bytes(JSON.stringify(reference(data,[i],state,ranking))); }
    catch { cost = 65536; }
    if (pages.at(-1).length && (size + cost > 15 * 1024 || pages.at(-1).length >= 100)) {
      pages.push([]);
      size = 0;
    }
    pages.at(-1).push(i);
    size += cost;
  }
  shareIndex = Math.min(pages.length-1, Math.max(0,shareIndex));
  get("share-page").hidden = pages.length < 2 || !cove.supports("ui.reviewContext");
  get("page-info").textContent = t("Chat review") + " " + (shareIndex+1) + " / " + pages.length + " · " + pages[shareIndex].length + (zh() ? " 行" : " rows");
  get("share").disabled = busy || offline || !chosen.length;
  get("prior-page").disabled = !shareIndex;
  get("next-page").disabled = shareIndex === pages.length - 1;
  return pages[shareIndex];
}
get("prior-page").onclick = () => { shareIndex--; reviewWindow(); };
get("next-page").onclick = () => { shareIndex++; reviewWindow(); };
function buttons() {
  for (const id of ["share","export","save","delete","create","append","demo","refresh","reload","save-copy","file","web-pick","web-next","web-more","language","undo-merge","review-changes","apply-changes"])
    get(id).disabled = busy || offline || !ready;
  get("share").disabled ||= !view?.selected().length;
  get("destination-table").disabled = get("reload-targets").disabled = busy || offline;
  get("cancel-page").disabled = busy;
  get("combine-prices").disabled = !!staged || busy || !ready || offline;
  get("starter-paste").disabled = get("starter-demo").disabled = busy || offline || !ready;
  if (staged && !get("header-error").hidden) {
    for (const id of ["create","append","review-changes","apply-changes"]) get(id).disabled = true;
  }
  if (view && !view.valid()) {
    for (const id of ["save","save-copy","share","export","language","append","apply-changes","web-next","web-more"])
      get(id).disabled = true;
  }
  matches.hidden = !session || !!staged;
  get("web-more").hidden = !session || !cove.supports("browser.extend") || !cove.ui.getContext().browserSession?.added;
  get("web-more").disabled ||= !!staged || !!get("paste").value;
  get("shelf").disabled = !!staged;
  get("tour-open").disabled = busy || !ready || offline || !!staged || !get("intake").hidden;
  get("tour-use").disabled = busy || !ready || offline;
  const livePicker = cove.supports("browser.requestSession");
  get("web-guide").hidden = livePicker || pickerPanel() || get("workspace").hidden;
  get("web-guide").disabled = get("tour-open").disabled;
  get("starter-pair").disabled = get("web-demo").disabled = get("tour-open").disabled;
  get("web-demo").hidden = !livePicker || get("web-start").hidden || !!session || !!staged;
  get("demo").disabled ||= !!staged;
  get("language").disabled ||= !!staged;
  get("undo-merge").disabled ||= !!staged;
  get("web-tools").hidden = get("fresh").hidden = !cove.supports("browser.requestSession");
  get("fresh").disabled = busy || offline || !!staged || !!get("paste").value;
  get("web-pick").hidden = !!session || !!stagedSession;
  const target = get("collection-target");
  target.hidden = !data || data === sample || !!session || !!staged || !get("intake").hidden;
  target.textContent = t("Collect into") + " · " + (title.value.trim() || t("Untitled"));
  get("web-pick").disabled ||= !!session || !!staged;
  get("guide").hidden = livePicker || !pickerPanel();
  get("web-next").hidden = !session || !cove.supports("browser.nextPage") || !cove.ui.getContext().browserSession?.hasNext;
  get("web-next").disabled ||= !!staged || !!get("paste").value;
  get("save").textContent = t(record ? "Save changes" : "Save");
  get("import").textContent = t(staged ? "Cancel" : "+ Import");
  get("delete").hidden = !record;
  get("delete").disabled ||= !!staged;
  get("demo").hidden = data === sample || pickerPanel() || cove.supports("browser.requestSession");
  get("extra-tools").hidden = get("demo").hidden && get("guide").hidden;
  get("export").hidden = !cove.supports("files.save");
  get("file").hidden = get("starter-file").hidden = !ready || !cove.supports("files.open");
  get("scan").hidden = get("starter-scan").hidden = !ready || !(cove.supports("local.table") || cove.supports("images.extractText"));
  for (const id of ["scan","scan-text","scan-structured","align-scan","ocr-width","ocr-lines","ocr-update","cancel-ocr","starter-scan","starter-file","starter-tour","preview","cancel","import","paste","pick-table"])
    get(id).disabled = busy || offline || !ready;
  get("share").hidden = !cove.supports("ui.reviewContext");
}
function report(error) {
  say(error instanceof SyntaxError ? "Check the JSON file." : error.message || "Could not complete that action.");
  if (staged) {
    const alert = get("import-error");
    alert.textContent = t(statusMessage);
    alert.hidden = false;
    alert.scrollIntoView({block:"nearest",behavior:"instant"});
  }
}
function guard(fn) {
  return async () => {
    if (busy || offline || !ready) return;
    const focus = document.activeElement;
    busy = true;
    buttons();
    try { await fn(); } catch (error) { report(error); }
    finally {
      busy = false;
      buttons();
      if (document.activeElement === document.body && focus?.isConnected && !focus.disabled)
        focus.focus({preventScroll:true});
    }
  };
}
function change() {
  get("resume-draft").hidden = true;
  dirty = true;
  activeRevision++;
  say("Unsaved changes · Save before closing this view.");
  shareIndex = 0;
  reviewWindow();
  checkpoint();
}
function expand(id, show) {
  const pane = id === "import" ? "intake" : "library";
  if (show) tour.close(false);
  get(pane).hidden = !show;
  if (id === "import") buttons();
  get(id).setAttribute("aria-expanded", String(show));
  if (id === "shelf") get(id).textContent = t(show ? "Back" : "Saved");
}
function forgetMerge() {
  lastMerge = undefined;
  get("merge-hidden").hidden = true;
  get("last-merge").hidden = true;
}
get("undo-merge").onclick = guard(async () => {
  const undo = lastMerge;
  if (!undo) return;
  if (activeRevision !== undo.revision && !await discard()) return;
  if (lastMerge !== undo) return;
  display(undo.data,undo.title,record,undo.state,undo.dirty);
  say("Restored the previous table.");
});
function display(next, name, saved, state, modified = false, storedDraft) {
  tour.close(false);
  forgetMerge();
  get("resume-draft").hidden = true;
  release();
  // Editing a draft keeps its previous backup until the replacement succeeds.
  if (!modified || saved !== record || storedDraft) {
    clearDraft();
    draftOrigin = undefined;
  }
  if (storedDraft) activeDraft = storedDraft;
  shareIndex = 0;
  data = next === sample ? next : {...next,headers:distinctHeaders(next.headers)};
  title.value = name;
  draw(state ?? data.comparison);
  const startFromPage = next === sample && cove.supports("browser.requestSession");
  get("web-start").hidden = !startFromPage;
  const welcome = next === sample && !startFromPage;
  get("starter").hidden = !welcome;
  get("picker-start").hidden = !welcome || !pickerPanel();
  get("workspace").hidden = startFromPage || welcome;
  activeRevision++;
  record = saved;
  get("notice").hidden = true;
  dirty = modified;
  if (dirty && !storedDraft) checkpoint();
  say(startFromPage || welcome ? "" : modified ? "Draft · Save to keep this table." : saved ? "Saved on this Mac" : "Sample · Import your own table from Ask Cove or try the weights.");
  buttons();
}
function canOpenSource(ref) {
  return !!ref?.proof && cove.supports("browser.openSource") && typeof cove.browser?.openSource === "function";
}
function sourceDetails(i) {
  const ref = data.sourceRefs?.[i];
  if (busy || staged) return;
  const dialog = get("source-dialog"), field = get("source-address"), go = get("source-go");
  const events = (data.history || []).filter(h=>h.i===i).reverse();
  if (!ref && !events.length) return;
  const format = time => new Date(time).toLocaleString(zh() ? "zh-CN" : "en");
  get("source-captured").textContent = data.sources[i] + (ref?.captured != null ? " · " + format(ref.captured) : "");
  get("source-quote").textContent = ref && ref.kind !== "page" ? ref.quote || t("Page only · No unique text in this row.") : data.rows[i][0];
  get("source-help").textContent = !ref ? "" : ref.kind==="page" ?
    t("Copy this address into Chrome. A text selection saves the page link without a row position.") :
    t(canOpenSource(ref) ? "This is the page you collected from." :
    "Copy the page address into Chrome. Open Rowfold in Ask Cove to verify the exact row.");
  get("source-history").hidden = !events.length;
  get("price-events").replaceChildren(...events.map(event=>{
    const entry = element("div",null,"event");
    entry.append(element("strong",event.before + " → " + event.after),
      element("small",data.headers[event.c] + " · " + t(event.manual ? "Edited" : "Captured") + " · " + format(event.at)));
    return entry;
  }));
  field.hidden = !ref;
  field.value = ref?.url || "";
  go.hidden = !canOpenSource(ref);
  go.onclick = go.hidden ? null : () => { dialog.close(); visit(ref); };
  get("source-close").onclick = () => dialog.close();
  dialog.showModal();
  if (!ref || events.length) get("source-close").focus();
  else { field.focus(); field.select(); }
}
function visit(ref) {
  return guard(async()=>{
    try { await cove.browser.openSource(ref); }
    catch { say("Could not open the source. Select the site name to copy its link."); }
  })();
}
function draw(state,query) {
  const tip = get("source-tip");
  const repair = repeatedPrices(data);
  get("old-prices").hidden = !repair.mapping;
  get("previous-offers").replaceChildren(...repair.entries.map(entry=>
    element("p",entry.name + " · " + entry.prices.join(" · "))));
  get("combine-prices").onclick = guard(()=>{
    if (!repair.mapping || staged) return;
    view.assertValid();
    const previous = {data,title:title.value,state:view.state(),dirty};
    const stars = [...new Set(previous.state.stars.map(i=>repair.mapping[i]))];
    display(validate(repair.base),title.value,record,{...previous.state,stars,baseline:undefined},true);
    lastMerge = {...previous,revision:activeRevision};
    get("last-merge").hidden = false;
    get("merge-info").textContent = t("Repeated captures combined. Earlier prices are in history.");
    get("undo-merge").focus();
  });
  view = comparison(get("comparison"), data, state, change, {
    older:repair.older,
    tip(exact) {
      tip.hidden = !data.sourceRefs && !exact;
      tip.textContent = t(exact ? "Same title only. Check the edition and seller before comparing." :
        data.sourceRefs?.some(Boolean) && data.sourceRefs.every(ref=>!ref || canOpenSource(ref)) ? "Select a title to return to the page." :
          "Select an underlined title to get its source link.");
    },
    openSource:i=>canOpenSource(data.sourceRefs[i]) ? visit(data.sourceRefs[i]) : sourceDetails(i), details:sourceDetails,
    sample:data === sample, query, edit:editRow, validity:buttons, filtered(){ shareIndex = 0; reviewWindow(); }
  });
  reviewWindow();
  const sources = new Set(data.sources).size;
  const origin = sources === 1 ? (data === sample ? t("Sample") : data.sources[0]) : sources + (zh() ? " 个来源" : " sources");
  get("meta").textContent = data.rows.length + (zh() ? " 行 · " : " rows · ") +
    data.headers.length + (zh() ? " 列 · " : " fields · ") + origin;
}
let libraryMode = "all";
const libraryFilters = get("library-filters").querySelectorAll("button");
for (const control of libraryFilters) control.onclick = ()=>{
  libraryMode = control.dataset.library;
  filterSaved();
};
function filterSaved() {
  const query = get("find-saved").value.trim().toLowerCase();
  const entries = [...get("saved").children];
  for (const control of libraryFilters) control.setAttribute("aria-pressed",String(libraryMode === control.dataset.library));
  for (const el of entries) el.hidden = (libraryMode !== "all" && el.dataset.library !== libraryMode) ||
    (!!query && !el.textContent.toLowerCase().includes(query));
  get("none-saved").hidden = entries.some(el=>!el.hidden);
}
get("find-saved").oninput = filterSaved;
get("guide").onclick = () => {
  get("extra-tools").open = false;
  get("how").hidden = !get("how").hidden;
  get("guide").setAttribute("aria-expanded",String(!get("how").hidden));
};
get("language").onclick = guard(async () => {
  view.assertValid();
  const code = zh() ? "en" : "zh-CN";
  await cove.sql.execute("INSERT OR REPLACE INTO preferences(id,value) VALUES('language',?)",[code]);
  const rename = data === sample && title.value === t("Book shortlist");
  language(code);
  tour.refresh();
  if (rename) title.value = t("Book shortlist");
  if (session) view.link(null);
  draw(view.state(),view.query());
  if (session) linkPage(session,linkedHandles);
  say(statusMessage);
  if (!get("resume-draft").hidden) await offerDraft(record);
  if (!get("library").hidden) await list();
});
function editRow(i) {
  if (busy || offline || staged) { if (staged) say("Finish the current import first."); return; }
  if (!view.valid()) return say("Check the comparison limits.");
  const dialog = get("editor"), fields = get("edit-fields");
  const original = data, revision = activeRevision;
  const inputs = data.rows[i].map((v,c)=>{
    const label = element("label",data === sample ? t(data.headers[c]) : data.headers[c]);
    const input = element("textarea");
    input.value = v ?? "";
    input.rows = input.value.length > 60 ? 3 : 1;
    input.placeholder = v == null ? t("Unknown") : "";
    label.append(input);
    return {label,input};
  });
  fields.replaceChildren(...inputs.map(x=>x.label));
  get("edit-error").textContent = "";
  get("remove-row").disabled = data.rows.length === 1;
  get("cancel-edit").onclick = () => dialog.close();
  function apply(remove) {
    try {
      if (original !== data || revision !== activeRevision || busy || offline) throw Error("Review the current table again.");
      const state = view.state(), rows = data.rows.slice(), sources = data.sources.slice();
      const sourceRefs = data.sourceRefs?.slice();
      const undo = {data,title:title.value,state,dirty};
      const next = {...state,baseline:undefined};
      if (remove) {
        rows.splice(i,1); sources.splice(i,1); sourceRefs?.splice(i,1);
        next.stars = state.stars.filter(j=>j !== i).map(j=>j > i ? j-1 : j);
        if (!next.stars.length) next.favorites = false;
      } else {
        rows[i] = inputs.map(({input},c)=>input.value === "" && data.rows[i][c] == null ? null : input.value);
        if (rows[i].every((v,j)=>v === data.rows[i][j])) return dialog.close();
      }
      const history = remove ? data.history?.filter(h=>h.i!==i).map(h=>({...h,i:h.i>i?h.i-1:h.i})) :
        priceHistory(data,rows,[i],true);
      const updated = validate({headers:data.headers,rows,sources,sourceRefs,history});
      checkRatings(updated);
      dialog.close();
      display(updated,title.value,record,next,true);
      lastMerge = {...undo,revision:activeRevision};
      get("merge-info").textContent = t(remove ? "Row removed" : "Row edited");
      get("last-merge").hidden = false;
      const target = get("comparison").querySelector('tr[data-index="' + Math.min(i,rows.length-1) + '"] .edit');
      (target ?? get("undo-merge")).focus();
    } catch (error) { get("edit-error").textContent = t(error.message); }
  }
  get("apply-edit").onclick = () => apply(false);
  get("remove-row").onclick = () => apply(true);
  dialog.showModal();
  inputs[0].input.focus();
}
async function discard() {
  if (!dirty) return true;
  const before = activeRevision;
  const { confirmed } = await confirm({ title: "Discard unsaved changes?", message: "Opening another table replaces the current draft." });
  return confirmed && before === activeRevision;
}
async function save(asCopy = false) {
  const name = title.value.trim();
  if (!name) throw Error("Name your table first.");
  view.assertValid();
  const stats = {sites:new Set(data.sources).size,
    pages:new Set(data.sources.flatMap((_,i)=>data.sourceRefs?.[i] ? [pageIdentity(data,i)] : [])).size};
  const body = JSON.stringify({ ...storedTable(data), stats, state: view.state() });
  if (bytes(JSON.stringify(body).replace(/[<>&]/g, "000000")) > 220 * 1024) throw Error("Split the table before saving.");
  const before = activeRevision, now = Date.now();
  const previous = asCopy ? undefined : record;
  const id = previous?.id ?? crypto.randomUUID();
  const response = previous
    ? await cove.sql.execute("UPDATE collections SET title=?,body=?,updated=?,revision=revision+1 WHERE id=? AND revision=?",
        [name, body, now, id, previous.revision])
    : await cove.sql.execute("INSERT INTO collections(id,title,body,revision,updated) VALUES(?,?,?,1,?)", [id, name, body, now]);
  if (response.changes !== 1) {
    get("notice").hidden = false;
    throw Error("Another view changed this table. Save a copy to keep both versions.");
  }
  forgetMerge();
  record = { id, revision: (previous?.revision ?? 0) + 1 };
  rememberTable(id);
  get("notice").hidden = true;
  get("resume-draft").hidden = true;
  dirty = before !== activeRevision;
  if (!dirty) {
    clearDraft();
    retireOrigin(draftOrigin);
    draftOrigin = undefined;
  } else checkpoint();
  say(dirty ? "Saved the earlier version. New edits remain unsaved." : "Saved on this Mac");
  await observe(true);
  if (!get("library").hidden) await list();
}
async function recoverDraft(d) {
  if (!await discard()) return;
  const before = activeRevision;
  const [row] = await cove.sql.query("SELECT body FROM drafts WHERE id=? AND updated=?", [d.id,d.updated]);
  if (!row || before !== activeRevision) throw Error("Refresh the draft list.");
  const body = JSON.parse(row.body);
  if (d.id.startsWith("selection-")) {
    const options = await savedTargets();
    if (options.length) return stageDelivery(d.id,body,options);
  }
  if (body.resume) {
    const [parent] = await cove.sql.query("SELECT id,revision FROM collections WHERE id=? AND revision=?",
      [body.resume.id,body.resume.revision]);
    if (before !== activeRevision) throw Error("Refresh the draft list.");
    if (parent) {
      display(validate(body),d.title,{...parent,continuing:true},body.state ?? body.comparison);
      draftOrigin = d;
      dirty = true;
      rememberTable(parent.id);
      expand("shelf",false);
      say(pickerPanel() ? "Draft ready · Pick another page or save." : "Draft ready · Save to update this table.");
      title.focus();
      return;
    }
  }
  display(validate(body), d.title, undefined, body.state ?? body.comparison);
  dirty = true;
  // The original backup remains until its owner saves or it is removed explicitly.
  say("Recovered draft · Save as a new table.");
  expand("shelf",false);
}
async function offerDraft(saved) {
  const button = get("resume-draft");
  if (!saved || dirty || staged || (cove.ui.getContext().surface === "panel" && !pickerPanel())) return;
  const [d] = await cove.sql.query("SELECT id,title,updated,json_array_length(body,'$.rows') AS n FROM drafts WHERE json_extract(body,'$.resume.id')=? AND json_extract(body,'$.resume.revision')=? ORDER BY updated DESC,id LIMIT 1",
    [saved.id,saved.revision]);
  if (saved !== record || dirty || staged) return;
  button.hidden = !d;
  if (!d) return;
  button.textContent = t("Continue draft")+" · "+d.title+" · "+rowCount(d.n)+" →";
  button.onclick = guard(()=>recoverDraft(d));
}
async function list() {
  const records = await cove.sql.query("SELECT id,title,updated,json_array_length(body,'$.rows') AS n,json_array_length(body,'$.headers') AS cols,json_extract(body,'$.stats.sites') AS sites,json_extract(body,'$.stats.pages') AS pages,json_array_length(body,'$.history') AS events FROM collections ORDER BY updated DESC,id LIMIT 500");
  const saved = get("saved");
  saved.replaceChildren();
  await writing;
  const drafts = await cove.sql.query("SELECT id,title,updated,json_array_length(body,'$.rows') AS n FROM drafts ORDER BY updated DESC,id LIMIT 100");
  for (const d of drafts) {
    if (d.id === activeDraft) continue;
    const line = element("div",null,"recovery");
    line.dataset.library = "drafts";
    const recover = button(t("Recover") + " · " + d.title, guard(()=>recoverDraft(d)));
    recover.append(element("small",rowCount(d.n)+" · "+new Date(d.updated).toLocaleString(zh() ? "zh-CN" : "en")));
    line.append(recover,button(t("Remove"),guard(async () => {
      const {confirmed} = await confirm({title:"Remove draft?",message:"Delete only this recovery copy."});
      if (confirmed) {
        await cove.sql.execute("DELETE FROM drafts WHERE id=? AND updated=?", [d.id,d.updated]);
        await list();
      }
    })));
    saved.append(line);
  }
  for (const entry of records) {
    const open = button(entry.title, guard(async () => {
      if (!await discard()) return;
      const before = activeRevision;
      const [row] = await cove.sql.query("SELECT id,title,revision,body FROM collections WHERE id=?", [entry.id]);
      if (!row || before !== activeRevision) throw Error("This table changed. Refresh saved tables.");
      const body = JSON.parse(row.body);
      display(validate(body), row.title, { id: row.id, revision: row.revision }, body.state ?? body.comparison);
      rememberTable(row.id);
      expand("shelf", false);
      await offerDraft(record);
      title.focus();
    }));
    const locale = zh() ? "zh-CN" : "en";
    const stamp = new Date(entry.updated).toLocaleString(locale,{dateStyle:"medium",timeStyle:"short"});
    const count = zh() ? entry.n + " 行 · " + entry.cols + " 列" : entry.n + (entry.n === 1 ? " row" : " rows") + " · " + entry.cols + (entry.cols === 1 ? " field" : " fields");
    open.className = "saved-table";
    open.dataset.library = entry.events ? "tracked" : "saved";
    const places = entry.sites ? (zh() ? entry.sites + " 个来源" + (entry.pages ? " · " + entry.pages + " 个采集页" : "") :
      entry.sites + (entry.sites===1?" source":" sources") + (entry.pages ? " · " + entry.pages + (entry.pages===1?" page":" pages") : "")) : "";
    open.append(element("small",[count,places].filter(Boolean).join(" · ")),element("small",stamp));
    if (entry.events) open.append(element("span",entry.events + (zh() ? " 次价格变化" :
      entry.events===1 ? " price change" : " price changes"),"history-count"));
    saved.append(open);
  }
  if (!records.length) saved.append(element("p", t("Saved tables will appear here.")));
  if (records.length === 500) saved.append(element("p", t("Showing the 500 most recent tables.")));
  filterSaved();
  expand("shelf", true);
}
async function observe(own = false) {
  if (offline || !cove.supports("sql.dataVersion")) return;
  try {
    const version = await cove.sql.dataVersion();
    const changed = token !== undefined && token !== version;
    token = version;
    if (changed && record && (!own || dirty)) {
      // Draft updates in other views also advance the database version.
      // Only warn if the open table itself was modified or removed.
      const previous = record;
      const [row] = await cove.sql.query("SELECT revision FROM collections WHERE id=?", [previous.id]);
      if (record === previous && row?.revision !== previous.revision) get("notice").hidden = false;
    }
  } catch { /* Manual refresh stays available on older or interrupted views. */ }
}
async function remove() {
  const before = activeRevision;
  const { confirmed } = await confirm({ title: "Delete saved table?", message: "Deletes the saved table and any unsaved changes in this view." });
  if (!confirmed || before !== activeRevision) return;
  const removed = await cove.sql.execute("DELETE FROM collections WHERE id=? AND revision=?", [record.id, record.revision]);
  if (!removed.changes) throw Error("Table changed. Refresh saved tables.");
  display(sample, t("Book shortlist"));
  await observe(true);
  await list();
}
function clearStage(keepLines = false) {
  get("ocr-config").hidden = !keepLines;
  if (!keepLines) get("ocr-lines").value = "";
  get("align-scan").onclick = null;
  get("align-note").hidden = true;
  get("table-picker").hidden = get("scan-options").hidden = true;
  get("pick-table").replaceChildren();
  get("pick-table").onchange = get("use-header").onchange = null;
  if (stagedSession) void stagedSession.close().catch(()=>{});
  if (!session) detail.textContent = "";
  stagedSession = stagedAnchors = staged = stagedBatch = deliveryDraft = undefined;
  get("destination").hidden = true;
  get("incoming-total").hidden = true;
  get("reload-targets").hidden = true;
  get("reload-targets").onclick = null;
  get("append").textContent = t("Append to current");
  get("destination-table").onchange = null;
  get("create").textContent = t("Use as new table");
  buttons();
  get("import-source").hidden = false;
  get("page-intake").hidden = true;
  get("page-target").hidden = true;
  hideChanges();
  get("staged").hidden = true;
  get("incoming").replaceChildren();
}
function closeImport() {
  clearStage();
  get("paste").value = "";
  pasteSource = "Pasted";
  chooseFormat("auto");
  expand("import", false);
}
function stage(table, web = false, page = 1, batch) {
  stagedBatch = batch;
  hideChanges();
  const headers = distinctHeaders(table.headers);
  get("header-hint").hidden = headers.every((name,i)=>name === table.headers[i]);
  get("header-error").hidden = true;
  table = {...table,headers};
  staged = table;
  setHeaderEditor(false);
  const fields = get("header-fields");
  fields.replaceChildren(...headers.map((name,i)=>{
    const input = element("input");
    input.value = name;
    input.maxLength = 256;
    const label = element("label", t("Column") + " " + (i+1));
    label.append(input);
    return label;
  }));
  expand("shelf", false);
  buttons();
  get("import-source").hidden = web;
  get("page-intake").hidden = !web;
  // Keep web decisions above variable-height fields and the scrollable grid.
  // Moving the element also keeps keyboard order aligned with the layout.
  const anchor = web ? get("page-links") : get("repeat-note");
  let next = anchor;
  for (const id of ["import-actions","import-error","reload-targets"]) {
    next.after(get(id));
    next = get(id);
  }
  get("page-target").hidden = !web || data === sample;
  get("page-target").textContent = t("Current table") + " · " + title.value;
  get("page-intake").querySelector("strong").textContent = page > 1 ? (zh() ? "第 " + page + " 页" : "Page " + page) : t("From this page");
  get("page-links").hidden = !web;
  const identified = table.sourceRefs?.every(ref=>ref?.scope);
  const sameSite = table.sources.some(s=>data.sources.includes(s));
  get("page-links").textContent = t(identified ? "Source links included" : table.sourceRefs ?
    "Older source links · Append only" : sameSite ? "Enable source links on your next pick to check for price changes." : "Domain only · Source links off");
  const extending = page > 1 || (web && data !== sample);
  const repeat = web && needsReview(table);
  get("repeat-note").hidden = !repeat;
  get("review-changes").classList.toggle("primary", repeat);
  get("append").classList.toggle("primary", extending && !repeat);
  get("create").classList.toggle("primary", !extending);
  expand("import", true);
  get("staged").hidden = false;
  get("summary").textContent = rowCount(table.rows.length) + " · " + table.sources[0];
  get("append").hidden = data === sample && !record;
  get("review-changes").hidden = get("append").hidden || !sameSite || (web && !identified) || (!!batch?.previous && !repeat);
  if (repeat) get("append").hidden = true;
  const incoming = get("incoming");
  incoming.replaceChildren();
  const head = incoming.createTHead().insertRow();
  table.headers.forEach(name => head.append(element("th", name)));
  const body = incoming.createTBody();
  for (const row of table.rows) {
    const tr = body.insertRow();
    for (const value of row) tr.insertCell().textContent = value ?? t("Unknown");
  }
  buildMapping(table);
  if (web) {
    // Keep the page heading and destination visible as the panel settles.
    window.scrollTo({top:0,behavior:"instant"});
    get("page-intake").querySelector("strong").focus({preventScroll:true});
  } else requestAnimationFrame(() => {
    if (staged === table) get(repeat ? "review-changes" : extending && !get("append").hidden ? "append" : "create").focus();
  });
  showTotal();
}
function setHeaderEditor(show) {
  get("rename").setAttribute("aria-expanded", String(show));
  get("header-fields").hidden = !show;
}
get("rename").onclick = () => {
  setHeaderEditor(get("header-fields").hidden);
  if (!get("header-fields").hidden) get("header-fields").querySelector("input")?.focus();
};
get("header-fields").oninput = () => {
  if (!staged) return;
  hideChanges();
  const error = get("header-error");
  try {
    const names = [...get("header-fields").querySelectorAll("input")].map(el=>el.value);
    staged = renameColumns(staged,names);
    get("incoming").querySelectorAll("th").forEach((cell,i)=>cell.textContent=staged.headers[i]);
    error.hidden = true;
    buildMapping(staged);
  } catch (err) {
    error.textContent = t(err.message);
    error.hidden = false;
  }
  buttons();
};
function buildMapping(table) {
  const map = get("mapping");
  map.replaceChildren();
  map.hidden = (get("append").hidden && get("review-changes").hidden) || data.headers.every(h => table.headers.includes(h)) && data.headers.length === table.headers.length;
  if (!map.hidden) {
    map.append(element("p",t("Match each column or leave it blank. Updates keep existing values.")));
    const guesses = data.headers.map(h=>suggestColumn(h,table.headers));
    data.headers.forEach((h,i) => {
      const label = element("label",h);
      const input = element("select");
      input.append(new Option(t("Choose a field"),""),new Option(t("Leave blank"),"blank"));
      table.headers.forEach((field,c)=>input.append(new Option(field,String(c+1))));
      const index = guesses[i];
      if (index >= 0 && guesses.indexOf(index) === guesses.lastIndexOf(index)) input.value = String(index+1);
      else if (index < 0 && guesses.some(c=>c>=0) && table.headers.length < data.headers.length) input.value = "blank";
      label.append(input); map.append(label);
    });
    const extra = element("div",null,"extra-fields");
    map.append(extra);
    function updateExtras() {
      const used = new Set([...map.querySelectorAll("select")].map(el=>Number(el.value)-1));
      const selected = new Set([...extra.querySelectorAll('[aria-pressed="true"]')].map(el=>+el.dataset.field));
      extra.replaceChildren();
      table.headers.forEach((field,c)=>{
        if (used.has(c)) return;
        if (!extra.childElementCount) extra.append(element("small",t("Add unused fields as new columns")));
        const choice = button("+ " + field,()=>{
          hideChanges();
          choice.setAttribute("aria-pressed",String(choice.getAttribute("aria-pressed") !== "true"));
        });
        choice.dataset.field = c;
        choice.setAttribute("aria-pressed",String(selected.has(c)));
        extra.append(choice);
      });
    }
    map.onchange = ()=>{hideChanges();updateExtras();};
    updateExtras();
  }
}

let pasteFormat;
function chooseFormat(format) {
  pasteFormat = {list:"list",csv:",",tsv:"\t"}[format];
  get("paste-format").querySelectorAll("button").forEach(b=>{
    b.setAttribute("aria-pressed",String(b.dataset.format === format));
  });
}
for (const control of get("paste-format").querySelectorAll("button")) {
  control.onclick = () => {
    if (busy) return;
    chooseFormat(control.dataset.format);
    if (staged && get("paste").value) {
      clearStage();
      try { previewText(); }
      catch (error) { report(error); }
    }
  };
}
function editSource() {
  clearStage();
  get("paste").focus();
}
let pasteSource = "Pasted";
get("paste").oninput = () => {
  pasteSource = "Pasted";
  clearStage();
};
title.oninput = () => {
  change();
  get("collection-target").textContent = t("Collect into") + " · " + (title.value.trim() || t("Untitled"));
};
get("import").onclick = () => {
  if (staged) { closeImport(); return; }
  expand("shelf",false);
  expand("import", get("intake").hidden);
  if (!get("intake").hidden) get("paste").focus();
};
get("cancel").onclick = () => { closeImport(); get("import").focus(); };
get("cancel-page").onclick = () => {
  const pending = deliveryDraft;
  closeImport();
  if (pending) {
    if (draftOrigin) dirty = true;
    say("Saved as a draft. Open Saved to resume.");
  }
  get("import").focus();
};
// Extending the live list already accounts for its retained prefix. A
// previously saved offer outside that prefix must still go through review.
function needsReview(incoming) {
  const prior = stagedBatch?.previous;
  if (!prior) return revisits(data,incoming);
  const retained = new Set(prior.positions);
  const sourceRefs = data.rows.map((_,i)=>retained.has(i) ? null : data.sourceRefs?.[i]);
  return revisits({...data,sourceRefs},incoming);
}
async function collect(advance) {
  if (staged || get("paste").value) throw Error("Finish the current import first.");
  const before = activeRevision;
  const previous = advance === "more" ? linkedBatch : undefined;
  const link = advance ? session : await cove.browser.requestSession({purpose:t("Compare the selected rows and locate them on this page.")});
  if (!link) return;
  try {
    const table = advance === "more" ? await link.extend() : advance ? await link.nextPage() : await link.pick();
    if (!table) return;
    if (staged || get("paste").value) throw Error("Finish the current import first.");
    const ctx = cove.ui.getContext().browserSession;
    if (advance && link === session) release(false);
    let incoming = browserTable(table);
    if (advance === "more") {
      const delta = extensionRows(previous?.raw,table);
      incoming = mapColumns(data.headers,delta,previous.columns);
    }
    stage(incoming,true,ctx?.page,{raw:table,previous});
    if (ctx?.id === link.id && ctx.status === "linked") {
      stagedSession = link;
      stagedAnchors = table.anchors.slice(previous?.raw.rows.length ?? 0);
      detail.textContent = t("Review") + " · " + link.domain;
    } else detail.textContent = t("Source disconnected · Snapshot only");
    // A first pick has already been reviewed in the extension. Only skip the
    // second import decision when no user table, draft or mapping is at stake.
    if (!advance && before === activeRevision && !get("web-start").hidden &&
        !dirty && !record && stagedSession && get("header-hint").hidden) {
      openIncoming();
      return;
    }
    // The user explicitly requested an append. If the schema changes, keep
    // the incoming rows in review until they choose a mapping.
    if (advance && before === activeRevision && stagedSession && get("mapping").hidden && get("header-hint").hidden &&
        staged.sources.every(s=>data.sources.includes(s))) {
      if (get("append").hidden) return;
      try { await mergeImport(); }
      catch (error) { report(error); }
    }
  } catch (error) { await link.close().catch(()=>{}); throw error; }
}
get("web-pick").onclick = guard(() => collect(false));
get("web-more").onclick = guard(() => collect("more"));
get("web-next").onclick = guard(() => collect(true));
function previewText(tables) {
  const text = get("paste").value;
  tables ??= pasteFormat ? [] : markdownTables(text);
  if (!tables.length) return stage(parse(text, pasteSource, pasteFormat));
  const select = get("pick-table");
  select.replaceChildren(...tables.map(({headers}, i) =>
    new Option((i + 1) + " · " + headers.join(" / ").slice(0, 80), String(i))));
  get("table-picker").hidden = tables.length < 2;
  let active = 0;
  select.onchange = () => {
    try {
      const table = markdownTable(tables[select.selectedIndex], pasteSource);
      active = select.selectedIndex;
      stage(table);
    } catch (error) {
      select.selectedIndex = active;
      report(error);
    }
  };
  stage(markdownTable(tables[0], pasteSource));
}
get("preview").onclick = guard(previewText);
function previewScan(grid, structured) {
  const header = get("use-header");
  const useHeader = grid.length > 1 && (grid.length > 500 || (structured || grid[0].length > 1) &&
    grid[0].every(value => value && bytes(value) <= 256));
  const table = scannedTable(grid, useHeader);
  if (structured) clearStage();
  header.checked = useHeader;
  header.disabled = grid.length === 1 || grid.length > 500;
  function preview(table) {
    const note = get("align-note"), button = get("align-scan");
    const {rows,changed} = structured ? {changed:new Set()} : alignment(table.rows);
    note.hidden = !changed.size;
    let aligned = false;
    const render = () => {
      stage(aligned ? {...table,rows} : table);
      if (!changed.size) return;
      const count = changed.size === 1 ? "1 row" : changed.size + " rows";
      get("align-summary").textContent = count + (aligned ? " reordered. Check the highlighted values." : " may be out of order. Check the highlighted values.");
      button.textContent = aligned ? "Undo alignment" : "Align by value type";
      const body = get("incoming").tBodies[0];
      for (const i of changed) body.rows[i].classList.add("scan-check");
    };
    button.onclick = () => { aligned = !aligned; render(); };
    render();
  }
  header.onchange = () => {
    try { preview(scannedTable(grid, header.checked)); }
    catch (error) { header.checked = !header.checked; report(error); }
  };
  get("scan-options").hidden = false;
  say("");
  preview(table);
}

const scanDialog = get("scan-kind");
get("scan-close").onclick = () => scanDialog.close();
get("scan").onclick = () => {
  if (!cove.supports("local.table")) return get("scan-text").click();
  if (!cove.supports("images.extractText")) return get("scan-structured").click();
  scanDialog.showModal();
};
get("scan-structured").onclick = guard(async () => {
  scanDialog.close();
  const result = await cove.local.table({ readText:true });
  if (result) previewScan(scanGrid(result.cells),true);
  else if (cove.supports("images.extractText")) say("No table imported. If SLANet Plus is unavailable, choose Scan image or PDF and Read as text.");
});

const ocrLines = get("ocr-lines"), ocrWidth = get("ocr-width");
for (let i = 1; i <= 12; i++) ocrWidth.add(new Option(String(i), String(i)));
function resetTextScan() {
  clearStage(true);
  get("ocr-error").hidden = true;
  expand("import",true);
}
function previewTextScan() {
  resetTextScan();
  try {
    previewScan(textGrid(ocrLines.value,Number(ocrWidth.value)),false);
  } catch (error) {
    get("ocr-error").textContent = error.message;
    get("ocr-error").hidden = false;
    get("ocr-details").open = true;
  }
}
ocrWidth.onchange = previewTextScan;
ocrLines.oninput = resetTextScan;
get("ocr-update").onclick = previewTextScan;
get("cancel-ocr").onclick = () => { clearStage(); get("scan").focus(); };
get("scan-text").onclick = guard(async () => {
  scanDialog.close();
  const result = await cove.images.extractText();
  if (!result) return;
  ocrLines.value = result.text.trim();
  ocrWidth.value = "1";
  get("ocr-details").open = false;
  previewTextScan();
});
get("starter-file").onclick = () => get("file").click();
get("starter-scan").onclick = () => get("scan").click();
get("starter-tour").onclick = get("web-demo").onclick = () => tour.open(true);
get("starter-pair").onclick = get("web-guide").onclick = () => tour.setup();
get("file").onclick = guard(async () => {
  const file = await cove.files.open();
  if (!file) return;
  const kind = file.name.split(".").at(-1).toLowerCase();
  if (kind === "md") {
    clearStage();
    expand("import", true);
    get("paste").value = file.text;
    pasteSource = "File";
    chooseFormat("auto");
    return previewText();
  }
  const table = parse(file.text, "File", ({ csv: ",", tsv: "\t", json: "json" })[kind]);
  clearStage();
  get("paste").value = "";
  stage(table);
});
get("create").onclick = guard(async () => {
  const table = staged;
  if (!table || !await discard() || table !== staged) return;
  if (deliveryDraft) {
    const id = deliveryDraft;
    const source = table.sources[0];
    const result = await storeIncoming(id,source,table);
    if (!result.changes) throw Error("This table changed. Refresh saved tables.");
    closeImport();
    display(table,source,{id,revision:1},table.comparison);
    rememberTable(id);
    return;
  }
  openIncoming();
});
function openIncoming() {
  const table = staged;
  const provided = !get("web-start").hidden && stagedSession && get("new-title").value.trim();
  const name = provided || (stagedSession ? table.headers.join(" · ").slice(0,72) : table.sources[0] + " · " + table.headers[0]);
  get("new-title").value = "";
  display(table, name, undefined, table.comparison, true);
  if (stagedSession) linkPage(stagedSession,stagedAnchors,{
    raw:stagedBatch.raw,positions:table.rows.map((_,i)=>i),
    columns:stagedBatch.previous?.columns ?? table.headers.map((_,i)=>i)
  });
  stagedSession = stagedAnchors = undefined;
  closeImport();
  title.focus({preventScroll:true});
  title.select();
  window.scrollTo({top:0,behavior:"instant"});
}
function alignedImport() {
  const map = get("mapping");
  if (map.hidden) return {base:data,incoming:staged,columns:data.headers.map(h=>staged.headers.indexOf(h))};
  const indices = [...map.querySelectorAll("select")].map(el=>el.value === "blank" ? null : Number(el.value)-1);
  const added = [...map.querySelectorAll('[data-field][aria-pressed="true"]')].map(el=>+el.dataset.field);
  const headers = distinctHeaders([...data.headers,...added.map(c=>staged.headers[c])]);
  const incoming = mapColumns(headers,staged,[...indices,...added]);
  const base = !added.length ? data : {...data,headers,rows:data.rows.map(row=>[...row,...added.map(()=>null)])};
  return {base,incoming,columns:[...indices,...added]};
}
let review;
function hideChanges() {
  get("import-error").hidden = true;
  if (review && stagedSession) void stagedSession.annotate([]).catch(()=>{});
  review = undefined;
  get("review-changes").textContent = t("Review changes");
  get("review-changes").setAttribute("aria-expanded","false");
  get("changes").hidden = true;
  get("change-list").replaceChildren();
}
function showChanges(column, choices = new Map(), restore) {
  if (!staged || busy) return;
  hideChanges();
  get("changes").hidden = false;
  get("review-changes").setAttribute("aria-expanded","true");
  get("review-changes").textContent = t("Back to preview");
  get("match-fields").replaceChildren(...data.headers.map((header,i)=>{
    const choice = button(header,()=>showChanges(i));
    choice.setAttribute("aria-pressed",String(i === column));
    return choice;
  }));
  get("apply-changes").hidden = true;
  try {
    const {base,incoming,columns} = alignedImport();
    const result = planUpdate(base,incoming,column,choices);
    const {changed,added,missing,unchanged,unknown} = result;
    const list = get("change-list");
    const add = (entry,label,cls) => {
      const item = element("div",null,cls);
      const heading = element("div",null,"spread");
      const page = entry.index != null && incoming.sourceRefs?.[entry.index]?.url;
      heading.append(element("small",t(label) + " · " + (page ? page.replace(/^https?:\/\//,"") : entry.source)));
      if (stagedSession && entry.index !== undefined) {
        const anchor = stagedAnchors[entry.index];
        heading.append(button(t("Locate"),()=>stagedSession?.locate(anchor).catch(report),"change-locate"));
      }
      item.append(heading, element("strong",entry.name));
      list.append(item);
      return item;
    };
    const conflicts = new Set(result.conflicts.map(entry=>entry.index));
    const offer = values=>values.map(value=>value ?? t("Unknown")).join(" · ");
    for (const entry of result.conflicts) {
      const card = add(entry,entry.otherPage ? "Same product link on another page" : "Check this match","conflict");
      card.dataset.incoming = entry.index;
      const options = element("div",null,"choices");
      options.setAttribute("role","group");
      options.setAttribute("aria-label",entry.name);
      const choose = (id,text)=>{
        const control = button(t(text),()=>{
          if (busy || !review) return;
          choices.set(entry.index,id);
          showChanges(column,choices,{index:entry.index,id,top:list.scrollTop});
        });
        control.dataset.choice = id;
        control.setAttribute("aria-pressed",String(id === entry.choice));
        options.append(control);
        return control;
      };
      for (const c of entry.candidates) {
        card.append(element("small",t("Saved row") + " " + (c.index+1) + " · " + (c.url || entry.source)),
          element("div",offer(c.values),"old-values"));
        const control = choose(c.index,t("Update") + (entry.candidates.length > 1 ? " #" + (c.index+1) : ""));
        control.disabled = !c.available;
      }
      card.append(element("small",t("Incoming row")),element("div",offer(entry.values),"new-values"));
      choose("add","Keep separate");
      choose("skip","Skip");
      card.append(options);
    }
    for (const entry of result.recovered) {
      const item = add(entry,"Move old prices to history","changed");
      for (const prices of entry.prices) item.append(element("span",prices));
    }
    const format = value => value == null ? t("Unknown") : value === "" ? t("Blank") : value;
    for (const entry of changed) {
      if (conflicts.has(entry.index)) continue;
      const item = add(entry,"Changed","changed");
      for (const field of entry.fields) {
        const line = element("span");
        line.append(element("small",base.headers[field.column]),element("del",format(field.old)),
          element("span","→"),element("ins",format(field.value)));
        item.append(line);
      }
    }
    for (const entry of added) if (!conflicts.has(entry.index)) add(entry,"New","new");
    for (const entry of missing) add(entry,"Outside this batch · kept","kept");
    get("change-summary").textContent = changed.length + " changed · " + added.length + " new · " +
      unchanged + " unchanged · " + missing.length + " outside this batch." +
      (unknown ? " Kept " + unknown + " values missing from the new data." : "");
    if (zh()) get("change-summary").textContent = changed.length + " 行变化 · 新增 " + added.length + " 行 · " +
      unchanged + " 行未变 · " + missing.length + " 行不在本批次。" + (unknown ? "已保留 " + unknown + " 个缺失值。" : "");
    if (conflicts.size) get("change-summary").append(zh() ?
      " 请核对下方 " + conflicts.size + " 条匹配，跳过 " + result.skipped + " 行。" :
      " Check " + conflicts.size + " matches below. Skipped · " + result.skipped + ".");
    const count = new Set([...changed,...added,...result.recovered].map(entry=>entry.index)).size;
    if (result.recovered.length) get("change-summary").append(" " + t("Repeated captures will be combined. Earlier prices stay in history."));
    get("apply-changes").textContent = count ? "Apply to " + count + (count === 1 ? " row" : " rows") : "Link matching rows";
    if (zh()) get("apply-changes").textContent = count ? "应用到 " + count + " 行" : t("Link matching rows");
    get("apply-changes").hidden = !count && (!stagedSession || !result.unchanged);
    review = {base:data, staged, incoming, result, columns};
    if (stagedSession) {
      const marks = [...changed,...added].map(entry=>({anchor:stagedAnchors[entry.index],rank:0}));
      void stagedSession.annotate(marks).catch(report);
    }
  } catch (error) { get("change-summary").textContent = t(error.message); }
  if (restore && review) {
    const list = get("change-list");
    list.scrollTop = restore.top;
    const card = list.querySelector('[data-incoming="'+restore.index+'"]');
    card?.querySelector('[data-choice="'+restore.id+'"]')?.focus({preventScroll:true});
    return;
  }
  get("match-fields").children[column]?.focus({preventScroll:true});
  get("changes").scrollIntoView({block:"start",behavior:"instant"});
}
get("mapping").oninput = hideChanges;
get("review-changes").onclick = () => get("changes").hidden ? showChanges(Math.max(0,suggestColumn("Title",data.headers))) : hideChanges();
get("append").onclick = guard(() => mergeImport());
get("apply-changes").onclick = guard(() => {
  if (!review || review.base !== data || review.staged !== staged) throw Error("Review the current table again.");
  return mergeImport(review);
});
function checkRatings(next) {
  if (next.headers.some((_,c)=>mixedRatings(next.rows,c) && !mixedRatings(data.rows,c)))
    throw Error("These ratings may use different scales. Label each score with /5 or /10.");
}
async function mergeImport(update) {
  view.assertValid();
  get("import-error").hidden = true;
  const original = staged, before = activeRevision;
  if (!original) return;
  const empty = [...get("mapping").querySelectorAll("select")].find(select=>select.value === "");
  if (empty && !get("mapping").hidden && !update) {
    empty.focus();
    empty.scrollIntoView({block:"center",behavior:"instant"});
    return;
  }
  const {base,incoming,columns} = update || alignedImport();
  const previousBatch = stagedBatch?.previous;
  const pending = deliveryDraft;
  if (pending && get("destination-table").value !== (draftOrigin?.id ?? record.id)) throw changedTarget();
  const web = !get("page-intake").hidden;
  if (!update && needsReview(incoming)) throw Error("Review this page before updating the table.");
  if (web && !update && !previousBatch && !incoming.sourceRefs?.every(ref=>ref?.scope)) {
    const names = new Set(data.rows.map((r,i)=>JSON.stringify([data.sources[i],r[0]?.trim().toLowerCase()])));
    if (incoming.rows.some((r,i)=>r[0] && names.has(JSON.stringify([incoming.sources[i],r[0].trim().toLowerCase()])))) {
      const {confirmed} = await confirm({title:"Keep these as separate offers?",
        message:pending ? "This text has names already saved from this site. Without product links, continuing will keep both offers." :
          "Some names already exist at this site. To update prices, cancel and pick again with Save source links on. Continuing keeps both offers in the comparison."});
      if (!confirmed || staged !== original || before !== activeRevision) return;
    }
  }
  const {table:combined,positions} = update?.result ?? planAppend(base,incoming,web);
  const retained = previousBatch?.positions.map(i=>update?.result.rowMap?.[i] ?? i) ?? [];
  if (retained.length && stagedBatch.raw.sourceRefs) {
    const refs = combined.rows.map((_,i)=>combined.sourceRefs?.[i] ?? null);
    retained.forEach((pos,j)=>{ if (pos != null) refs[pos] ??= stagedBatch.raw.sourceRefs[j]; });
    combined.sourceRefs = validate({...combined,sourceRefs:refs}).sourceRefs;
  }
  const added = update ? update.result.added.length : combined.rows.length - data.rows.length;
  if (!update && !added && !stagedSession) throw Error("No new rows. This source and these values are already present.");
  const skipped = staged.rows.length - added;
  const state = {...view.state(),baseline:undefined};
  const rowMap = update?.result.rowMap;
  if (rowMap) state.stars = [...new Set(state.stars.map(i=>rowMap[i]))];
  checkRatings(combined);
  if (state.rules.some(rule => /^[$¥]/.test(rule.unit)) &&
      incoming.sources.some(s=>!data.sources.includes(s))) {
    const {confirmed} = await confirm({title:"Same currency?",message:"A symbol can represent different currencies. Append only if matching symbols mean the same currency."});
    if (!confirmed || original !== staged || before !== activeRevision || (update && review !== update)) return;
  }
  const changed = update?.result.changed.length ?? 0;
  if (added || changed || rowMap || combined.headers.length !== data.headers.length) {
    const previous = {data,title:title.value,state:view.state(),dirty:dirty || !!draftOrigin};
    const stored = pending && await keepDelivery(pending,combined,state);
    display(combined, title.value, record, state, true, stored);
    lastMerge = {...previous,revision:activeRevision,
      added:Array.from({length:added},(_,n)=>combined.rows.length - added + n)};
    updateMergeHint();
    get("merge-info").textContent = update ? changed + " updated · " + added + " new" :
      added + " added" + (skipped ? " · " + skipped + " skipped" : "") + " · " + combined.rows.length + " total";
    if (zh()) get("merge-info").textContent = (changed ? "已更新 " + changed + " 行 · " : "") + "新增 " + added + " 行 · 共 " + combined.rows.length + " 行";
    if (update?.result.skipped) get("merge-info").append(zh() ? " · 跳过 " + update.result.skipped + " 行" :
      " · " + update.result.skipped + " skipped");
    if (rowMap) get("merge-info").textContent = t("Repeated captures combined. Earlier prices are in history.");
    get("last-merge").hidden = false;
  }
  if (stagedSession) {
    const handles = Array(combined.rows.length).fill(null);
    const batch = {raw:stagedBatch.raw,positions:[...retained,...positions],columns:previousBatch?.columns ?? columns};
    batch.positions.forEach((pos,j)=>{ if (pos != null) handles[pos] ??= batch.raw.anchors[j]; });
    linkPage(stagedSession,handles,batch);
    stagedSession = stagedAnchors = undefined;
  }
  closeImport();
  window.scrollTo({top:0,behavior:"instant"});
  if (pending) return say(pickerPanel() ? "Draft ready · Pick another page or save." : "Draft backed up locally · Recover from Saved.");
  if (rowMap || update?.result.skipped) return say("Review the updated table and save your changes.");
  if (zh()) return say("已更新 " + changed + " 行，新增 " + added + " 行。原有行均保留。");
  say(update ? changed + " updated · " + added + " added · no rows removed." :
    added + " added · " + skipped + " exact duplicates skipped. Save to keep these changes.");
}
function tryBooks() {
  display(sample,t("Book shortlist"));
  get("starter").hidden = true;
  get("workspace").hidden = false;
  buttons();
  say("Sample · Import your own table from Ask Cove or try the weights.");
  title.focus();
}
get("demo").onclick = guard(async () => { get("extra-tools").open = false; if (await discard()) tryBooks(); });
get("starter-demo").onclick = guard(tryBooks);
get("starter-paste").onclick = () => { get("import").click(); get("paste").focus(); };
get("fresh").onclick = guard(async()=>{
  if (!await discard()) return;
  closeImport();
  display(sample,t("Book shortlist"));
  expand("shelf",false);
  get("new-title").focus();
});
get("new-title").onkeydown = event=>{
  if (event.key === "Enter" && !event.isComposing) get("web-pick").click();
};
get("shelf").onclick = guard(async () => {
  if (!get("library").hidden) return expand("shelf",false);
  libraryMode = "all";
  get("find-saved").value = "";
  await list();
  get("find-saved").focus();
});
get("refresh").onclick = guard(list);
get("reload").onclick = guard(async () => { await list(); get("notice").hidden = true; });
get("save").onclick = guard(save);
get("save-copy").onclick = guard(() => save(true));
get("delete").onclick = guard(remove);
get("share").onclick = guard(async () => { view.assertValid(); await cove.ui.reviewContext(); });
get("export").onclick = guard(async () => {
  view.assertValid();
  const visible = view.visible();
  if (!visible.length) throw Error("No rows to export.");
  const result = await cove.files.save({ name: "Rowfold.csv", text: csv(data, visible) });
  if (result?.downloaded) say(zh() ? "CSV 下载已开始 · " + visible.length + " 行" : "CSV download started · " + visible.length + " rows.");
});

// A text handoff can open a new frame. Keep the last explicit choice for
// this installed copy and always show the destination before appending.
function rememberTable(id) {
  if (pickerPanel()) queueDraft(()=>cove.sql.execute("INSERT OR REPLACE INTO preferences(id,value) VALUES('destination',?)",[id]));
}
function rowCount(n) {
  return n + (zh() ? " 行" : n === 1 ? " row" : " rows");
}
function showTotal() {
  const box = get("incoming-total");
  const count = staged.rows.length;
  box.hidden = get("page-intake").hidden || get("append").hidden || !data || data === sample;
  if (box.hidden) return;
  const source = draftOrigin || dirty ? "Draft" : "Saved";
  const part = (label,n)=> {
    const block = element("div");
    block.append(element("small",t(label)),element("strong",String(n)));
    return block;
  };
  box.replaceChildren(part(source,data.rows.length),element("span","+"),
    part("Incoming",count),element("span","="),part("Total rows",data.rows.length+count));
  get("append").textContent = zh() ? "追加 "+count+" 行" : "Append "+rowCount(count);
}
async function savedTargets() {
  const saved = await cove.sql.query("SELECT id,title,revision,json_array_length(body,'$.rows') AS n FROM collections ORDER BY id=(SELECT value FROM preferences WHERE id='destination') DESC,updated DESC,id LIMIT 500");
  if (!saved.length) return [];
  // Keep the saved version selectable. Never substitute a same-named table
  // or a draft that predates a change in another view.
  const drafts = await cove.sql.query("SELECT d.id,d.title,d.updated,c.id AS parent,c.revision,json_array_length(d.body,'$.rows') AS n FROM drafts d JOIN collections c ON json_extract(d.body,'$.resume.id')=c.id AND json_extract(d.body,'$.resume.revision')=c.revision ORDER BY d.updated DESC,d.id LIMIT 100");
  return saved.flatMap(row=>[...drafts.filter(d=>d.parent===row.id),row]);
}
function changedTarget() {
  get("reload-targets").hidden = false;
  return Error("This table changed. Refresh and check the destination again.");
}
async function keepDelivery(pending,table,state) {
  // Consume the pending selection and the chosen draft in one transaction.
  // A stale panel cannot advance the saved table or discard another review.
  const id = crypto.randomUUID(), parent = record.id;
  const conditions = draftOrigin ? " AND EXISTS (SELECT 1 FROM drafts WHERE id=? AND updated=?)" : "";
  const args = draftOrigin ? [draftOrigin.id,draftOrigin.updated] : [];
  const statements = [{
    sql:"UPDATE drafts SET id=?,title=?,body=?,updated=? WHERE id=? AND EXISTS (SELECT 1 FROM collections WHERE id=? AND revision=?)"+conditions,
    params:[id,title.value,draftBody(table,state,record),Date.now(),pending,parent,record.revision,...args]
  }];
  if (draftOrigin) statements.push({
    sql:"DELETE FROM drafts WHERE id=? AND updated=? AND EXISTS (SELECT 1 FROM drafts WHERE id=?)",
    params:[...args,id]
  });
  if (pickerPanel()) statements.push({
    sql:"INSERT OR REPLACE INTO preferences(id,value) SELECT 'destination',? WHERE EXISTS (SELECT 1 FROM drafts WHERE id=?)",
    params:[parent,id]
  });
  await cove.sql.transaction(statements);
  const [stored] = await cove.sql.query("SELECT id FROM drafts WHERE id=?",[id]);
  if (!stored) throw changedTarget();
  return id;
}
async function storeIncoming(id,title,table) {
  const saved = await cove.sql.execute("INSERT INTO collections(id,title,body,revision,updated) VALUES(?,?,?,1,?) ON CONFLICT(id) DO NOTHING",
    [id, title, JSON.stringify(storedTable(table)), Date.now()]);
  if (saved.changes) queueDraft(()=>cove.sql.execute("DELETE FROM drafts WHERE id=?",[id]));
  return saved;
}
async function stageDelivery(id,table,targets,selected = targets[0]?.id) {
  const before = activeRevision;
  const choice = targets.find(row=>row.id === selected);
  if (!choice) throw changedTarget();
  const [target] = choice.parent ?
    await cove.sql.query("SELECT d.title,d.body,c.id,c.revision FROM drafts d JOIN collections c ON c.id=? AND c.revision=? WHERE d.id=? AND d.updated=?",
      [choice.parent,choice.revision,selected,choice.updated]) :
    await cove.sql.query("SELECT id,title,revision,body FROM collections WHERE id=?",[selected]);
  if (!target || before !== activeRevision) throw changedTarget();
  const body = JSON.parse(target.body);
  display(validate(body),target.title,{id:target.id,revision:target.revision},body.state ?? body.comparison);
  if (choice.parent) {
    draftOrigin = choice;
    record.continuing = true;
  }
  deliveryDraft = id;
  get("reload-targets").hidden = true;
  stage(table,true);
  const menu = get("destination-table");
  choice.n = body.rows.length;
  choice.title = target.title;
  menu.replaceChildren(...targets.map(row=>new Option(
    (row.parent ? t("Draft")+" · " : "")+row.title+" · "+rowCount(row.n),row.id)));
  menu.value = selected;
  menu.onchange = guard(async()=>{
    try { await stageDelivery(id,staged,targets,menu.value); }
    catch (error) { menu.value = selected; throw error; }
    menu.focus({preventScroll:true});
  });
  get("reload-targets").onclick = guard(async()=>{
    const fresh = await savedTargets();
    const next = fresh.find(row=>row.id===selected) ?? fresh.find(row=>row.id===target.id);
    if (!fresh.length) throw Error("This table was removed. Save as a new table.");
    await stageDelivery(id,staged,fresh,next?.id);
    menu.focus({preventScroll:true});
  });
  get("destination").hidden = false;
  get("page-target").hidden = true;
  get("page-links").textContent = t(choice.parent ?
    "Continuing your draft. Save when you finish collecting." :
    "Append to a draft, then save when you finish collecting.");
  if (!table.sourceRefs) get("page-links").append(" "+t("Only the site name was shared."));
  else if (table.sourceRefs.some(r=>r?.kind==="page")) get("page-links").append(" "+t("Page link included. No row position."));
  get("create").textContent = t("Save as new table");
}
const deliveries = new Set();
async function receive(selection) {
  if (deliveries.has(selection.id)) return;
  deliveries.add(selection.id);
  try {
    const source = selection.domain;
    const structured = selection.format === "cove.browser-table/1";
    const table = structured ? browserTable(selection) : selectionTable(selection);
    const before = activeRevision;
    table.headers = distinctHeaders(table.headers);
    const id = "selection-" + selection.id;
    const targets = await savedTargets();
    const pending = targets.length > 0 && (structured || table.headers.length > 1);
    const saved = pending
      ? await cove.sql.execute("INSERT INTO drafts(id,title,body,updated) SELECT ?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM collections WHERE id=?) ON CONFLICT(id) DO NOTHING",
        [id,source,JSON.stringify(storedTable(table)),Date.now(),id])
      : await storeIncoming(id,source,table);
    if (structured) await cove.ui.acceptBrowserTable(selection.id);
    else await cove.ui.acceptBrowserSelection(selection.id);
    await observe(true);
    if (before !== activeRevision || dirty || busy || staged || get("editor").open || get("paste").value || !saved.changes)
      return say("Selection received. Open Saved to review it.");
    if (pending) {
      busy = true;
      buttons();
      try { await stageDelivery(id,table,targets); }
      finally { busy = false; buttons(); }
    } else {
      display(table,source,{id,revision:1});
      rememberTable(id);
      if (!structured && selection.url && !table.sourceRefs) say("The link was invalid. Saved the text and site name only.");
    }
  } catch (error) { deliveries.delete(selection.id); report(error); }
}

function contextChanged(ctx) {
  offline = ctx.phone && ctx.connected === false;
  buttons();
  if (offline) { say("Connection interrupted. Check saved data on reconnect."); return; }
  if (session && ["picking","navigating"].includes(ctx.browserSession?.status)) {
    release(false);
    buttons();
  }
  if (session) markActive(ctx.browserSession?.activeAnchor);
  if (session && session.id !== ctx.browserSession?.id) {
    release();
    buttons();
  }
  if (stagedSession && stagedSession.id !== ctx.browserSession?.id) {
    stagedSession = stagedAnchors = undefined;
    get("changes").querySelectorAll(".change-locate").forEach(el=>el.remove());
    detail.textContent = t("Source disconnected · Snapshot only");
    buttons();
  }
  if (session && ctx.browserSession?.added) detail.textContent = ctx.browserSession.added + (zh() ? " 行新增" : " new rows");
  if (ctx.surface === "panel" && ctx.browserTable?.format === "cove.browser-table/1" && cove.supports("ui.acceptBrowserTable"))
    void receive(ctx.browserTable);
  if (ctx.surface === "panel" && ctx.browserSelection?.format === "cove.browser-selection/1" && cove.supports("ui.acceptBrowserSelection"))
    void receive(ctx.browserSelection);
  if (ctx.handoff && ctx.handoff.id !== lastHandoff) {
    lastHandoff = ctx.handoff.id;
    try {
      const shared = snapshot(ctx.handoff.snapshot.items);
      if (busy || dirty || staged || get("paste").value) return say("Keep this draft or finish it before continuing from the card.");
      const trial = JSON.parse(ctx.handoff.text || "{}");
      const initial = sharedState(ctx.handoff.snapshot.items);
      const rules = settings(trial,shared.headers.length);
      display(shared, t("Shared shortlist"), undefined, {...initial,...rules,stars:trial.stars ?? initial.stars,
        favorites:trial.favorites === true,baseline:trial.frozen || !rules ? initial.baseline : undefined}, true);
    } catch { say("This shared selection could not be restored."); }
  }
}
async function start() {
  await cove.ready;
  await cove.sql.migrate(steps);
  const prefs = await cove.sql.query("SELECT id,value FROM preferences WHERE id='language'");
  const pref = prefs.find(p=>p.id==="language");
  language(pref?.value);
  ready = true;
  display(sample, t("Book shortlist"));
  const initial = cove.ui.getContext();
  document.body.dataset.surface = initial.surface;
  if (initial.suggestedText?.text) {
    expand("import", true);
    get("paste").value = initial.suggestedText.text;
    pasteSource = "Chat";
    editSource();
    try {
      const tables = markdownTables(initial.suggestedText.text);
      if (tables.length) previewText(tables);
    } catch (error) { report(error); }
  }
  cove.ui.onContextChange(contextChanged);
  await observe();
  if (!initial.browserTable && !initial.browserSelection && !initial.handoff && !initial.suggestedText) {
    const before = activeRevision;
    const [row] = await cove.sql.query(pickerPanel()
      ? "SELECT id,title,revision,body FROM collections ORDER BY id=(SELECT value FROM preferences WHERE id='destination') DESC,updated DESC,id LIMIT 1"
      : "SELECT id,title,revision,body FROM collections ORDER BY updated DESC,id LIMIT 1");
    if (row && before === activeRevision && !dirty && !busy && !staged && !get("editor").open && data === sample) {
      const body = JSON.parse(row.body);
      display(validate(body), row.title, { id: row.id, revision: row.revision }, body.state ?? body.comparison);
      await offerDraft(record);
    }
  }
  cove.actions.register("tables.review", () => {
    view.assertValid();
    const items = reference(data, reviewWindow(),{...view.state(),language:document.documentElement.lang},view.ranking());
    if (bytes(JSON.stringify(items)) > 16*1024) throw Error("A row exceeds the Chat limit. Shorten its values.");
    return items;
  });
  window.addEventListener("focus", () => observe());
  setInterval(() => { if (!document.hidden && !busy) void observe(); }, 5000);
}
buttons();
start().catch(report);
