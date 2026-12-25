"use strict";
const {
  keys,
  labels,
  unit,
  num,
  fmt,
  date,
  shift,
  days,
  validDay,
  totals,
  scale,
  nutrition,
  estimate,
} = M;
const $ = (id) => document.getElementById(id),
  val = (id) => $(id).value.trim();
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const sql = (sql, params = []) => ({ sql, params });
const id = () => crypto.randomUUID();
const migrations = [
  [
    sql(
      "CREATE TABLE journal(id TEXT PRIMARY KEY, kind TEXT NOT NULL, day TEXT NOT NULL, rev INTEGER NOT NULL, body TEXT NOT NULL)",
    ),
    sql("CREATE INDEX journal_kind_day ON journal(kind,day)"),
    sql("CREATE TABLE pictures(id TEXT PRIMARY KEY, data TEXT NOT NULL)"),
  ],
];
let rows = [],
  day = date(),
  tab = "Today",
  busy = false,
  noticeTimer;
const types = (kind) => rows.filter((x) => x.kind === kind);
const get = (key) => rows.find((x) => x.id === key);
const prefs = () => get("profile") ?? {};
const goals = (d = day) => types("goal").find((x) => x.day <= d) ?? {};
const meals = (d = day) =>
  types("meal")
    .filter((x) => x.day === d)
    .sort((a, b) => b.time.localeCompare(a.time));
const daily = (d = day) => totals(meals(d).map(nutrition));
function note(s, meal = null, image = null) {
  clearTimeout(noticeTimer);
  $("status").textContent = s;
  if (meal) {
    const message = document.createElement("strong");
    const energy = nutrition(meal).k;
    message.textContent = meal.name + (energy == null ? "" : " · " + fmt(energy) + " kcal");
    $("status").prepend(message);
    if (image) $("status").insertAdjacentHTML("afterbegin", imageTag(image));
  }
  $("status").hidden = false;
  noticeTimer = setTimeout(() => {
    $("status").hidden = true;
    $("status").replaceChildren();
  }, meal ? 3400 : phone() ? 2400 : 4500);
}
function fail(e) {
  const area = $("issue");
  if ($("sheet").open && area) {
    area.textContent = e.message;
    area.scrollIntoView({ block: "nearest" });
  } else note(e.message);
}
let loadedVersion;
async function diaryVersion() {
  if (supports("sql.dataVersion") && cove.sql.dataVersion)
    return cove.sql.dataVersion();
  // Older preview hosts have no change token. Compare identities as well
  // as revisions so a reused rowid never hides a replacement.
  const versions = [];
  let cursor = 0;
  for (;;) {
    const page = await cove.sql.query(
      "SELECT rowid AS position,id,rev FROM journal WHERE rowid>? ORDER BY rowid LIMIT 200",
      [cursor],
    );
    versions.push(...page.map((r) => [r.id, r.rev]));
    if (page.length < 200) return JSON.stringify(versions);
    cursor = page.at(-1).position;
  }
}
async function load(current = () => true, version = null, retries = 2) {
  const before = version ?? await diaryVersion();
  if (!current()) return;
  let batches = 0;
  const next = [];
  let cursor = 0;
  while (true) {
    if (++batches % 35 === 0)
      await new Promise((resolve) => setTimeout(resolve, 1050));
    const batch = await cove.sql.query(
      phone() ? "SELECT rowid AS position,body FROM journal WHERE rowid>? ORDER BY rowid LIMIT 10" :
      "SELECT position,body FROM (SELECT rowid AS position,body,sum(length(CAST(body AS BLOB))+80) OVER (ORDER BY rowid) AS bytes FROM (SELECT rowid,body FROM journal WHERE rowid>? ORDER BY rowid LIMIT 150)) WHERE bytes<118000 ORDER BY position",
      [cursor],
    );
    if (!current()) return;
    if (!batch.length) break;
    for (const row of batch) {
      next.push(JSON.parse(row.body));
      cursor = row.position;
    }
  }
  const after = await diaryVersion();
  if (!current()) return;
  if (before !== after) {
    if (retries) return load(current, after, retries - 1);
    throw Error("The diary is changing on another device. Refresh it in a moment.");
  }
  loadedVersion = after;
  rows = next.sort((a, b) => b.day.localeCompare(a.day));
}
function change(record) {
  const original = get(record.id);
  const next = { ...record, rev: (record.rev ?? original?.rev ?? 0) + 1 };
  const raw = JSON.stringify(next);
  if (new TextEncoder().encode(raw).length > 18000)
    throw Error("Entry too large. Reduce its length or ingredient count.");
  if (original)
    return sql(
      "INSERT INTO journal(id,kind,day,body,rev) VALUES(?,?,?,?,(SELECT rev+1 FROM journal WHERE id=? AND rev=?)) ON CONFLICT(id) DO UPDATE SET kind=excluded.kind,day=excluded.day,body=excluded.body,rev=excluded.rev",
      [next.id, next.kind, next.day, raw, next.id, next.rev - 1],
    );
  return sql("INSERT INTO journal(id,kind,day,rev,body) VALUES(?,?,?,?,?)", [
    next.id,
    next.kind,
    next.day,
    next.rev,
    raw,
  ]);
}
async function commit(records = [], more = []) {
  edits++;
  if (!connected()) throw Error("Wi-Fi interrupted. Keep this draft open and wait for your Mac.");
  try {
    await cove.sql.transaction([...records.map(change), ...more]);
  } catch (e) {
    if (/constraint|unique/i.test(e.message))
      throw Error(
        "The diary changed in another window. Reload before editing again.",
      );
    if (/full|size limit/i.test(e.message))
      throw Error(
        "Diary storage is full. Back up your data in Cove and remove older photos.",
      );
    throw e;
  }
  try {
    await load();
  } catch {
    $("sheet").close();
    throw Error("Saved on Mac. Reopen the diary to refresh it. Do not submit again.");
  }
}
const btn = (a, t, cl = "", v = "") =>
  '<button type="button" data-a="' +
  a +
  '" data-v="' +
  esc(v) +
  '" class="' +
  cl +
  '">' +
  t +
  "</button>";
const input = (k, l, x = "", type = "text", attrs = "") =>
  "<label>" +
  l +
  '<input id="' +
  k +
  '" type="' +
  type +
  '" value="' +
  esc(x) +
  '" ' +
  attrs +
  "></label>";
const number = (k, l, x = "", min = 0, max = 50000) =>
  input(k, l, x, "number", 'step="any" min="' + min + '" max="' + max + '"');
const select = (k, l, opts, x) =>
  "<label>" +
  l +
  '<select id="' +
  k +
  '">' +
  opts
    .map((o) => {
      const [v, t] = Array.isArray(o) ? o : [o, o];
      return (
        '<option value="' +
        esc(v) +
        '" ' +
        (String(v) === String(x) ? "selected" : "") +
        ">" +
        esc(t) +
        "</option>"
      );
    })
    .join("") +
  "</select></label>";
function modal(title, body, actions = "") {
  const sheet = $("sheet");
  sheet.innerHTML =
    '<div class="row"><h2 id="title">' +
    title +
    "</h2>" +
    btn("close", "×", "close").replace("<button ",'<button aria-label="Close" ') +
    "</div>" +
    (phone() ? '<p role="status" id="connectionNotice"' + (connected() ? " hidden" : "") +
      '>Reconnecting to Mac. Keep this draft open.</p>' : "") +
    body +
    '<p id="issue" role="alert"></p><div class="actions">' +
    actions +
    "</div>";
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}
const nav = ["Today", "Diary", "Library", "Progress", "Insights"];
const pretty = (d) =>
  new Date(d + "T12:00:00").toLocaleDateString(chinese()?"zh-CN":"en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const tabPaths = {
  More: "M4 6h16M4 12h16M4 18h16",
  Today: "M3 10l9-7 9 7v10H3z M9 20v-7h6v7",
  Diary: "M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14",
  Library: "M4 4v16 M8 4v16 M12 6v14 M16 4l4 16",
  Progress: "M4 19v-6 M12 19V5 M20 19V9",
  Insights: "M4 18l6-7 4 3 6-9 M15 5h5v5",
};
function render() {
  document.documentElement.dataset.palette=get("palette")?.value || "garden";
  document.documentElement.lang = chinese() ? "zh-CN" : "en";
  const mobile = phone();
  const panel = cove.ui.getContext().surface==="panel";
  document.body.classList.toggle("panel",panel);
  document.body.classList.toggle("hasMeals",!!meals().length);
  document.body.classList.toggle("phone", mobile);
  $("bar").innerHTML =
    '<div class="inner">' +
    (mobile ? '<h1 class="logo">' + (tab === "Today" && day !== date() ? pretty(day) : tab) + '</h1>' :
      '<strong class="logo"><img alt="" src="icon.png">Morsel</strong>') +
    '<nav aria-label="Main">' +
    (mobile ? ["Today","Diary","More"] : nav).map((t) => btn("tab", (mobile ? '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
      tabPaths[t] + '"/></svg>' : "") + t, tab === t || (t === "More" && !["Today","Diary"].includes(tab)) ? "active" : "", t)).join("") +
    '</nav><div class="actions">' +
    btn("language",chinese()?"EN":"简中","switchLang") +
    (mobile ? btn("phoneHealth", "Apple Health", "soft") :
      btn("settings", "Settings") + btn("log", "＋ Log", "primary")) +
    "</div></div>";
  $("bar").querySelector("nav .active")?.setAttribute("aria-current", "page");
  const text = $("quickName")?.value ?? entryText;
  $("main").innerHTML = views[tab]();
  if ($("quickName") && text) $("quickName").value = text;
  watchThumbnails();
}
// Only keep unsent input inside this live frame. Never use browser storage.
let entryText = "";
document.addEventListener("input",e=>{
  if (e.target.id==="quickName") entryText=e.target.value;
});
const views = { Today: () => "<h1>Today</h1>" };
const act = {
  tab: (v) => {
    if (phone() && v === "Today") day = date();
    tab = v;
    render();
    if (phone()) window.scrollTo(0, 0);
  },
  close: () => $("sheet").close(),
};
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-a]");
  if (!b) return;
  if (busy) {
    if (b.dataset.a === "close" && $("photoCapture")?.hasAttribute("aria-busy")) {
      $("sheet").close();
      return;
    }
    // Only defer navigation. Never replay a write after a slow response.
    if (pendingStar && b.dataset.a === "portion") pendingStar.open = b;
    return;
  }
  const fn = act[b.dataset.a];
  const focused = b===document.activeElement;
  if (!fn) return;
  edits++;
  busy = true;
  try {
    await fn(b.dataset.v, b);
    if (focused && !b.isConnected && !$("sheet").open) {
      const next = Array.from(document.querySelectorAll("button[data-a]")).find(x=>
        x.dataset.a===b.dataset.a && x.dataset.v===b.dataset.v && x.offsetWidth);
      next?.focus({preventScroll:true});
    }
  } catch (err) {
    fail(err);
  } finally {
    busy = false;
  }
});
async function start() {
  await cove.ready;
  await cove.sql.migrate(migrations);
  await load();
  watchLanguage();
  render();
  watchDiary();
  watchSelection();

}
window.addEventListener("DOMContentLoaded", () =>
  start().catch((e) => {
    $("main").textContent = "Unable to load your diary. " + e.message;
  }),
);

$("sheet").addEventListener("close", () => {
  if ($("sheet").open) return;
  resetPhoto();
  $("sheet").replaceChildren();
  if (!$("main").children.length) render();

});
