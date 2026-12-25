"use strict";
const byteCount = (text) => new TextEncoder().encode(text).length;
const backupFormat = "morsel/1";
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
function cleanRecord(raw) {
  const { id, kind, day } = raw;
  asDay(day);
  const uid = /^[a-f0-9-]{36}$/;
  function reject() {
    throw Error("Invalid " + kind + " record in backup.");
  }
  if (
    typeof id !== "string" ||
    typeof day !== "string" ||
    typeof kind !== "string"
  )
    reject();
  const x = { id, kind, day, rev: 1 };
  const named = (v) => (typeof v === "string" ? textValue(v) : reject());
  switch (kind) {
    case "palette":
      if (id!=="palette" || !palettes.some(([v])=>v===raw.value)) reject();
      x.value=raw.value;
      break;
    case "language":
      if (id!=="language" || !["en","zh-CN"].includes(raw.value)) reject();
      x.value=raw.value;
      break;
    case "profile":
      if (id !== "profile" || !["metric", "us"].includes(raw.system)) reject();
      x.system = raw.system;
      x.diet = raw.diet ? named(raw.diet) : "";
      x.aim = named(raw.aim);
      x.sex = raw.sex === "m" ? "m" : raw.sex === "f" ? "f" : "";
      for (const k of ["age", "kg", "cm", "target", "pal"])
        if (raw[k] != null) x[k] = num(raw[k], 0.01, 2000);
      break;
    case "reminder":
      if (id !== "reminder" || !timePattern.test(raw.time)) reject();
      x.time = String(raw.time);
      x.enabled = raw.enabled === true;
      x.onlyMissing = raw.onlyMissing === true;
      break;
    case "goal":
      if (id !== "goal-" + day) reject();
      for (const k of ["steps", "water", "k", "p", "c", "f"])
        if (raw[k] != null) x[k] = num(raw[k], 1, 250000);
      break;
    case "daily":
      if (id !== "day-" + day) reject();
      Object.assign(x, validatedValues(raw));
      if (raw.received) x.received = new Date(raw.received).toISOString();
      x.photo = !!raw.photo;
      break;
    case "star":
      if (
        typeof raw.ref !== "string" ||
        id !== "star-" + raw.ref ||
        (!uid.test(raw.ref) && !byId.has(raw.ref) && !packagedFood(raw.ref))
      )
        reject();
      x.ref = raw.ref;
      break;
    case "food":
      if (!uid.test(id) || typeof raw.code !== "string") reject();
      Object.assign(x, personal({ ...raw, name: named(raw.name) }, id), {
        day,
      });
      break;
    case "water":
    case "workout":
      if (!uid.test(id)) reject();
      if (kind === "water") x.ml = num(raw.ml, 1, 5000);
      else {
        x.name = named(raw.name);
        x.kcal = num(raw.kcal, 0, 30000);
        x.minutes = num(raw.minutes, 1, 1440);
      }
      break;
    case "inbox":
      if (!uid.test(id) || raw.photo !== true || !timePattern.test(raw.time)) reject();
      x.photo = true;
      x.time = raw.time;
      break;
    case "pendingMeal":
    case "meal":
    case "recipe":
      if (
        !uid.test(id) ||
        !Array.isArray(raw.items) ||
        !raw.items.length ||
        typeof raw.time !== "string"
      )
        reject();
      Object.assign(x, {
        name: named(raw.name),
        slot: raw.slot,
        time: raw.time,
        servings: raw.servings,
        photo: !!raw.photo,
      });
      if (kind === "recipe") x.yield = num(raw.yield, 0.01, 100);
      x.items = raw.items.map((it) => {
        const item = {
          name: named(it.name),
          base: named(it.base),
          qty: it.qty,
          source: named(it.source),
        };
        if (it.food) item.food = named(it.food);
        if (it.matchTerm) item.matchTerm = named(it.matchTerm);
        for (const k of keys)
          if (it[k] != null) item[k] = num(it[k], 0, 1000000);
        return item;
      });
      validateMeal(x);
      break;
    default:
      reject();
  }
  if (byteCount(JSON.stringify(x)) > 18000) reject();
  return x;
}
function validateBackup(obj) {
  if (
    obj?.format !== backupFormat ||
    !Array.isArray(obj.rows) ||
    !Array.isArray(obj.pictures)
  )
    throw Error("Select a Morsel JSON backup.");
  const list = obj.rows.map(cleanRecord),
    ids = new Set(list.map((r) => r.id)),
    pictures = new Map(obj.pictures);
  if (
    ids.size !== list.length ||
    !ids.has("profile") ||
    pictures.size !== obj.pictures.length
  )
    throw Error("Missing profile or duplicate records.");
  for (const r of list) {
    if (
      r.kind === "star" &&
      !byId.has(r.ref) && !packagedFood(r.ref) &&
      !list.some((x) => x.kind === "food" && x.id === r.ref)
    )
      throw Error("Missing favorite food.");
    if (!!r.photo !== pictures.has(r.id))
      throw Error("Missing or misplaced photo.");
  }
  for (const [k, v] of pictures)
    if (
      !ids.has(k) ||
      typeof v !== "string" ||
      v.length > 48000 ||
      !/^data:image\/jpeg;base64,\/9j\/[a-z0-9+/]+=*$/i.test(v)
    )
      throw Error("Invalid picture in backup.");
  return { list, pictures };
}
async function backupData() {
  const pictures = [];
  let cursor = "";
  while (true) {
    const batch = await cove.sql.query(
      "SELECT id,data FROM pictures WHERE id>? ORDER BY id LIMIT 4",
      [cursor],
    );
    for (const r of batch) {
      pictures.push([r.id, r.data]);
      cursor = r.id;
    }
    if (batch.length < 4) break;
    if (pictures.reduce((n, v) => n + v[1].length, 0) > 1048576)
      throw Error(
        "Use the full Cove database export for backups larger than 1 MiB.",
      );
  }
  // Older backups require a profile. A new diary may not have opened goals yet.
  const data = get("profile") ? rows : [...rows,{kind:"profile",id:"profile",day:date(),system:"metric",aim:"Just track"}];
  return { format: backupFormat, rows:data, pictures };
}
async function download(ext, text) {
  if (byteCount(text) > 1048576)
    throw Error(
      "Use the full Cove database export for backups larger than 1 MiB.",
    );
  const result = await cove.files.save({
    name: "Morsel-" + date() + "." + ext,
    text,
  });
  if (result?.downloaded) close();
}
const csvCell = (v) => {
  const s = String(v ?? "");
  return (
    '"' + (/^[\s]*[=+@-]/.test(s) ? "'" : "") + s.replaceAll('"', '""') + '"'
  );
};
function csvData() {
  const header = [
    "Date",
    "Time",
    "Meal",
    "Name",
    "Servings",
    ...labels.map((l, i) => l + " (" + unit(i) + ")"),
  ];
  return [
    header,
    ...latestMeals().map((m) => {
      const n = nutrition(m);
      return [
        m.day,
        m.time,
        m.slot,
        m.name,
        m.servings,
        ...keys.map((k) => (n[k] == null ? "" : +n[k].toFixed(3))),
      ];
    }),
  ]
    .map((line) => line.map(csvCell).join(","))
    .join("\r\n");
}
act.csv = () => download("csv", csvData());
act.backup = async () => {
  await load();
  const obj = await backupData();
  validateBackup(obj);
  await download("json", JSON.stringify(obj));
};
async function restoreData({ list, pictures }) {
  // Stage bounded batches separately. Only the final atomic transaction touches live records.
  const stage = "stage_" + id().replaceAll("-", ""),
    photos = stage + "_photos";
  await cove.sql.transaction([
    sql("CREATE TEMP TABLE " + stage + " AS SELECT * FROM journal WHERE 0"),
    sql("CREATE TEMP TABLE " + photos + " AS SELECT * FROM pictures WHERE 0"),
  ]);
  try {
    const queue = list.map((r) =>
      sql("INSERT INTO " + stage + "(id,kind,day,rev,body) VALUES(?,?,?,?,?)", [
        r.id,
        r.kind,
        r.day,
        1,
        JSON.stringify(r),
      ]),
    );
    for (const [k, v] of pictures)
      queue.push(
        sql("INSERT INTO " + photos + "(id,data) VALUES(?,?)", [k, v]),
      );
    while (queue.length) {
      const batch = [];
      let size = 0;
      while (queue.length && batch.length < 60) {
        const n = byteCount(JSON.stringify(queue[0]));
        if (size + n > 180000) break;
        batch.push(queue.shift());
        size += n;
      }
      if (!batch.length) throw Error("Backup entry too large.");
      await cove.sql.transaction(batch);
    }
    await cove.sql.transaction([
      sql("DELETE FROM journal"),
      sql("DELETE FROM pictures"),
      sql("INSERT INTO journal SELECT * FROM " + stage),
      sql("INSERT INTO pictures SELECT * FROM " + photos),
      sql("DROP TABLE " + stage),
      sql("DROP TABLE " + photos),
    ]);
  } catch (e) {
    await cove.sql.transaction([
      sql("DROP TABLE IF EXISTS " + stage),
      sql("DROP TABLE IF EXISTS " + photos),
    ]);
    throw e;
  }
  await load();
}
act.restore = async () => {
  const file = await cove.files.open();
  if (!file) return;
  const obj = validateBackup(JSON.parse(file.text));
  if (
    !(await confirmAction(
      "Replace this diary?",
      "Restore " +
        obj.list.length +
        " records and " +
        obj.pictures.size +
        " photos. Current diary data will be replaced.",
    ))
  )
    return;
  await restoreData(obj);
  resetView();
  note("Backup restored.");
};
function resetView() {
  day = endDay = date();
  period = 7;
  tab = "Today";
  category = foodQuery = "";
  draft = transfer = savedPhoto = null;
  close();
}
act.erase = async () => {
  if (val("eraseWord") !== "DELETE") throw Error("Type DELETE to continue.");
  if (
    !(await confirmAction(
      "Delete all Morsel data?",
      "Remove all entries, photos, recipes and settings from this diary. Separately exported files and Chat history are unaffected.",
    ))
  )
    return;
  await commit([], [sql("DELETE FROM journal"), sql("DELETE FROM pictures")]);
  resetView();
  setup();
};
const palettes=[["garden","Garden"],["coast","Coast"],["plum","Plum"]];
act.palette=async()=>{
  const value=val("palette");
  if (!palettes.some(([v])=>v===value)) return;
  await commit([{kind:"palette",id:"palette",day:date(),value}]);
  render();
  note("Colors saved.");
};
act.settings = () => {
  const r = get("reminder") || {};
  modal(
    "Settings",
    btn("language",chinese()?"Language · English":"Language · 简体中文","wide soft") +
    btn("goals", "Goals & profile", "wide") +
      btn("sync", "Apple Health · Wi-Fi", "wide") +
      '<div class="actions">'+select("palette","Colors",palettes,get("palette")?.value || "garden")+
      btn("palette","Apply colors")+"</div>"+
      heading("Daily reminder") +
      reminder(
        "Shows in this diary while Morsel is open. No background service.",
      ) +
      '<div class="actions">' +
      input("remindAt", "Local time", r.time || "19:00", "time") +
      '<label class="tick"><input type="checkbox" id="enabled" ' +
      (r.enabled ? "checked" : "") +
      ">Enabled</label>" +
      "</div>" +
      '<label class="tick"><input type="checkbox" id="onlyMissing" '+
      (r.onlyMissing ?? !r.id ? "checked" : "")+'>Only if no meal is logged today</label>'+
      btn("saveReminder", "Save reminder") +
      (phone() ? "" : reminder("For a fixed daily Mac alert, use Daily Reminder in the Morsel launcher menu.")) +
      (phone() ? reminder("Open Morsel on your Mac to back up, restore or erase this diary.") :
      heading("Data on this Mac") +
      reminder(
        "Backups contain sensitive data in plain text. JSON includes photos, settings and all diary records. CSV includes meals. Above 1 MiB, use the full database export in Cove App settings.",
      ) +
      '<div class="actions">' +
      btn("backup", "Backup JSON", "soft") +
      btn("csv", "Meals CSV") +
      btn("restore", "Restore JSON") +
      "</div>" +
      reminder(
        "Storage budget: 16 MiB per diary. Keep a backup before replacing or removing data.",
      ) +
      "<details><summary>Delete diary</summary>" +
      field("eraseWord", "Type DELETE to remove all records and photos") +
      btn("erase", "Delete all data", "danger") +
      "</details>"),
  );
};
let lastReminder = "", snoozeUntil = 0;
function reminderDue(r,now,logged) {
  return !!r?.enabled && !(r.onlyMissing && logged) && now.getTime()>=snoozeUntil &&
    now.toTimeString().slice(0,5)>=r.time;
}
act.snooze = () => {
  snoozeUntil=Date.now()+15*60*1000;
  lastReminder="";
  close();
  note("Reminder snoozed for 15 minutes.");
};
function checkReminder() {
  const r = get("reminder"),
    now = new Date();
  if (
    !reminderDue(r,now,meals(date()).length) ||
    lastReminder === date() || !connected() ||
    document.hidden ||
    $("sheet").open ||
    busy
  )
    return;
  lastReminder = date();
  modal(
    "Diary reminder",
    reminder("Take a moment to review today’s meals and water."),
    btn("openPhotoDay", "View today", "primary", date()) + btn("snooze","In 15 minutes"),
  );
}
act.saveReminder = async () => {
  if (!timePattern.test(val("remindAt"))) throw Error("Choose a time.");
  await commit([
    {
      id: "reminder",
      kind: "reminder",
      day: date(),
      enabled: $("enabled").checked,
      onlyMissing: $("onlyMissing").checked,
      time: val("remindAt"),
    },
  ]);
  lastReminder = "";
  snoozeUntil = 0;
  close();
  note("Reminder saved.");
};
setInterval(checkReminder, 30000);
document.addEventListener("visibilitychange", checkReminder);
