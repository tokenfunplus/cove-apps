import { localDate } from "./model.js";

export async function initialize() {
  await cove.sql.migrate([
    [
      {
        sql: "CREATE TABLE medicines (id TEXT PRIMARY KEY, rev INTEGER NOT NULL, body TEXT NOT NULL)",
      },
      {
        sql: "CREATE TABLE checks (day TEXT NOT NULL, medicine TEXT NOT NULL, time TEXT NOT NULL, PRIMARY KEY(day,medicine,time))",
      },
      {
        sql: "CREATE TABLE settings (name TEXT PRIMARY KEY, value TEXT NOT NULL)",
      },
    ],
    [
      {
        sql: "CREATE TABLE locations (id TEXT PRIMARY KEY, name TEXT NOT NULL COLLATE NOCASE UNIQUE)",
      },
      {
        sql: "INSERT INTO locations VALUES ('home','')",
      },
      {
        sql: "INSERT OR IGNORE INTO locations SELECT 'shelf-' || hex(trim(json_extract(body,'$.place'))),trim(json_extract(body,'$.place')) FROM medicines WHERE trim(json_extract(body,'$.place')) <> ''",
      },
      {
        sql: "ALTER TABLE medicines ADD COLUMN location TEXT NOT NULL DEFAULT 'home'",
      },
      {
        sql: "UPDATE medicines SET location = coalesce((SELECT id FROM locations WHERE name = trim(json_extract(medicines.body,'$.place'))),'home')",
      },
      {
        sql: "ALTER TABLE medicines ADD COLUMN archived TEXT NOT NULL DEFAULT ''",
      },
      {
        sql: "ALTER TABLE medicines ADD COLUMN edit_token TEXT NOT NULL DEFAULT ''",
      },
      {
        sql: "CREATE INDEX medicines_shelf ON medicines(location,archived)",
      },
      {
        sql: "CREATE TABLE profiles (id TEXT PRIMARY KEY, name TEXT NOT NULL, avatar TEXT NOT NULL, rev INTEGER NOT NULL)",
      },
      {
        sql: "INSERT INTO profiles VALUES ('owner','','young-3',1)",
      },
      {
        sql: "INSERT INTO settings VALUES ('activeProfile','owner')",
      },
      {
        sql: "CREATE TABLE plans (medicine TEXT NOT NULL, profile TEXT NOT NULL, body TEXT NOT NULL, PRIMARY KEY(medicine,profile))",
      },
      {
        sql: "INSERT INTO plans SELECT id,'owner',json_object('dose',json_extract(body,'$.dose'),'days',json_extract(body,'$.days'),'times',json_extract(body,'$.times'),'start',json_extract(body,'$.start'),'end',json_extract(body,'$.end')) FROM medicines WHERE json_array_length(body,'$.times') > 0",
      },
      {
        sql: "CREATE TABLE dose_marks (profile TEXT NOT NULL, day TEXT NOT NULL, medicine TEXT NOT NULL, time TEXT NOT NULL, PRIMARY KEY(profile,day,medicine,time))",
      },
      {
        sql: "INSERT INTO dose_marks SELECT 'owner',day,medicine,time FROM checks",
      },
      {
        sql: "CREATE TABLE restocks (id TEXT PRIMARY KEY, medicine TEXT NOT NULL, name TEXT NOT NULL, quantity INTEGER, unit TEXT NOT NULL, note TEXT NOT NULL, icon TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0)",
      },
      {
        sql: "CREATE UNIQUE INDEX one_pending_restock ON restocks(medicine) WHERE medicine <> '' AND done = 0",
      },
    ],
  ]);
}

const blankPlan = { dose: "", times: [], days: [], start: "", end: "" };
const active = "(SELECT value FROM settings WHERE name='activeProfile')";
// The host rejects excess bridge requests before dispatch. Retry only that
// explicit pre-dispatch rejection so an acknowledged write is never replayed.
async function dispatch(operation) {
  try {
    return await operation();
  } catch (error) {
    if (
      !/request rate exceeded|too many pending app requests/i.test(
        error.message,
      )
    )
      throw error;
    await new Promise((resolve) => setTimeout(resolve, 1100));
    return operation();
  }
}
const execute = (sql, params = []) =>
  dispatch(() => cove.sql.execute(sql, params));
const query = (sql, params = []) => dispatch(() => cove.sql.query(sql, params));
const transaction = (statements) =>
  dispatch(() => cove.sql.transaction(statements));

async function pages(sql, params = [], key = "id") {
  const rows = [];
  let cursor = "";
  for (;;) {
    const page = await query(sql, [...params, cursor]);
    rows.push(...page);
    if (page.length < 16) return rows;
    cursor = page.at(-1)[key];
  }
}
export async function readCabinet(date = localDate()) {
  const [profile] = await query(
    "SELECT id,name,avatar,rev FROM profiles WHERE id=" + active,
  );
  const [data, locations, profiles, restocks, marks, settings] =
    await Promise.all([
      pages(
        "SELECT m.id,m.rev,m.body,m.location,l.name AS place,p.body AS plan FROM medicines m JOIN locations l ON l.id=m.location LEFT JOIN plans p ON p.medicine=m.id AND p.profile=? WHERE m.archived='' AND m.id>? ORDER BY m.id LIMIT 16",
        [profile.id],
      ),
      pages("SELECT id,name FROM locations WHERE id>? ORDER BY id LIMIT 16"),
      pages(
        "SELECT id,name,avatar,rev FROM profiles WHERE id>? ORDER BY id LIMIT 16",
      ),
      pages("SELECT * FROM restocks WHERE id>? ORDER BY id LIMIT 16"),
      pages(
        "SELECT medicine || '/' || time AS mark FROM dose_marks WHERE profile=? AND day=? AND (medicine || '/' || time)>? ORDER BY mark LIMIT 16",
        [profile.id, date],
        "mark",
      ),
      query("SELECT value FROM settings WHERE name='household'"),
    ]);
  const medicines = data
    .map((row) => ({
      ...{ unit: "", threshold: 5, icon: "pill", purpose: "", notes: "" },
      ...JSON.parse(row.body),
      ...blankPlan,
      ...(row.plan ? JSON.parse(row.plan) : {}),
      id: row.id,
      rev: row.rev,
      location: row.location,
      place: row.place,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const expiryDay = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  return {
    date,
    expiryDay,
    medicines,
    locations: locations.sort((a, b) => a.name.localeCompare(b.name)),
    profiles,
    profile,
    restocks,
    household: settings[0]?.value || "",
    marks: new Set(marks.map((m) => m.mark)),
  };
}
export async function saveMedicine(id, rev, record, profile, plan, token) {
  const { location, ...fields } = record;
  const body = JSON.stringify(fields);
  const guard =
    "EXISTS (SELECT 1 FROM locations WHERE id=?) AND " + active + "=?";
  const marker =
    "EXISTS (SELECT 1 FROM medicines WHERE id=? AND edit_token=? AND archived='')";
  await transaction([
    rev
      ? {
          sql:
            "UPDATE medicines SET body=?,location=?,edit_token=?,rev=rev+1 WHERE id=? AND rev=? AND archived='' AND " +
            guard,
          params: [body, location, token, id, rev, location, profile],
        }
      : {
          sql:
            "INSERT OR IGNORE INTO medicines(id,rev,body,location,edit_token) SELECT ?,1,?,?,? WHERE " +
            guard,
          params: [id, body, location, token, location, profile],
        },
    {
      sql:
        "INSERT OR REPLACE INTO plans(medicine,profile,body) SELECT ?,?,? WHERE " +
        marker,
      params: [id, profile, JSON.stringify(plan), id, token],
    },
  ]);
  return (
    (
      await query(
        "SELECT id FROM medicines WHERE id=? AND edit_token=? AND archived=''",
        [id, token],
      )
    ).length > 0
  );
}
export async function changeCheck(id, rev, day, time, taken, profile) {
  if (day !== localDate()) return false;
  const guard =
    "SELECT 1 FROM medicines WHERE id=? AND rev=? AND archived='' AND " +
    active +
    "=?";
  const params = [profile, day, id, time, id, rev, profile];
  await execute(
    taken
      ? "INSERT OR IGNORE INTO dose_marks SELECT ?,?,?,? WHERE EXISTS (" +
          guard +
          ")"
      : "DELETE FROM dose_marks WHERE profile=? AND day=? AND medicine=? AND time=? AND EXISTS (" +
          guard +
          ")",
    params,
  );
  return !!(await query(guard, [id, rev, profile])).length;
}
export async function archiveMedicine(id, rev, reason) {
  if (!["used_up", "discarded", "other"].includes(reason)) return false;
  return !!(
    await execute(
      "UPDATE medicines SET archived=?,rev=rev+1 WHERE id=? AND rev=? AND archived=''",
      [reason, id, rev],
    )
  ).changes;
}
export async function saveLocation(id, old, name) {
  const result =
    old === null
      ? await execute("INSERT OR IGNORE INTO locations VALUES (?,?)", [
          id,
          name,
        ])
      : await execute(
          "UPDATE OR IGNORE locations SET name=? WHERE id=? AND name=?",
          [name, id, old],
        );
  return !!result.changes;
}
export async function deleteLocation(id, name) {
  return !!(
    await execute(
      "DELETE FROM locations WHERE id=? AND name=? AND (SELECT count(*) FROM locations)>1 AND NOT EXISTS (SELECT 1 FROM medicines WHERE location=? AND archived='')",
      [id, name, id],
    )
  ).changes;
}
export async function addRestock(id, med, entry) {
  const args = [
    id,
    med?.id || "",
    entry.name,
    entry.quantity,
    entry.unit,
    entry.note,
    entry.icon,
  ];
  const guard = med
    ? " AND EXISTS (SELECT 1 FROM medicines WHERE id=? AND rev=? AND archived='')"
    : "";
  const result = await execute(
    "INSERT OR IGNORE INTO restocks(id,medicine,name,quantity,unit,note,icon) SELECT ?,?,?,?,?,?,? WHERE 1=1" +
      guard,
    med ? [...args, med.id, med.rev] : args,
  );
  return !!result.changes;
}
export async function updateRestock(id, done, remove) {
  const result = remove
    ? await execute("DELETE FROM restocks WHERE id=? AND done=?", [id, done])
    : await execute(
        "UPDATE OR IGNORE restocks SET done=? WHERE id=? AND done=?",
        [1 - done, id, done],
      );
  return !!result.changes;
}
export async function selectProfile(id) {
  return !!(
    await execute(
      "UPDATE settings SET value=? WHERE name='activeProfile' AND EXISTS (SELECT 1 FROM profiles WHERE id=?)",
      [id, id],
    )
  ).changes;
}
export async function saveProfile(id, rev, name, avatar) {
  const result = rev
    ? await execute(
        "UPDATE profiles SET name=?,avatar=?,rev=rev+1 WHERE id=? AND rev=? AND id=" +
          active,
        [name, avatar, id, rev],
      )
    : await execute(
        "INSERT OR IGNORE INTO profiles SELECT ?,?,?,1 WHERE " +
          active +
          "='owner'",
        [id, name, avatar],
      );
  return !!result.changes;
}
export async function removeProfile(id, rev) {
  if (id === "owner") return false;
  const guard =
    "EXISTS (SELECT 1 FROM profiles WHERE id=? AND rev=?) AND " +
    active +
    "='owner'";
  await transaction(
    ["plans", "dose_marks", "profiles"].map((table) => ({
      sql:
        "DELETE FROM " +
        table +
        " WHERE " +
        (table === "profiles" ? "id" : "profile") +
        "=? AND " +
        guard,
      params: [id, id, rev],
    })),
  );
  return !(await query("SELECT id FROM profiles WHERE id=?", [id])).length;
}
export async function saveHousehold(name, previous) {
  return !!(
    await execute(
      "INSERT OR REPLACE INTO settings SELECT 'household',? WHERE " +
        active +
        "='owner' AND coalesce((SELECT value FROM settings WHERE name='household'),'')=?",
      [name, previous],
    )
  ).changes;
}
export async function readLanguage() {
  const [row] = await cove.sql.query(
    "SELECT value FROM settings WHERE name = 'language'",
  );
  return row?.value === "zh-CN" ? "zh-CN" : "en";
}

export function saveLanguage(value) {
  return cove.sql.execute(
    "INSERT OR REPLACE INTO settings (name, value) VALUES ('language', ?)",
    [value],
  );
}
