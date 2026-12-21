// PageSkiff workspace and selection history.
const groups = [
  ["Organize", "stack", ["01","02","03","04","05","08","09","11","12"]],
  ["Convert & compress", "convert", ["14","15","16","17","18","19","20"]],
  ["Edit & sign", "pen", ["25","26","27","28","29","31","32","33"]],
  ["Read & ask", "book", ["37","39","40","41","42","43","46"]],
  ["Privacy & properties", "shield", ["35","36","50"]]
];

const icons = {
  list:"M3 5h4v4H3zM3 15h4v4H3zM11 6h10M11 9h7M11 16h10M11 19h7",
  chat:"M21 11.5a9 9 0 0 1-9.5 9 10 10 0 0 1-4.5-1L2 21l1.5-5A9.5 9.5 0 1 1 21 11.5ZM8 10h8m-8 4h5",
  split:"M5 20V6l4 4M5 6l-4 4m4 6h9a4 4 0 0 0 4-4V4m-4 4 4-4 4 4",
  globe: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20",
  tools: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM17.5 14v7M14 17.5h7",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  selected: "M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10M8 11l4 4 9-11",
  check: "M5 12l4 4L19 6",
  stack: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  convert: "M3 7h17l-4-4M21 17H4l4 4",
  book: "M12 6C8 3 6 3 2 4v15q6-2 10 1 4-3 10-1V4q-5-1-10 2v14",
  pen: "M4 16 16 4a3 3 0 0 1 4 4L8 20l-5 1zM14 6l4 4",
  shield: "M12 2Q8 5 3 5q0 13 9 17 9-4 9-17-5 0-9-3zm-4 10 3 3 5-6",
  save: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  restart: "M3 5v6h6M3.5 11a8.5 8.5 0 1 1 2 7",
  key: "M2 5h20v14H2zM6 10h.3m3.7 0h.3m3.7 0h.3m3.7 0h.3M8 15h8",
  search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0zM16 16l5 5",
  chevron:"M6 9l6 6 6-6",
  insert:"M6 3h8l5 5v13H5V3h1M14 3v6h5M9 14h6m-3-3v6",
  move:"M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4M12 3v18M9 6l3-3 3 3M9 18l3 3 3-3",
  trash:"M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7",
  undo:"M9 5l-6 6 6 6M3 11h11q7 0 7 8",
  redo:"M15 5l6 6-6 6m6-6H10q-7 0-7 8",
  extract:"M13 4H4v16h9M10 12h11m-5-5 5 5-5 5",
  menu:"M3 6h18M3 12h18M3 18h18",
  x:"M6 6l12 12M18 6 6 18",
  expand:"M4 10V4h6M14 4h6v6m0 4v6h-6m-4 0H4v-6"
};

const $ = id => document.getElementById(id);
const svg = name => '<svg class="s" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="' + icons[name] + '"/></svg>';
const symbol = el => el.insertAdjacentHTML("afterbegin", svg(el.dataset.icon));
document.querySelectorAll("[data-icon]").forEach(symbol);

function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  return el;
}

function button(text, handler, className) {
  const el = element("button", className, text);
  el.onclick = handler;
  return el;
}

const fileLabel = p => p.source === "blank" ? t(sources.blank) : sources[p.source] + " · " + t("p. {n}",p.num);
function thumbnail(p) {
  const img = element("img");
  img.alt = "";
  const opt=settings(p);
  if(opt.thumb || p.thumb)img.src=opt.thumb||p.thumb;
  else if(p.source==="blank")img.classList.add("paper");
  else {img.dataset.page=p.id;thumbObserver.observe(img)}
  return img;
}

let pages = [];
let selected = new Set();
let filter = "all";
let anchor, dragged, serial = 0;
let numbering = null;
let listMode = false, searchMode = true;
let draft = null, toastTimeout;
let previewKey = null;
const compact = matchMedia("(max-width:950px)");
const searching = () => !!$("search").value.trim();
const showRows = () => searching() ? searchMode : listMode;
const keyPrefix = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ " : "Ctrl + ";
$("shortcut").textContent = keyPrefix+"K";
const past = [], future = [];
const dialog = document.querySelector("dialog");
const body = $("body");
const close = () => dialog.close();
dialog.addEventListener("close", () => {
  if (dialog.open) return;
  endJob();
  previewKey = null;
  body.replaceChildren();
  $("actions").replaceChildren();
});
const plural = n => t(n === 1 ? "{n} page" : "{n} pages",n);
const chosen = () => pages.filter(p => selected.has(p));
const snapshot = () => ({
  pages, selected: new Set(selected), numbering, filter, edits, properties,
  query: $("search").value, scroll: $("scroll").scrollTop, draft
});
const names = {all:"All pages", picked:"Selected"};


const requested = (navigator.languages?.length ? navigator.languages : [navigator.language])
  .map(code => code.split("-")[0].toLowerCase()).find(code => languages.includes(code));
let language = languages.indexOf(requested || "en");

function t(key, value) {
  const label = strings[key]?.[language-1] ?? key;
  return value == null ? label : label.replace("{n}", String(value));
}

// Translate only static controls. Never run a document, filename or search string through the dictionary.
const interfaceLabels = [];
for (const el of document.querySelectorAll("#desk *, dialog *, title")) {
  for (const attr of ["title","aria-label","placeholder"]) {
    const original = el.getAttribute(attr);
    if (original) interfaceLabels.push(() => el.setAttribute(attr,t(original)));
  }
  for (const node of el.childNodes) {
    if (node.nodeType !== Node.TEXT_NODE) continue;
    const original = node.nodeValue.trim();
    if (Object.hasOwn(strings,original)) interfaceLabels.push(() => { node.nodeValue = t(original); });
  }
}
const picker = $("language");
languageNames.forEach((label,i) => {
  const option = new Option(label,languages[i]);
  option.lang = languages[i];
  picker.add(option);
});
function setLanguage(index) {
  hideFeedback();
  language = index;
  picker.selectedIndex = index;
  document.documentElement.lang = languages[index] === "zh" ? "zh-Hans" : languages[index];
  interfaceLabels.forEach(update => update());
  render();
  $("receipt").textContent=t("Drop the result here or paste with {n}.",keyPrefix+"V");
}
picker.onchange = () => {setLanguage(picker.selectedIndex);saveLanguage()};

function visible() {
  const term = $("search").value.toLowerCase().trim();
  return pages.filter(p =>
    (filter === "all" || filter === p.source || filter === "picked" && selected.has(p))
    && (!term || transcript(p).replace(/\s+/g, " ").toLowerCase().includes(term)));
}
function scope() {
  return selected.size ? chosen() : visible();
}

function hideFeedback() {
  clearTimeout(toastTimeout);
  $("feedback").hidden = true;
}
function feedback(message, reverse = "Undo") {
  hideFeedback();
  $("feedback").querySelector("span").textContent = message;
  $("reverse").hidden = !reverse;
  if (reverse) $("reverse").textContent = t(reverse);
  $("reverse").onclick = reverse ? () => $(reverse.toLowerCase()).click() : null;
  $("feedback").hidden = false;
  toastTimeout = setTimeout(hideFeedback, 4500);
}

// Changes made outside the filter are never silently part of an operation.
function checkScope(run) {
  const shown = new Set(visible());
  const outside = chosen().filter(p => !shown.has(p));
  if (!outside.length) return run();
  open(t("Review hidden pages"), "review");
  info(t("These selected pages are outside the current view."), "scope");
  review(outside);
  action(t("Cancel"), close);
  action(t("Include all selected"), () => { close(); run(); });
  action(t("Deselect hidden pages"), () => {
    close();
    for (const item of outside) selected.delete(item);
    anchor = null;
    render();
  }, true);
}

function menu(open) {
  document.querySelector("main").inert = open && compact.matches;
  $("area").classList.toggle("open", open);
  $("menu").setAttribute("aria-expanded", open);
  if (open) $("all").focus();
}
function show(which) {
  menu(false);
  anchor = null;
  filter = which;
  $("search").value = "";
  searchMode = true;
  $("scroll").scrollTop = 0;
  render();
}

function edit(next, keep = [], message = "", options = {}) {
  past.push(snapshot());
  if (past.length > 80) past.shift();
  future.length = 0;
  pages = next;
  selected = new Set(keep);
  if ("numbering" in options) numbering = options.numbering;
  if (options.edits) edits=options.edits;
  if ("properties" in options) properties=options.properties;
  if (options.reset) draft = null;
  const scroll = $("scroll").scrollTop;
  if (options.stay) render();
  else show("all");
  if (!options.reset) $("scroll").scrollTop = scroll;
  if (keep.length && $(keep[0].id)) {
    $(keep[0].id).scrollIntoView({block:"nearest"});
    $(keep[0].id).focus({preventScroll:true});
  }
  feedback(message);
}
function restore(from, to) {
  if (!from.length) return;
  to.push(snapshot());
  const state = from.pop();
  ({pages, selected, filter, numbering, draft, edits, properties} = state);
  $("search").value = state.query;
  anchor = null;
  render();
  $("scroll").scrollTop = state.scroll;
  const undoing = from === past;
  feedback(t(undoing ? "Edit undone" : "Edit restored"), undoing ? "Redo" : "Undo");
}
function toggle(p, shift) {
  const list = visible(), a = list.indexOf(anchor), b = list.indexOf(p);
  if (shift && a >= 0 && b >= 0) {
    for (const item of list.slice(Math.min(a,b), Math.max(a,b)+1)) selected.add(item);
  } else {
    if (selected.has(p)) selected.delete(p);
    else selected.add(p);
    anchor = p;
  }
  render();
}

function reorder(moving, offset) {
  const base = pages.filter(p => !moving.includes(p));
  base.splice(offset, 0, ...moving);
  if (base.some((p,i) => pages[i] !== p)) edit(base, moving, t("Pages moved"));
}
function enableDrag(tile, page, p) {
  page.draggable = true;
  page.ondragstart = e => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain",p.id);
    dragged = selected.has(p) ? chosen() : [p];
  };
  const after = e => showRows() ? e.clientY > tile.getBoundingClientRect().top + tile.offsetHeight / 2 :
    e.clientX > tile.getBoundingClientRect().left + tile.offsetWidth / 2;
  const clear = () => tile.classList.remove("before","after");
  tile.ondragover = e => {
    if (!dragged || dragged.includes(p)) return;
    e.preventDefault();
    clear();
    tile.classList.add(after(e) ? "after" : "before");
  };
  tile.ondragleave = clear;
  tile.ondrop = e => {
    clear();
    e.preventDefault();
    if (!dragged || dragged.includes(p)) return;
    const base = pages.filter(item => !dragged.includes(item));
    reorder(dragged, base.indexOf(p) + Number(after(e)));
    dragged = null;
  };
  page.ondragend = () => { dragged = null; clear(); };
}
function addNumber(el, p, config = numbering, list = pages) {
  if (!config) return;
  const items = list.filter(item => config.targets.includes(item));
  const pos = items.indexOf(p) - Number(config.skip);
  if (pos < 0) return;
  const value = pos + config.start;
  el.append(element("span","pageNumber " + config.placement,numberString(p,list,config)));
}

function passage(p) {
  const snippet = element("span", "snippet");
  const text = transcript(p).replace(/\s+/g," ").trim();
  const query = $("search").value.trim();
  const at = text.toLowerCase().indexOf(query.toLowerCase());
  if (!query || at < 0) {
    snippet.textContent = text || t("Blank page");
  } else {
    const left = Math.max(0, at-28);
    const previousSpace = text.lastIndexOf(" ", left);
    const from = left > 0 && previousSpace >= 0 ? previousSpace+1 : 0;
    snippet.append((from ? "… " : "") + text.slice(from,at),
      element("mark",null,text.slice(at,at+query.length)), text.slice(at+query.length));
  }
  return snippet;
}

function card(p) {
  const n = pages.indexOf(p)+1;
  const el = element("div", "tile " + p.source);
  const page = button("", e => {
    toggle(p, e.shiftKey);
    $(p.id)?.focus({preventScroll:true});
  }, "page");
  page.id = p.id;
  page.setAttribute("aria-pressed", selected.has(p));
  page.setAttribute("aria-label",t("Page {n}",n) + ", " + fileLabel(p));
  const tick = element("span","tick");
  tick.innerHTML = svg("check");
  const sheet = element("span", "sheet");
  sheet.append(thumbnail(p));
  addNumber(sheet,p);
  page.append(sheet,tick);
  if (filter === "all" && !$("search").value) enableDrag(el,page,p);
  page.onkeydown = e => {
    if (e.key === " ") { e.preventDefault(); preview(p); }
  };
  const label = element("div","caption");
  const expand = button("", () => preview(p));
  expand.title = t("Preview page {n}",n);
  expand.setAttribute("aria-label", expand.title);
  expand.innerHTML = svg("expand");
  label.append(element("strong",null,n),element("i","dot"),element("span",null,p.source==="blank"?t(sources.blank):sources[p.source]));
  if (p.num) label.append(element("small",null,t("p. {n}",p.num)));
  if (showRows()) {
    const block = element("span","entry");
    block.append(...label.childNodes);
    const details = element("span","details");
    details.append(block,passage(p));
    page.append(details);
    label.append(expand);
  } else {
    expand.prepend(...label.childNodes);
    label.append(expand);
  }
  label.title = fileLabel(p);
  el.append(page,label);
  return el;
}

function render() {
  $("area").classList.toggle("empty",!pages.length);
  $("demoTag").hidden=!demo;
  $("reset").disabled=!pages.length;
  $("add").hidden=!pages.length;
  $("export").hidden=!pages.length;
  $("quick").replaceChildren(...["01","02","14","16"].map(id=>button(toolStrings[id][0][language],()=>tool(id),"framed")));
  const visiblePages = visible(), count = selected.size;
  thumbObserver.disconnect();renderSidebar();
  const matches = visiblePages.filter(p => selected.has(p)).length;
  $("grid").classList.toggle("rows",showRows());
  $("cards").setAttribute("aria-pressed",!showRows());
  $("rows").setAttribute("aria-pressed",showRows());
  $("bar").classList.toggle("hasSelection",count>0);
  $("grid").replaceChildren(...visiblePages.map(card));
  for (const id of ["merge","split"]) $(id).hidden = !!count;
  for (const id of ["extract","remove","move"]) $(id).hidden = !count;
  $("merge").disabled = new Set(visiblePages.map(p=>p.source)).size < 2;
  $("split").disabled = visiblePages.length < 2;
  $("selection").hidden = !count;
  $("status").classList.toggle("last",count>0);
  $("hint").hidden = !!count;
  $("endSearch").hidden=!$("search").value;
  $("reviewSelected").textContent = t("{n} selected",count)
    + (count>matches ? " · "+t("{n} hidden",count-matches) : "");
  $("reviewSelected").title = t("Jump to selection");
  $("draft").disabled = chosen().every(p => !transcript(p));
  $("draft").setAttribute("aria-pressed", draft?.has(chosen().filter(p=>transcript(p)).map(p=>p.id).join(",")) ?? false);
  $("draft").title = toolStrings["42"][0][language];
  for (const source of files.keys()) {
    if(!$(source))continue;
    const file = $(source).querySelector("small");
    file.replaceChildren(element("i","dot"),plural(pages.filter(p => p.source === source).length));
  }
  $("total").textContent = visiblePages.length;
  document.querySelector("#head h1").textContent = $("search").value ? t("Search results") : names[filter]?t(names[filter]):sources[filter];
  for (const id of ["all","picked",...files.keys()]) {
    $(id)?.setAttribute("aria-pressed",filter === id);
  }
  $("all").querySelector("b").textContent = pages.length;
  $("picked").querySelector("b").textContent = count;
  $("selectAll").checked = matches > 0 && matches === visiblePages.length;
  $("selectAll").indeterminate = matches > 0 && matches < visiblePages.length;
  $("selectAll").disabled = !visiblePages.length;
  $("selectName").textContent = count ? t("{n} selected",count) : t("Select all");
  $("status").textContent = plural(pages.length) + "  ·  " + t("{n} without text",pages.filter(p=>!transcript(p)).length);
  $("hint").textContent = filter === "all" && !$("search").value ?
    t("Drag to reorder  ·  Space to preview") : t("Selection carries across filters");
  for (const id of ["move","extract","remove"]) $(id).disabled = !count;
  $("move").disabled ||= count === pages.length;
  $("remove").disabled ||= count === pages.length;
  $("undo").disabled = !past.length;
  $("redo").disabled = !future.length;
  $("export").disabled = !scope().length;
  $("none").hidden = !!visiblePages.length;
  $("none").querySelector("h2").textContent = filter === "picked" && !count ? t("No pages selected") : t("No pages here");
  $("none").querySelector("p").textContent = filter === "picked" && !count ?
    t("Choose pages in the grid to review them together.") : t("Try another search or return to the full workspace.");
}

function open(title, style="") {
  endJob();
  menu(false);
  hideFeedback();
  previewKey = null;
  $("title").textContent = title;
  dialog.className = style;
  body.replaceChildren();
  $("actions").replaceChildren();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $("close").focus();
}
function action(label, fn, main=false) {
  const el = button(label, fn, main ? "primary" : "framed");
  $("actions").append(el);
  return el;
}
function info(text, type) {
  body.append(element("p", type, text));
}
function select(label, values, onChange) {
  const field = element("label", null, label), list = element("select");
  values.forEach((item,i) => list.add(new Option(item, String(i))));
  field.append(list);
  body.append(field);
  list.onchange = () => onChange?.(list.selectedIndex);
  return list;
}
function preview(initial) {
  const list = visible();
  let index = list.indexOf(initial);
  open("", "preview");
  const stage = element("div","stage");
  const scale = button(t("Zoom in"),() => {
    const zoom = stage.classList.toggle("zoom");
    scale.textContent = t(zoom ? "Fit page" : "Zoom in");
    stage.scrollTo(0,0);
  },"zoom");
  const position = element("span");
  const controls = element("div","viewer");
  controls.append(position,scale);
  body.append(controls,stage);
  const prev = action(t("Previous"), () => go(-1));
  const next = action(t("Next"), () => go(1));
  const selectPage = action("", () => {
    toggle(list[index],false);
    updateSelection();
  }, true);
  function updateSelection() {
    const active = selected.has(list[index]);
    selectPage.setAttribute("aria-pressed",active);
    selectPage.textContent = t(active ? "Deselect" : "Select");
    position.textContent = (index+1) + " / " + list.length + "  ·  " + t("{n} selected",selected.size);
  }
  function go(step) {
    const newIndex = index + step;
    if (newIndex < 0 || newIndex >= list.length) return;
    index = newIndex;
    const p = list[index];
    $("title").textContent = fileLabel(p);
    const frame = element("div","largeSheet");
    const image = thumbnail(p);
    if (transcript(p)) image.alt = transcript(p);
    const {W,H}=layout(p);
    picture(p,pages,Math.min(2000/W,2400/H)).then(c=>{if(frame.isConnected)image.src=c.toDataURL("image/jpeg",.95)}).catch(()=>{});
    frame.append(image);

    stage.replaceChildren(frame);
    stage.scrollTo(0,0);
    prev.disabled = index === 0;
    next.disabled = index === list.length-1;
    updateSelection();
  }
  go(0);
  let start;
  stage.ontouchstart = e => { start = e.touches.length === 1 ? e.touches[0] : null; };
  stage.ontouchend = e => {
    if (!start || stage.classList.contains("zoom")) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.5) go(dx<0?1:-1);
    start = null;
  };
  previewKey = e => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      go(e.key === "ArrowLeft" ? -1 : 1);
    }
  };
  dialog.addEventListener("close", () => {
    const target = $(list[index].id) ?? $("grid").querySelector(".page") ?? $("back");
    target.focus({preventScroll:true});
    target.scrollIntoView({block:"nearest"});
  }, {once:true});
}

function review(list) {
  const rows = element("div","review");
  for (const [i,p] of list.entries()) {
    const row = element("div","row " + p.source);
    row.append(element("b",null,i+1),element("i","dot"),element("span",null,fileLabel(p)),
      element("em",null,t("Position {n}",pages.indexOf(p)+1)));
    rows.append(row);
  }
  body.append(rows);
}
function pageStrip(list, config = numbering, showOrder = false) {
  const strip = element("div","pageList");
  for (const p of list) {
    const item = element("figure");
    item.title = fileLabel(p);
    const sheet = element("span","sheet");
    sheet.append(thumbnail(p));
    addNumber(sheet,p,config,list);
    item.append(sheet,element("figcaption",null,showOrder ? fileLabel(p) : pages.indexOf(p)+1));
    if (showOrder) item.classList.add("ordered");
    strip.append(item);
  }
  body.append(strip);
  return strip;
}

function library(section = -1, query = "", returnTo = null) {
  open(t("All tools"), "library");
  const box = element("div","findTool");
  box.innerHTML = svg("search");
  const input = element("input");
  input.type = "search";
  input.id = "toolSearch";
  input.placeholder = t("Search by name or number");
  input.setAttribute("aria-label",input.placeholder);
  input.value = query;
  box.append(input);
  const tabs = element("div","toolbar");
  const results = element("div","results");
  results.setAttribute("aria-live","polite");
  body.append(box,tabs,results);
  const normalize = text => text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().trim();
  const links = () => [...results.querySelectorAll("button")];
  function update() {
    const q = normalize(input.value);
    tabs.replaceChildren();
    results.replaceChildren();
    [t("All 34"), ...groups.map(g => t(g[0]))].forEach((label,i) => {
      const tab = button(label, () => {
        section = i-1;
        update();
        tabs.children[i].focus();
      });
      tab.setAttribute("aria-pressed", i-1 === section);
      tabs.append(tab);
    });
    groups.forEach(([name,,tools],i) => {
      if (section !== -1 && section !== i) return;
      const list = element("div","toolList");
      for (const id of tools) {
        const names = toolStrings[id][0];
        if (q && !normalize([id,...names].join(" ")).includes(q)) continue;
        const link = button(names[language], () => tool(id, () => library(section,input.value,id)));
        link.dataset.tool = id;
        link.prepend(element("b",null,id));
        link.title=toolStrings[id][1][language];
        if(["39","40","41","42","43"].includes(id))link.append(element("small",null,"Cove"));
        list.append(link);
      }
      if (list.children.length) results.append(element("h3",null,t(name)),list);
    });
    if (!results.children.length) {
      results.append(element("p",null,t("No matching tools")));
      results.append(button(t("Search all tools"),()=>{
        input.value = "";
        section = -1;
        update();
        input.focus();
      },"framed"));
    }
    results.scrollTop = 0;
  }
  input.oninput = () => { section = -1; update(); };
  input.onkeydown = e => {
    if (e.isComposing) return;
    if (e.key === "ArrowDown") { e.preventDefault(); links()[0]?.focus(); }
    if (e.key === "Enter") { e.preventDefault(); links()[0]?.click(); }
    if (e.key === "Escape" && input.value) {
      e.preventDefault();
      input.value = "";
      update();
    }
  };
  results.onkeydown = e => {
    if (!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    const buttons = links();
    const step = ["ArrowUp","ArrowLeft"].includes(e.key) ? -1 : 1;
    (buttons[buttons.indexOf(document.activeElement)+step] || input).focus();
  };
  update();
  if (returnTo) results.querySelector('[data-tool="'+returnTo+'"]')?.focus();
  else if (matchMedia("(pointer:fine)").matches) input.focus();
}

function tool(id, back, checked = false) {
  if (!checked && !["09","37","39"].includes(id)) {
    return checkScope(() => tool(id,back,true));
  }
  const [label,description] = toolStrings[id].map(row => row[language]);
  const list = scope();
  open(id + "  " + label, "review");
  info(description);
  action(typeof back === "function" ? t("All tools") : t("Cancel"), typeof back === "function" ? back : close);
  if(!pages.length && !["08","39"].includes(id)){
    action(t("Choose files"),()=>chooseFiles(id),true);
    return;
  }
  if (id === "37") {
    info(t("{n} without text",pages.filter(p=>!transcript(p)).length),"scope");
    action(t("Search"), () => { close(); $("search").focus(); },true);
    return;
  }
  if (id === "09") {
    const odd = pages.filter((p,i) => !(i%2)), even = pages.filter((p,i) => i%2);
    info(t("Replaces the selection across all files."), "scope");
    const choose = items => { close(); selected = new Set(items); show("all"); exportReview(items); };
    action(t("Odd ({n})",odd.length), () => choose(odd),true);
    action(t("Even ({n})",even.length), () => choose(even),true).disabled = !even.length;
    return;
  }
  if (id === "08") {
    const last = chosen().at(-1);
    const at = last ? pages.indexOf(last)+1 : pages.length;
    info(t("After position {n}",at), "scope");
    const choice=select(t("Paper"),[t("Match previous"),"A4","A3","Letter"]);
    action(t("Insert blank"), () => {
      const prev=pages[at-1],box=prev&&layout(prev);
      const [w,h]=choice.selectedIndex?sizes[choice.selectedIndex-1]:box?[box.W,box.H]:sizes[0];
      const page = {id:"blank-"+(++serial),source:"blank",text:"",w,h,rotation:0,lines:[]};
      close();
      edit(pages.toSpliced(at,0,page),[page],t("Page inserted"));
      $(page.id).scrollIntoView({block:"nearest"});
    },true);
    return;
  }
  if(id==="39")return ocrTool();
  if(id==="16")return imageTool();
  if (!list.length || (["03","04","05"].includes(id) && !selected.size)) {
    info(t("Select pages in the grid first."), "scope");
    action(t("Go to pages"), () => { close(); show("all"); },true);
    return;
  } else {
    info((selected.size ? t("Selection") : t("Visible pages")) + " · " + plural(list.length)
      + (list.some(p => !visible().includes(p)) ? " · " + t("Includes hidden pages") : ""), "scope");
    if (["01","03","04"].includes(id)) review(list);
    else if (!["05","28"].includes(id)) pageStrip(list);
    if (id === "28") return numberPages(list);

  }
  if (id === "04" || id === "05") {
    if (list.length === pages.length) { info(t("Leave at least one page outside this selection.")); return; }
    if (id === "04") {
      action(t("Remove {n}",plural(list.length)), () => { close(); edit(pages.filter(p => !selected.has(p)),[],t("Removed · {n}",plural(list.length))); },true);
    } else {
      const pos = select(t("First position after moving"),pages.slice(list.length-1).map((_,i) => String(i+1)));
      const base = pages.filter(p => !selected.has(p));
      const order = element("div","order");
      body.append(element("h3",null,t("Updated order")),order);
      pos.onchange = () => {
        const newOrder = base.toSpliced(pos.selectedIndex,0,...list);
        const strip = pageStrip(newOrder,numbering,true);
        order.replaceChildren(strip);
        for (const [i,p] of newOrder.entries()) strip.children[i].classList.toggle("moving",selected.has(p));
        strip.children[pos.selectedIndex].scrollIntoView({block:"nearest",inline:"nearest"});
      };
      pos.onchange();
      action(t("Move pages"), () => { close(); reorder(list,pos.selectedIndex); },true);
    }
    return;
  }
  if(id==="01"||id==="03"){
    if(id==="01")action(t("Add files"),()=>chooseFiles("01"));
    action(t("Review export"),()=>exportReview(list),true);
  }else if(id==="02")splitTool(list);
  else if(["11","12"].includes(id))geometryTool(id,list);
  else if(["14","15","17","18","19","20"].includes(id))convertTool(id,list);
  else if(id==="33")formTool(list);
  else if(["35","36"].includes(id))metadataTool(id,list);
  else if(+id>=25&&+id<=32)markTool(id,list);
  else readingTool(id,list);
}

function numberPages(list) {
  const placement = select(t("Placement"),[t("Bottom right"),t("Bottom center"),t("Bottom left")]);
  const format=select(t("Format"),["1","1 / 10"]);format.selectedIndex=Number(!!numbering?.total);
  const positions = ["right","center","left"];
  placement.selectedIndex = numbering ? positions.indexOf(numbering.placement) : 0;
  const field = element("label",null,t("Start at"));
  const start = element("input");
  start.type = "number";
  start.min = "1";
  start.max = "9999";
  start.required = true;
  start.value = numbering?.start ?? 1;
  field.append(start);
  stepControl(start,"Start at");
  const line = element("label","skip");
  const skip = element("input");
  skip.type = "checkbox";
  skip.checked = list.length > 1 && !!numbering?.skip;
  skip.disabled = list.length < 2;
  line.append(skip,t("Skip cover"));
  const output = element("div");
  body.append(field,line,element("h3",null,t("Numbered preview")),output);
  const config = () => ({total:!!format.selectedIndex,placement:positions[placement.selectedIndex],start:start.valueAsNumber,skip:skip.checked,targets:list});
  if (numbering) action(t("Remove numbering"), () => {
    close();
    edit(pages,chosen(),t("Numbering updated"),{numbering:null,stay:true});
  });
  const apply = action(t("Apply"), () => {
    close();
    edit(pages,chosen(),t("Numbering updated"),{numbering:config(),stay:true});
  },true);
  function update() {
    apply.disabled = !start.checkValidity();
    output.replaceChildren(pageStrip(list,apply.disabled ? null : config()));
  }
  start.oninput = format.onchange = placement.onchange = skip.onchange = update;
  update();
}

function exportReview(list) {
  open(t("Review export"), "review");
  const include = new Set(list);
  const name=field("Filename","PageSkiff");
  const badge = element("p","scope");
  badge.setAttribute("role","status");
  const sheets = element("div");
  body.append(badge, sheets, element("h3",null,t("Select pages to include")));
  const rows = element("div","review");
  function update() {
    const output = list.filter(p=>include.has(p));
    badge.textContent = baseName(name.value)+".pdf  ·  " + plural(output.length) + "  ·  " + t("New copy");
    sheets.replaceChildren(pageStrip(output));
    let n = 0;
    for (const [i,item] of list.entries()) {
      rows.children[i].querySelector("b").textContent = include.has(item) ? ++n : "–";
    }
    apply.disabled = !output.length;
  }
  for (const p of list) {
    const row = element("label","row " + p.source);
    const check = element("input");
    check.type = "checkbox";
    check.checked = true;
    check.onchange = () => {
      if (check.checked) include.add(p); else include.delete(p);
      update();
    };
    row.append(check,element("b"),element("i","dot"),element("span",null,fileLabel(p)),
      element("em",null,t("Position {n}",pages.indexOf(p)+1)));
    rows.append(row);
  }
  body.append(rows);
  name.oninput=update;
  if(!selected.size)info(t("Without a selection, export uses visible pages."),"note");
  action(t("Back to pages"),close);
  const apply = action(t("Create PDF"),()=>outputPDF(list.filter(p=>include.has(p)),baseName(name.value)),true);
  update();
}

function renderSidebar() {
  $("files").replaceChildren();
  $("categories").replaceChildren();
  for (const source of files.keys()) {
    const list = pages.filter(p => p.source === source);if(!list.length)continue;
    const file = button("", () => show(source), "source " + source);
    file.id = source;
    const name = element("span",null,files.get(source).name);
    const details = element("small",null,plural(list.length));
    details.prepend(element("i","dot"));
    name.append(details);
    file.append(thumbnail(list[0]),name);
    $("files").append(file);
  }
  groups.forEach(([name,icon,items],i) => {
    const category = button(t(name), () => library(i));
    category.dataset.icon = icon;
    symbol(category);
    category.append(element("span",null,items.length));
    $("categories").append(category);
  });
}
$("close").onclick = close;
$("menu").onclick = () => menu(!$("area").classList.contains("open"));
$("shield").onclick = () => menu(false);
$("all").onclick = $("back").onclick = () => show("all");
$("picked").onclick = () => show("picked");
$("tools").onclick = () => library();
$("export").onclick = () => checkScope(() => exportReview(scope()));
$("draft").onclick = () => tool("42");
$("reviewSelected").onclick = () => show("picked");
function clearSelection() {
  selected.clear();
  anchor = null;
  if (filter === "picked") show("all"); else render();
}
$("clear").onclick = clearSelection;
for (const id of ["cards","rows"]) $(id).onclick = () => {
  if (searching()) searchMode = id === "rows";
  else listMode = id === "rows";
  render();
};
compact.onchange = () => menu(false);
$("search").onkeydown = e => {
  if (e.isComposing) return;
  if (e.key === "Escape") {
    e.preventDefault();
    e.stopPropagation();
    $("search").value = "";
    $("search").oninput();
    $("search").blur();
  }
  if (e.key === "Enter" || e.key === "ArrowDown") {
    e.preventDefault();
    $("grid").querySelector(".page")?.focus();
  }
};
$("endSearch").onclick=e=>{
  e.preventDefault();$("search").value="";$("search").oninput();$("search").focus();
};
$("search").oninput = () => { anchor = null; if (!searching()) searchMode = true; $("scroll").scrollTop = 0; render(); };
$("selectAll").onchange = e => {
  const add = e.target.checked;
  visible().forEach(p => add ? selected.add(p) : selected.delete(p));
  render();
};
for (const [el,id] of Object.entries({merge:"01",split:"02",move:"05", insert:"08", remove:"04", range:"09", extract:"03"})) {
  $(el).onclick = () => tool(id);
}
$("reset").onclick = () => confirmReset(clearWorkspace);
$("undo").onclick = () => restore(past,future);
$("redo").onclick = () => restore(future,past);
$("help").onclick = () => {
  open(t("Try PageSkiff"));
  info(t("Files stay here until you choose to share."));
  info(t("Search for “harbor”, select all three results, then open Read & ask and choose 42 to check the original page references."), "scope");
  for (const [label,key] of [[t("Search"),"/"],[t("Search all tools"),keyPrefix+"K"],[t("Browse pages"),"← ↑ ↓ →"],[t("Select visible pages"),keyPrefix+"A"],[t("Preview a focused page"),t("Space")],[t("Select a range"),t("Shift + click")],[t("Undo / redo"),keyPrefix+"Z / ⇧ "+keyPrefix+"Z"],[t("Clear selection"),"Esc"]]) {
    const row = element("div","helpItem",label);
    row.append(element("kbd",null,key));
    body.append(row);
  }
  action(t("Got it"),close,true);
};
document.onkeydown = e => {
  if (e.isComposing || e.target.closest(".cv-popup")) return;
  if (dialog.open) { previewKey?.(e); return; }
  const key = e.key.toLowerCase();
  const mod = e.metaKey || e.ctrlKey;
  if (mod && key === "k") {
    e.preventDefault();
    library();
    $("toolSearch").focus();
    return;
  }
  if (e.target === $("search") || e.target === picker) return;
  if (e.key === "Escape") {
    if ($("area").classList.contains("open")) { menu(false); $("menu").focus(); }
    else if (selected.size) clearSelection();
    else if (searching()) { $("search").value = ""; $("search").oninput(); }
    return;
  }
  if (e.key === "/" && !mod) { e.preventDefault(); menu(false); $("search").focus(); }
  if (mod && key === "z") {
    e.preventDefault();
    $(e.shiftKey ? "redo" : "undo").click();
  }
  if (mod && key === "a") {
    e.preventDefault();
    for (const p of visible()) selected.add(p);
    render();
    $(e.target.id)?.focus({preventScroll:true});
  }
  if (["Delete","Backspace"].includes(e.key) && !mod && selected.size) {
    e.preventDefault();
    $("remove").click();
  }
  if (!e.target.classList.contains("page")) return;
  const cards = [...$("grid").querySelectorAll(".page")];
  const columns = cards.filter(card=>card.offsetParent.offsetTop === cards[0].offsetParent.offsetTop).length;
  const delta = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-columns, ArrowDown:columns}[e.key];
  if (delta == null) return;
  e.preventDefault();
  const i = cards.indexOf(e.target);
  const next = cards[i+delta];
  if (!next) return;
  if (e.shiftKey) {
    const list = visible();
    if (!anchor) anchor = list[i];
    toggle(list[i+delta],true);
  }
  $(next.id)?.focus();
};
startDesk();
