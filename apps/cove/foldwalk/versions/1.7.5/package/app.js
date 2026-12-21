import { printPlay } from "./print-play.js";
import { scenes, sceneProgress } from "./scenes.js";
import { fieldGames, earned } from "./games.js";
import { trailPoints } from "./trail.js";
import {
  editions,
  countryOf,
  editionFor,
  routeFor,
  phrase,
  artwork,
  streetMap,
} from "./cities.js";
import { photosForStop, landmarkPostcard } from "./landmarks.js";
import { foldedPaper } from "./paper.js";
import {
  shelf,
  countryView,
  cityView,
  showIndex,
  passportView,
  stampSeal,
} from "./atlas.js";
import { t, tr, locale, useLanguage, localize, languageLabel } from "./i18n.js";
import {
  schedule,
  checked,
  changeStopOrder,
  limit,
  clock,
  emptyStop,
  ticketDraft,
  stopItems,
} from "./route.js";
const $ = (id) => document.getElementById(id);
const node = (tag, cls, text) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
};
const btn = (text, run, cls) => {
  const el = node("button", cls, cls === "library-row" ? text : t(text));
  el.type = "button";
  el.onclick = run;
  return el;
};
let current = null,
  writing = false,
  modalFrom = null,
  dialogSequence = 0;
let selectedCity = editionFor("kyoto"),
  opened = false,
  reversed = false,
  station = 0,
  stamps = [],
  stampBusy = false;
const printStudy = printPlay(
  $("scene-glass"),
  $("scene-desk"),
  (id, mark) =>
    cove.sql.execute(
      "INSERT OR IGNORE INTO field_marks(edition,mark) VALUES(?,?)",
      [id, mark],
    ),
  (index) => {
    station = index;
    refreshPaper(routeNow());
  },
);
const example = () => routeFor(selectedCity);
const routeNow = () => current?.route ?? example();
const paper = foldedPaper(
  $("paper-stage"),
  $("paper"),
  () => setOpen(!opened),
  setOpen,
  (i) => {
    if (i < routeNow().stops.length) readStation(i);
    else setOpen(false);
  },
);
let flashTimer;
const progress = new Map();
function marksFor(id) {
  if (!progress.has(id)) progress.set(id, new Set());
  return progress.get(id);
}
function remember(value) {
  return cove.sql
    .execute("INSERT OR REPLACE INTO preferences(key,value) VALUES(?,?)", [
      "last",
      value,
    ])
    .catch(() =>
      notice(tr("Could not remember this page.", "未能记住当前页面。"), true),
    );
}
function panelOutline(show) {
  $("workspace").dataset.allStops = String(show);
  $("panel-list").textContent = show
    ? tr("Hide full itinerary", "收起完整行程")
    : tr("See full itinerary", "查看完整行程");
  $("panel-list").setAttribute("aria-expanded", String(show));
}
$("panel-list").onclick = () =>
  panelOutline($("workspace").dataset.allStops !== "true");
function resetPaper() {
  $("folio").style.removeProperty("--reader-scroll");
  panelOutline(false);
  opened = false;
  reversed = false;
  station = 0;
  paper.arrive();
}
function chooseCity(city, stopIndex) {
  selectedCity = city;
  current = null;
  if (!$("layer").hidden) closeSheet();
  resetPaper();
  render();
  if (Number.isInteger(stopIndex)) {
    readStation(stopIndex);
    $("reader").scrollIntoView({ block: "center", behavior: "instant" });
    $("reading").querySelector("h2")?.focus({ preventScroll: true });
  }
  void remember("city:" + city.id);
}
function atlas() {
  showSheet(tr("World atlas", "世界图集"), (body) =>
    showIndex(
      body,
      editionFor(routeNow().edition),
      compare,
      compareCity,
      chooseCity,
    ),
  );
  $("layer").querySelector(".sheet").classList.add("wide-sheet");
}
function compare(country) {
  showSheet(phrase(country.name), (body) =>
    countryView(body, country, compareCity, atlas),
  );
  $("layer").querySelector(".sheet").classList.add("wide-sheet");
}
function compareCity(country, city) {
  showSheet(phrase(city.name), (body) =>
    cityView(body, country, city, chooseCity, () => compare(country)),
  );
  $("layer").querySelector(".sheet").classList.add("wide-sheet");
}
async function reloadProgress() {
  const rows = await cove.sql.query("SELECT edition,mark FROM field_marks");
  for (const row of rows) marksFor(row.edition).add(row.mark);
}
async function games(edition, mode) {
  if (!edition) return;
  const opening = dialogSequence;
  try {
    await reloadProgress();
  } catch {
    notice(tr("Could not load field games.", "无法载入沿途游戏。"), true);
    return;
  }
  if (opening !== dialogSequence) return;
  showSheet(tr("Field games", "沿途游戏"), (body) =>
    fieldGames(
      body,
      edition,
      marksFor(edition.id),
      async (mark) => {
        await cove.sql.execute(
          "INSERT OR IGNORE INTO field_marks(edition,mark) VALUES(?,?)",
          [edition.id, mark],
        );
      },
      mode,
    ),
  );
}
$("play").onclick = () => games(editionFor(routeNow().edition));
async function passport() {
  const opening = dialogSequence;
  try {
    await reloadProgress();
    stamps = await cove.sql.query("SELECT city,station FROM stamps");
  } catch {
    notice(tr("Could not open the passport.", "无法打开护照。"), true);
    return;
  }
  if (opening !== dialogSequence) return;
  showSheet(tr("My passport", "我的护照"), (body) =>
    passportView(
      body,
      stamps,
      chooseCity,
      editions.filter((e) => earned(e, marksFor(e.id))),
      (e) => games(e, "post"),
      editions.filter(
        (e) =>
          scenes[e.id] &&
          sceneProgress(scenes[e.id], marksFor(e.id)) ===
            scenes[e.id].rounds.length,
      ),
      (e) => {
        chooseCity(e);
        setOpen(true);
        printStudy.open();
      },
    ),
  );
  $("layer").querySelector(".sheet").classList.add("wide-sheet");
}
$("atlas").onclick = atlas;
$("passport").onclick = passport;
$("flip").onclick = () => {
  reversed = !reversed;
  opened = true;
  paper.fold(true);
  refreshPaper(routeNow());
};
function drawBack(r, city) {
  const map = $("map-back"),
    geometry = trailPoints(city, r.stops);
  map.replaceChildren();
  map.classList.toggle("street-map", geometry.geographic);
  map.style.backgroundImage = geometry.geographic
    ? 'url("' + streetMap(city) + '")'
    : "";
  map.append(
    node(
      "span",
      "back-label",
      geometry.geographic
        ? tr("ROUTE PLATE · N ↑", "路线图版 · 北 ↑")
        : tr("STOP SEQUENCE", "站序示意"),
    ),
  );
  const ns = "http://www.w3.org/2000/svg",
    svg = document.createElementNS(ns, "svg"),
    line = document.createElementNS(ns, "polyline");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  line.setAttribute(
    "points",
    geometry.points.map((p) => p.join(",")).join(" "),
  );
  svg.append(line);
  map.append(svg);
  geometry.points.forEach(([x, y], i) => {
    const pin = btn(String(i + 1), () => readStation(i), "trail-pin");
    pin.style.left = x + "%";
    pin.style.top = y + "%";
    pin.setAttribute("aria-label", r.stops[i].name);
    pin.title = r.stops[i].name;
    map.append(pin);
  });
  map.append(node("small", "back-footer"));
}
$("previous-stop").onclick = (event) => stepStation(-1, event);
$("next-stop").onclick = (event) => stepStation(1, event);
function stepStation(step, event) {
  readStation(station + step);
  if (event.detail === 0) focusStationTab();
}
function focusStationTab() {
  const strip = $("strip");
  const tab = strip.children[station];
  tab.focus({ preventScroll: true });
  const bounds = strip.getBoundingClientRect();
  const target = tab.getBoundingClientRect();
  if (target.left < bounds.left) strip.scrollLeft += target.left - bounds.left;
  else if (target.right > bounds.right)
    strip.scrollLeft += target.right - bounds.right;
}
function stationKeys(event) {
  const key = event.key;
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
  const button = event.target.closest(".station-tab, .trail-pin");
  if (!button) return;
  const pins = button.classList.contains("trail-pin");
  const buttons = event.currentTarget.querySelectorAll(
    pins ? ".trail-pin" : ".station-tab",
  );
  const from = Array.from(buttons).indexOf(button);
  const last = buttons.length - 1;
  let to = key === "Home" ? 0 : last;
  if (key === "ArrowLeft") to = Math.max(0, from - 1);
  if (key === "ArrowRight") to = Math.min(last, from + 1);
  event.preventDefault();
  readStation(to);
  if (pins) buttons[to].focus({ preventScroll: true });
  else focusStationTab();
}
$("strip").addEventListener("keydown", stationKeys);
$("map-back").addEventListener("keydown", stationKeys);
$("fold-toggle").onclick = () => setOpen(!opened);
function setOpen(value) {
  if (!value) {
    reversed = false;
    $("folio").style.removeProperty("--reader-scroll");
  }
  opened = value;
  refreshPaper(routeNow());
  paper.fold(value);
}
function readStation(index, move = false) {
  const r = routeNow();
  if (index < 0 || index >= r.stops.length) return;
  const wasOpen = opened;
  // A shorter field note must leave room for the viewport at its current offset.
  if (wasOpen && !move)
    $("folio").style.setProperty("--reader-scroll", window.scrollY + "px");
  station = index;
  opened = true;
  refreshPaper(r);
  if (wasOpen && !reversed) paper.turn();
  else paper.fold(true);
  if (move)
    $("reader").scrollIntoView({ block: "nearest", behavior: "instant" });
}
function stampIndex(city, stop) {
  return city?.stops.findIndex((s) => s.name.includes(stop.name)) ?? -1;
}
async function stamp(city, idx) {
  if (stampBusy) return;
  stampBusy = true;
  try {
    await cove.sql.execute(
      "INSERT OR IGNORE INTO stamps(city,station) VALUES(?,?)",
      [city.id, idx],
    );
    stamps = await cove.sql.query("SELECT city,station FROM stamps");
    refreshPaper(routeNow());
    $("reading").querySelector(".stamp-seal")?.classList.add("fresh-stamp");
    $("passport").textContent = tr("Passport", "护照") + " · " + stamps.length;
  } catch {
    notice(
      tr("Could not save this stamp. Try again.", "印章保存失败，请重试。"),
      true,
    );
  } finally {
    stampBusy = false;
  }
}
function refreshPaper(r) {
  const edition = editionFor(r.edition);
  station = Math.min(station, Math.max(0, r.stops.length - 1));
  const active = r.stops[station];
  $("fold-toggle").setAttribute("aria-expanded", String(opened));
  $("paper-stage").setAttribute(
    "aria-label",
    tr(
      "Fold-out map. Drag right to unfold, left to fold, or press Enter.",
      "折页地图。向右拖展开，向左拖收起，或按回车。",
    ),
  );
  $("paper-stage").setAttribute("role", "group");
  $("paper-stage").setAttribute("aria-expanded", String(opened));
  $("paper-stage").classList.toggle("is-open", opened);
  $("paper-stage").classList.toggle("reverse", reversed);
  const printed = !current && scenes[edition?.id];
  $("blurb").classList.toggle("show-hint", Boolean(printed && !opened));
  // Both faces share one footprint, including the notes beneath a featured print.
  printStudy.sync(
    printed ? edition : null,
    printed ? marksFor(edition.id) : null,
    Boolean(printed),
  );
  $("scene-glass").inert = !opened || reversed;
  $("scene-desk").inert = !opened || reversed;
  $("map-caption").hidden = !printed;
  $("map-caption").inert = opened && !reversed;
  if (printed) {
    $("map-stop-number").textContent =
      tr("STOP", "站点") + "  /  " + String(station + 1).padStart(2, "0");
    $("map-stop-name").textContent = active?.name ?? "";
  }
  $("map-back").hidden = false;
  $("map-back").inert = !reversed;
  $("map-back").setAttribute("aria-hidden", String(!reversed));
  $("flip").setAttribute("aria-pressed", String(reversed));
  $("turn-print").textContent = tr("↶ View illustration", "↶ 看版画");
  $("turn-map").textContent = tr("↶ Turn over", "↶ 翻到背面");
  $("map-back").querySelector(".back-footer").textContent =
    r.city + "   /   " + (active?.name ?? "");
  for (const [i, pin] of $("map-back").querySelectorAll(".trail-pin").entries())
    pin.setAttribute("aria-pressed", String(i === station));
  const mapNeedsCredit = $("map-back").classList.contains("street-map");
  const printNeedsCredit = Boolean(edition?.points && !edition.illustration);
  $("map-credit").hidden = !mapNeedsCredit && !printNeedsCredit;
  $("map-credit").classList.toggle(
    "uncredited-face",
    !(reversed ? mapNeedsCredit : printNeedsCredit),
  );
  $("drag-key").textContent = opened
    ? tr("← DRAG TO FOLD", "← 向左拖收起")
    : tr("PULL TO UNFOLD →", "向右拖展开 →");
  $("reader").hidden = !opened;
  $("workspace").classList.toggle("reading-stop", opened);
  panelOutline(opened && $("workspace").dataset.allStops === "true");
  paper.focus(opened ? station : -1);
  const reading = $("reading");
  for (const [i, tab] of Array.from($("strip").children).entries())
    tab.setAttribute("aria-pressed", String(i === station));
  $("station-controls").hidden = !active;
  $("field-label").textContent =
    tr("FIELD NOTE", "沿途手记") + "  /  " + String(station + 1).padStart(2, "0");
  $("previous-stop").disabled = station === 0;
  $("next-stop").disabled = station >= r.stops.length - 1;
  reading.replaceChildren();
  if (!opened) return;
  if (!active) {
    reading.append(node("p", "empty", t("尚未安排站点")));
    return;
  }
  const entry = node("div", "entry");
  entry.append(node("h2", null, active.name));
  entry.append(
    node(
      "p",
      "station-note",
      active.note ||
        tr("Add a note to remember this stop.", "为这一站记下自己的观察。"),
    ),
  );
  if (active.rain)
    entry.append(
      node(
        "p",
        "weather-note",
        tr("Rain shelter · ", "雨天备选 · ") + active.rain,
      ),
    );
  const photos = photosForStop(edition, active.name);
  if (photos) {
    entry.querySelector("h2").tabIndex = -1;
    entry
      .querySelector("h2")
      .after(landmarkPostcard(photos, edition, active.name));
  }
  const nav = node("div", "reading-actions");
  const idx = stampIndex(edition, active),
    hasStamp =
      idx >= 0 &&
      stamps.some((s) => s.city === edition.id && s.station === idx);
  if (idx >= 0) {
    const b = btn(
      hasStamp
        ? tr("✓ Stamped", "✓ 已盖章")
        : tr("Stamp this stop", "盖地点章"),
      () => stamp(edition, idx),
      "stamp-button",
    );
    b.disabled = hasStamp;
    nav.append(b);
    if (hasStamp)
      entry.append(
        stampSeal(
          edition,
          stamps.filter((s) => s.city === edition.id).length,
          edition.stops.length,
        ),
      );
  }
  if (current)
    nav.append(btn(tr("Edit stop", "编辑站点"), () => editStop(station)));
  reading.append(entry, nav);
}

const copy = (value) => JSON.parse(JSON.stringify(value));
function notice(message, temporary = false) {
  clearTimeout(flashTimer);
  $("status").textContent = t(message);
  $("status").hidden = !message;
  if (temporary) flashTimer = setTimeout(() => notice(""), 2600);
}
function issue(message) {
  $("sheet-message").textContent = t(message);
  $("sheet-message").hidden = false;
}
function showSheet(title, render) {
  if ($("layer").hidden) modalFrom = document.activeElement;
  dialogSequence++;
  $("layer").querySelector(".sheet").classList.remove("wide-sheet");
  $("sheet-title").textContent = t(title);
  $("sheet-body").replaceChildren();
  $("sheet-message").hidden = true;
  $("layer").hidden = false;
  $("workspace").inert = true;
  $("folio").querySelector(".mast").inert = true;
  render($("sheet-body"));
  $("layer").querySelector(".sheet").scrollTop = 0;
  const first =
    $("sheet-body").querySelector("input") ??
    $("sheet-body").querySelector("button");
  (first ?? $("close")).focus({ preventScroll: true });
}
function closeSheet() {
  if (writing) return;
  dialogSequence++;
  $("layer").hidden = true;
  $("workspace").inert = false;
  $("folio").querySelector(".mast").inert = false;
  (modalFrom?.isConnected ? modalFrom : $("library")).focus({
    preventScroll: true,
  });
}
$("close").onclick = closeSheet;
document.addEventListener("keydown", (event) => {
  if ($("layer").hidden) return;
  if (event.key === "Escape") {
    event.preventDefault();
    closeSheet();
  }
  const grid = document.activeElement?.closest(".city-grid,.compare-routes");
  if (grid) {
    const tiles = Array.from(
      grid.querySelectorAll(
        ":scope > button, :scope > .postcard-edition > .route-choice",
      ),
    );
    const index = tiles.indexOf(document.activeElement);
    const columns =
      getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    const step = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -columns,
      ArrowDown: columns,
    }[event.key];
    if (index >= 0 && step !== undefined) {
      event.preventDefault();
      tiles[Math.max(0, Math.min(tiles.length - 1, index + step))].focus();
      return;
    }
  }
  if (event.key !== "Tab") return;
  const controls = [
    ...$("layer").querySelectorAll(
      "button:not(:disabled),input,select,summary",
    ),
  ];
  if (event.shiftKey && controls[0] === document.activeElement) {
    event.preventDefault();
    controls.at(-1)?.focus();
  }
  if (!event.shiftKey && controls.at(-1) === document.activeElement) {
    event.preventDefault();
    controls[0]?.focus();
  }
});
function field(parent, label, value, opts = {}) {
  const wrap = node("label", "field", t(label)),
    input = node("input");
  input.type = opts.type ?? "text";
  input.value = value;
  if (opts.maxLength) input.maxLength = opts.maxLength;
  if (opts.min !== undefined) input.min = opts.min;
  if (opts.max !== undefined) input.max = opts.max;
  wrap.append(input);
  parent.append(wrap);
  return input;
}
function actions(parent) {
  const el = node("div", "bar");
  parent.append(el);
  return el;
}
async function save(route, record = current) {
  if (writing) return;
  try {
    checked(route);
  } catch (e) {
    issue(e.message);
    return;
  }
  writing = true;
  $("layer").querySelector(".sheet").inert = true;
  try {
    const body = JSON.stringify(route),
      now = Date.now();
    let id = record?.id,
      rev = (record?.rev ?? 0) + 1;
    if (record) {
      const result = await cove.sql.execute(
        "UPDATE walks SET title=?, body=?, rev=rev+1, changed=? WHERE id=? AND rev=?",
        [route.title, body, now, id, record.rev],
      );
      if (result.changes !== 1)
        throw Error(
          "另一视图已更新此手册。请保留要复制的编辑，关闭后从「我的手册」重新打开。",
        );
    } else {
      const result = await cove.sql.execute(
        "INSERT INTO walks(title,body,rev,changed) VALUES(?,?,1,?)",
        [route.title, body, now],
      );
      id = result.lastInsertId;
    }
    current = { id, rev, route };
    await remember("walk:" + id);
    writing = false;
    closeSheet();
    render();
    notice("已保存到这本手册", true);
  } catch (e) {
    issue(e.message ?? "保存失败。请保留编辑并检查应用设置。");
  } finally {
    writing = false;
    $("layer").querySelector(".sheet").inert = false;
  }
}
function editTrip(fresh = false, seed = null) {
  const route =
    seed ??
    (fresh
      ? { title: "", city: "", start: "13:00", stops: [] }
      : copy(current.route));
  showSheet(fresh ? "新建步行手册" : "编辑手册", (body) => {
    const title = field(body, "手册名称", route.title, { maxLength: 36 }),
      city = field(body, "城市或街区", route.city, { maxLength: 24 }),
      start = field(body, "出发时间", route.start, { type: "time" });
    actions(body).append(
      btn(
        fresh ? "创建手册" : "保存更改",
        () =>
          save(
            {
              ...route,
              title: title.value.trim(),
              city: city.value.trim(),
              edition:
                city.value.trim() === route.city ? route.edition : undefined,
              start: start.value,
            },
            fresh ? null : current,
          ),
        "primary",
      ),
    );
  });
}
function saveOrder(original, from, destination, back) {
  if (destination !== null) {
    try {
      checked(original);
    } catch (error) {
      issue(error.message);
      return;
    }
  }
  const change = changeStopOrder(original, from, destination);
  if (!change.missing.length) return save(change.route);
  showSheet(tr("Walking time for new legs", "补充新路段的步行时间"), (body) => {
    body.append(
      node(
        "p",
        "compare-intro",
        tr(
          "These stops are now next to each other. How many minutes will you allow between them?",
          "这几段路是第一次相连。你想为每段步行预留几分钟？",
        ),
      ),
    );
    const fields = change.missing.map((i) =>
      field(
        body,
        change.route.stops[i - 1].name +
          " → " +
          change.route.stops[i].name +
          tr(" (min)", "（分钟）"),
        "",
        { type: "number", min: 0, max: 180 },
      ),
    );
    actions(body).append(
      btn(tr("Back", "返回"), back),
      btn(
        tr("Save itinerary", "保存行程"),
        () => {
          for (const [n, input] of fields.entries()) {
            const value = input.valueAsNumber;
            if (!Number.isInteger(value) || value < 0 || value > 180) {
              issue(
                tr(
                  "Enter 0–180 whole minutes for each new leg.",
                  "请为每段新路填写 0 至 180 的整数分钟。",
                ),
              );
              input.focus();
              return;
            }
            change.route.stops[change.missing[n]].walk = value;
          }
          return save(change.route);
        },
        "primary",
      ),
    );
  });
}

function editStop(index, draft = null, recognized = "") {
  const route = copy(current.route),
    exists = index < route.stops.length;
  const stop = draft ?? (exists ? route.stops[index] : emptyStop());
  showSheet(exists ? "编辑站点" : "添加一站", (body) => {
    if (recognized) {
      const details = node("details"),
        text = node("pre", null, recognized);
      details.append(node("summary", null, t("查看识别原文")), text);
      body.append(details);
    }
    const name = field(body, "站点名称", stop.name, { maxLength: 36 });
    const pair = node("div", "pair");
    body.append(pair);
    const stay = field(pair, "停留（分钟）", stop.stay, {
      type: "number",
      min: 1,
      max: 240,
    });
    const walk = field(pair, "从上一站步行（分钟）", index ? stop.walk : 0, {
      type: "number",
      min: 0,
      max: 180,
    });
    walk.disabled = index === 0;
    const at = field(body, "固定预约（选填）", stop.at, { type: "time" });
    const note = field(body, "沿途笔记（选填）", stop.note, { maxLength: 100 });
    const rain = field(body, "雨天改去哪里（选填）", stop.rain, {
      maxLength: 70,
    });
    function values() {
      return {
        ...stop,
        name: name.value.trim(),
        stay: stay.valueAsNumber,
        walk: index ? walk.valueAsNumber : 0,
        at: at.value,
        note: note.value.trim(),
        rain: rain.value.trim(),
      };
    }
    const row = actions(body);
    row.append(
      btn(
        "保存站点",
        () => {
          const next = copy(route);
          next.stops[index] = values();
          return save(next);
        },
        "primary",
      ),
    );
    if (exists) {
      if (stop.rain)
        row.append(
          btn("换用雨天备选", () => {
            if (at.value) {
              issue(
                tr(
                  "Clear the booked time before swapping venues.",
                  "更换地点前，请先清除原地点的预约时间。",
                ),
              );
              return;
            }
            if (rain.value.trim().length > 36) {
              issue("备选名称超过 36 字，请缩短后切换。");
              return;
            }
            const next = copy(route),
              entry = values();
            next.stops[index] = {
              ...entry,
              name: entry.rain,
              rain: entry.name,
            };
            return save(next);
          }),
        );
      function move(delta) {
        const next = copy(route);
        next.stops[index] = values();
        return saveOrder(next, index, index + delta, () =>
          editStop(index, next.stops[index]),
        );
      }
      if (index > 0) row.append(btn("上移", () => move(-1)));
      if (index + 1 < route.stops.length)
        row.append(btn("下移", () => move(1)));
      row.append(
        btn(
          "移除",
          () => {
            const edited = values();
            showSheet("移除这一站？", (b) => {
              b.append(node("p", null, stop.name));
              const r = actions(b);
              r.append(
                btn("保留站点", () => editStop(index, edited)),
                btn(
                  "确认移除",
                  () => {
                    return saveOrder(route, index, null, () =>
                      editStop(index, edited),
                    );
                  },
                  "danger",
                ),
              );
            });
          },
          "danger",
        ),
      );
    }
  });
}
let recognizing = false;
async function importTicket() {
  if (recognizing || !current || current.route.stops.length >= limit) return;
  const source = current;
  recognizing = true;
  $("ocr").disabled = true;
  notice("正在等候预约识别…");
  try {
    const result = await cove.images.extractText();
    notice("");
    if (current !== source) return;
    if (result?.text) {
      const fields = ticketDraft(result.text);
      editStop(
        current.route.stops.length,
        { ...emptyStop(), ...fields },
        result.text,
      );
    } else if (result)
      notice("没有读到文字。可以改用清晰截图，或点「添加一站」手动填写。");
  } catch {
    notice(
      "预约识别未完成。请检查应用权限和本机 OCR 模型，或点「添加一站」手动填写。",
    );
  } finally {
    recognizing = false;
    render();
  }
}
function openStation(index) {
  if (current) editStop(index);
  else readStation(index, true);
}
function render() {
  $("workspace").hidden = false;
  const r = routeNow(),
    rows = schedule(r),
    edition = editionFor(r.edition);
  $("atlas").textContent = tr("World atlas", "世界图集");
  $("passport").textContent =
    tr("Passport", "护照") + (stamps.length ? " · " + stamps.length : "");
  $("collection").textContent = tr(
    "FOLDWALK   /   CITY EDITIONS",
    "折页漫游   /   城市图集",
  );
  const number = edition
    ? String(editions.indexOf(edition) + 1).padStart(2, "0")
    : "—";
  $("edition-code").textContent = edition
    ? tr("PLATE ", "图版 ") + number + "  /  " + editions.length
    : tr("PERSONAL EDITION", "个人手册");
  $("city").textContent = r.city;
  $("title").textContent = r.title;
  $("country").textContent = edition
    ? phrase(edition.country)
    : tr("Personal collection", "我的收藏");
  const printed = !current && scenes[edition?.id];
  $("cover-hint").textContent = printed ? phrase(printed.hint) : "";
  $("unfold-label").textContent = printed
    ? tr("Pull open the print →", "拉开这张版画 →")
    : tr("Unfold the map  →", "展开折页  →");
  $("refold-label").textContent = tr("Fold it back  ↤", "收起折页  ↤");
  $("route-blurb").textContent = edition
    ? edition.blurb
      ? phrase(edition.blurb)
      : tr(
          "From " +
            edition.stops[0].name[0] +
            " to " +
            edition.stops.at(-1).name[0] +
            ".",
          "从" +
            edition.stops[0].name[1] +
            "走到" +
            edition.stops.at(-1).name[1] +
            "。",
        )
    : r.stops
        .slice(0, 3)
        .map((s) => s.name)
        .join("  ·  ");
  $("coordinates").textContent = edition
    ? edition.coord
        .slice()
        .reverse()
        .map(
          (n, i) =>
            Math.abs(n).toFixed(2) +
            "°" +
            (i ? (n < 0 ? "W" : "E") : n < 0 ? "S" : "N"),
        )
        .join("  /  ")
    : tr("WALKING FOLIO", "步行折页");
  $("cover-action").textContent = t(
    current ? "编辑手册 ↗" : "用这条路线改一版 ↗",
  );
  $("workspace").dataset.feature =
    !current && scenes[edition?.id] ? edition.id : "";
  paper.print(
    artwork(edition),
    edition?.code ?? "FW",
    r.stops.slice(0, 4).map((s) => s.name),
    !current && scenes[edition?.id]?.trail,
    tr("PULL", "拉开"),
  );
  $("play").hidden = !edition || Boolean(current);
  $("play-title").textContent =
    !current && scenes[edition?.id]
      ? tr("More field games", "其他沿途游戏")
      : tr("Play this walk", "玩这条路线");
  $("play-sub").textContent = tr(
    "Map hunt · Route shuffle · Postcard",
    "地图寻踪 · 路线重排 · 明信片",
  );
  shelf($("shelf"), edition, chooseCity, atlas, compareCity);
  drawBack(r, edition);
  $("strip").replaceChildren(
    ...r.stops.map((stop, i) => {
      const tab = btn("", () => readStation(i), "station-tab");
      tab.append(
        node("i", null, String(i + 1).padStart(2, "0")),
        node("span", null, stop.name),
      );
      return tab;
    }),
  );
  $("previous-stop").setAttribute("aria-label", tr("Previous stop", "上一站"));
  $("next-stop").setAttribute("aria-label", tr("Next stop", "下一站"));
  refreshPaper(r);
  $("start").textContent = r.start;
  $("finish").textContent = rows.length ? clock(rows.at(-1).end) : "—";
  $("walking").replaceChildren(
    String(rows.reduce((sum, s, i) => sum + (i ? s.walk : 0), 0)),
    node("em", null, tr("min", "分钟")),
  );
  $("count").textContent = rows.length + tr(" stops", " 站");

  $("stops").replaceChildren();
  rows.forEach((s, i) => {
    const li = node("li"),
      button = btn("", () => openStation(i), "stop");
    const info = node("span"),
      title = node("span", "stop-name", s.name);
    if (s.at)
      title.append(node("span", "reservation", tr("Booked ", "预约 ") + s.at));
    const meta =
      (i ? tr(s.walk + " min walk · ", "步行 " + s.walk + " 分 · ") : "") +
      tr(s.stay + " min here", "停留 " + s.stay + " 分") +
      (s.wait
        ? tr(" · " + s.wait + " min early", " · 提前 " + s.wait + " 分抵达")
        : "");
    info.append(title, node("span", "meta", meta));
    if (s.late)
      info.append(
        node(
          "span",
          "conflict",
          tr(s.late + " min late for booking", "比预约晚 " + s.late + " 分钟"),
        ),
      );
    if (s.note) info.append(node("span", "note", s.note));
    button.append(
      node("span", "hour", clock(s.begin)),
      info,
      node("span", "chev", "›"),
    );
    li.append(button);
    $("stops").append(li);
  });
  if (!rows.length)
    $("stops").append(
      node("li", "empty", t("尚未安排站点。添加想去的第一站，或从预约开始。")),
    );
  const booked = rows.filter((s) => s.at);
  $("reservation-note").replaceChildren();
  for (const s of booked) {
    const ticket = node("div", "booking");
    ticket.append(
      node("span", "booking-label", t("固定预约")),
      node("strong", null, s.at),
      node("b", null, s.name),
      node(
        "small",
        null,
        s.late
          ? tr(s.late + " min late", "预计晚到 " + s.late + " 分钟")
          : s.wait
            ? tr(s.wait + " min to spare", "提前 " + s.wait + " 分钟抵达")
            : tr("On time", "准时抵达"),
      ),
    );
    $("reservation-note").append(ticket);
  }
  if (!booked.length)
    $("reservation-note").append(
      node("p", "empty", t("在站点中填写预约时间，即可查看抵达余量。")),
    );
  $("add").hidden = !current;
  $("add").disabled = rows.length >= limit;
  $("ocr").disabled = recognizing || rows.length >= limit;
  $("ocr").hidden = !current || !cove.supports("images.extractText");
}
function unpack(row) {
  return { id: row.id, rev: row.rev, route: JSON.parse(row.body) };
}
async function library(offset = 0) {
  showSheet("我的手册", (body) =>
    body.append(node("p", null, t("正在翻找手册…"))),
  );
  const seq = dialogSequence;
  try {
    const rows = await cove.sql.query(
      "SELECT id,title,changed FROM walks ORDER BY changed DESC,id DESC LIMIT 11 OFFSET ?",
      [offset],
    );
    if (seq !== dialogSequence) return;
    const body = $("sheet-body");
    body.replaceChildren();
    if (!rows.length)
      body.append(
        node(
          "p",
          null,
          tr(
            "Your shelf is empty. Keep a walk from the atlas or create your own.",
            "手册架还是空的。从图集收藏一条路线，或新建自己的路线。",
          ),
        ),
      );
    for (const row of rows.slice(0, 10)) {
      body.append(
        btn(
          row.title,
          async () => {
            try {
              const [item] = await cove.sql.query(
                "SELECT id,rev,body FROM walks WHERE id=?",
                [row.id],
              );
              if (seq !== dialogSequence) return;
              current = unpack(item);
              resetPaper();
              void remember("walk:" + current.id);
              closeSheet();
              render();
            } catch {
              issue("未能打开手册，请重试。");
            }
          },
          "library-row",
        ),
      );
    }
    const bar = actions(body);
    if (offset) bar.append(btn("上一页", () => library(offset - 10)));
    if (rows.length > 10) bar.append(btn("下一页", () => library(offset + 10)));
    bar.append(btn("新建手册", () => editTrip(true)));
  } catch {
    if (seq === dialogSequence) issue("未能读取手册，请重新打开。");
  }
}
$("new").onclick = () => editTrip(true);
$("cover-action").onclick = () =>
  current ? editTrip() : editTrip(true, example());
$("library").onclick = () => library();
$("add").onclick = () => editStop(current.route.stops.length);
$("ocr").onclick = importTicket;
$("language").onclick = async () => {
  const button = $("language");
  button.disabled = true;
  try {
    const value = locale() === "en" ? "zh" : "en";
    await cove.sql.execute(
      "INSERT OR REPLACE INTO preferences(key,value) VALUES(?,?)",
      ["language", value],
    );
    useLanguage(value);
    localize();
    languageLabel(button);
    render();
  } catch {
    notice(
      tr(
        "Language setting could not be saved. Try again.",
        "未能保存语言设置，请重试。",
      ),
    );
  } finally {
    button.disabled = false;
  }
};
useLanguage("en");
localize();
languageLabel($("language"));
$("folio").querySelector(".mast").inert = true;
async function boot() {
  await cove.ready;
  await cove.sql.migrate([
    [
      {
        sql: "CREATE TABLE walks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, rev INTEGER NOT NULL, changed INTEGER NOT NULL)",
      },
      {
        sql: "CREATE TABLE preferences (key TEXT PRIMARY KEY, value TEXT NOT NULL)",
      },
    ],
    [
      {
        sql: "CREATE TABLE stamps (city TEXT NOT NULL, station INTEGER NOT NULL, PRIMARY KEY(city,station))",
      },
    ],
    [
      {
        sql: "CREATE TABLE field_marks (edition TEXT NOT NULL, mark TEXT NOT NULL, PRIMARY KEY(edition,mark))",
      },
    ],
  ]);
  await reloadProgress();
  const [pref] = await cove.sql.query(
    "SELECT value FROM preferences WHERE key='language'",
  );
  $("folio").querySelector(".mast").inert = false;
  useLanguage(pref?.value);
  localize();
  languageLabel($("language"));
  stamps = await cove.sql.query("SELECT city,station FROM stamps");
  const [last] = await cove.sql.query(
    "SELECT value FROM preferences WHERE key='last'",
  );
  if (last?.value?.startsWith("city:"))
    selectedCity = editionFor(last.value.slice(5)) ?? editions[0];
  else {
    const savedId = last?.value?.startsWith("walk:")
      ? Number(last.value.slice(5))
      : null;
    const [first] = savedId
      ? await cove.sql.query("SELECT id,rev,body FROM walks WHERE id=?", [
          savedId,
        ])
      : await cove.sql.query(
          "SELECT id,rev,body FROM walks ORDER BY changed DESC,id DESC LIMIT 1",
        );
    if (first) current = unpack(first);
  }
  cove.actions.register("walks.list", async () => {
    if (!current) return { items: stopItems(example()) };
    const [saved] = await cove.sql.query("SELECT body FROM walks WHERE id=?", [
      current.id,
    ]);
    if (!saved) return { items: [] };
    const route = JSON.parse(saved.body);
    const source = editionFor(route.edition);
    return { items: stopItems(route, source && phrase(source.title)) };
  });
  const surface = (ctx) => {
    document.documentElement.dataset.coveSurface = ctx.surface;
  };
  surface(cove.ui.getContext());
  cove.ui.onContextChange(surface);
  render();
  paper.arrive();
}
boot().catch(() => notice("无法打开手册。请关闭并重新打开应用。"));
