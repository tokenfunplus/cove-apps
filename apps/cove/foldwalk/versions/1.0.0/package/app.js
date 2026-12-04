import { t, tr, locale, useLanguage, localize, languageLabel } from "./i18n.js";
import {
  schedule,
  checked,
  limit,
  clock,
  localExample as example,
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
let flashTimer;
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
  $("sheet-title").textContent = t(title);
  $("sheet-body").replaceChildren();
  $("sheet-message").hidden = true;
  $("layer").hidden = false;
  $("workspace").inert = true;
  $("folio").querySelector(".mast").inert = true;
  render($("sheet-body"));
  $("layer").querySelector(".sheet").scrollTop = 0;
  const first = $("sheet-body").querySelector("input,button");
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
  if (event.key !== "Tab") return;
  const controls = [
    ...$("layer").querySelectorAll("button:not(:disabled),input,summary"),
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
        [next.stops[index], next.stops[index + delta]] = [
          next.stops[index + delta],
          next.stops[index],
        ];
        return save(next);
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
                    route.stops.splice(index, 1);
                    return save(route);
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
  if (current) {
    editStop(index);
    return;
  }
  const r = example(),
    s = r.stops[index];
  showSheet(s.name, (body) => {
    body.append(node("p", "station-note", s.note));
    if (s.rain)
      body.append(node("p", "rain-line", t("雨天备选") + " · " + s.rain));
    actions(body).append(
      btn("用这条路线改一版", () => editTrip(true, r), "primary"),
    );
  });
}
function drawRoute(route) {
  const strip = $("strip"),
    markers = $("markers");
  strip.replaceChildren();
  markers.replaceChildren();
  const ns = "http://www.w3.org/2000/svg";
  const pins = route.stops.map((s, i) => {
    const landmarks = {
      上海邮政博物馆: [15, 86],
      "Shanghai Postal Museum": [15, 86],
      乍浦路桥: [45, 78],
      "Zhapu Road Bridge": [45, 78],
      外白渡桥: [84, 53],
      "Garden Bridge": [84, 53],
      外滩建筑展: [94, 71],
      "Bund Architecture Exhibit": [94, 71],
    };
    return (
      (route.edition === "suzhou" &&
        Object.hasOwn(landmarks, s.name) &&
        landmarks[s.name]) || [
        14 + (76 * i) / Math.max(1, route.stops.length - 1),
        75 - Math.sin(i * 0.78) * 17 - (i % 2) * 4,
      ]
    );
  });
  const line = document.createElementNS(ns, "svg");
  line.setAttribute("viewBox", "0 0 100 100");
  line.setAttribute("preserveAspectRatio", "none");
  line.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "polyline");
  path.setAttribute("points", pins.map((p) => p.join(",")).join(" "));
  line.append(path);
  markers.append(line);
  route.stops.forEach((stop, i) => {
    const marker = btn(String(i + 1), () => openStation(i), "pin");
    marker.setAttribute(
      "aria-label",
      tr("Stop " + (i + 1) + ": ", "第 " + (i + 1) + " 站：") + stop.name,
    );
    // Percent coordinates stay on the illustration as the fold-out resizes.
    marker.style.left = pins[i][0] + "%";
    marker.style.top = pins[i][1] + "%";
    markers.append(marker);
    const tab = btn("", () => openStation(i), "index-stop");
    tab.append(
      node("i", null, String(i + 1).padStart(2, "0")),
      node("span", null, stop.name),
    );
    strip.append(tab);
  });
}
function render() {
  $("workspace").hidden = false;
  const r = current?.route ?? example(),
    rows = schedule(r);
  $("cover").classList.toggle("suzhou", r.edition === "suzhou");
  $("cover").classList.toggle("custom", r.edition !== "suzhou");
  $("cover-action").textContent = t(
    current ? "编辑手册 ↗" : "用这条路线改一版 ↗",
  );
  $("caption").textContent =
    r.edition === "suzhou"
      ? tr("Illustrated route · Suzhou Creek", "上海 · 苏州河沿岸  /  示意插画")
      : tr("Schematic · stop order", "自制路线  /  站点顺序示意");
  $("city").textContent = r.city;
  $("title").textContent = r.title;
  $("start").textContent = r.start;
  $("finish").textContent = rows.length ? clock(rows.at(-1).end) : "—";
  $("walking").replaceChildren(
    String(rows.reduce((sum, s, i) => sum + (i ? s.walk : 0), 0)),
    node("em", null, tr("min", "分钟")),
  );
  $("count").textContent = rows.length + tr(" stops", " 站");
  drawRoute(r);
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
        node("p", null, t("还没有手册。新建一本，或从上海示例开始。")),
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
  ]);
  const [pref] = await cove.sql.query(
    "SELECT value FROM preferences WHERE key='language'",
  );
  $("folio").querySelector(".mast").inert = false;
  useLanguage(pref?.value);
  localize();
  languageLabel($("language"));
  const [first] = await cove.sql.query(
    "SELECT id,rev,body FROM walks ORDER BY changed DESC,id DESC LIMIT 1",
  );
  if (first) current = unpack(first);
  cove.actions.register("walks.list", async () => {
    if (!current) return { items: [] };
    const [saved] = await cove.sql.query("SELECT body FROM walks WHERE id=?", [
      current.id,
    ]);
    return { items: saved ? stopItems(JSON.parse(saved.body)) : [] };
  });
  const surface = (ctx) => {
    document.documentElement.dataset.coveSurface = ctx.surface;
  };
  surface(cove.ui.getContext());
  cove.ui.onContextChange(surface);
  render();
}
boot().catch(() => notice("无法打开手册。请关闭并重新打开应用。"));
