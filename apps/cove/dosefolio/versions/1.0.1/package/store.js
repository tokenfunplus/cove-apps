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
  ]);
}

async function pages(sql, params, key) {
  const all = [];
  let cursor = "";
  for (;;) {
    const rows = await cove.sql.query(sql, [...params, cursor]);
    all.push(...rows);
    if (rows.length < 48) return all;
    cursor = rows.at(-1)[key];
  }
}

export async function readCabinet(date = localDate()) {
  const data = await pages(
    "SELECT id, rev, body FROM medicines WHERE id > ? ORDER BY id LIMIT 48",
    [],
    "id",
  );
  const rows = await pages(
    "SELECT medicine || '/' || time AS mark FROM checks WHERE day = ? AND (medicine || '/' || time) > ? ORDER BY mark LIMIT 48",
    [date],
    "mark",
  );
  const medicines = data
    .map(({ id, rev, body }) => ({ ...JSON.parse(body), id, rev }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return { date, medicines, marks: new Set(rows.map((row) => row.mark)) };
}

export async function saveMedicine(id, revision, medicine) {
  const body = JSON.stringify(medicine);
  // The editor keeps its id for a retry after an uncertain acknowledgement.
  const result = revision
    ? await cove.sql.execute(
        "UPDATE medicines SET body = ?, rev = rev + 1 WHERE id = ? AND rev = ?",
        [body, id, revision],
      )
    : await cove.sql.execute(
        "INSERT OR IGNORE INTO medicines (id, rev, body) VALUES (?, 1, ?)",
        [id, body],
      );
  if (result.changes) return true;
  const [saved] = await cove.sql.query(
    "SELECT body FROM medicines WHERE id = ?",
    [id],
  );
  return saved?.body === body;
}

export async function changeCheck(id, revision, day, time, taken) {
  if (day !== localDate()) return false;
  const exists = "SELECT 1 FROM medicines WHERE id = ? AND rev = ?";
  if (taken)
    await cove.sql.execute(
      "INSERT OR IGNORE INTO checks (day, medicine, time) SELECT ?, ?, ? WHERE EXISTS (" +
        exists +
        ")",
      [day, id, time, id, revision],
    );
  else
    await cove.sql.execute(
      "DELETE FROM checks WHERE day = ? AND medicine = ? AND time = ? AND EXISTS (" +
        exists +
        ")",
      [day, id, time, id, revision],
    );
  const [current] = await cove.sql.query(exists, [id, revision]);
  return !!current;
}

export async function removeMedicine(id, revision) {
  await cove.sql.transaction([
    {
      sql: "DELETE FROM checks WHERE medicine = ? AND EXISTS (SELECT 1 FROM medicines WHERE id = ? AND rev = ?)",
      params: [id, id, revision],
    },
    {
      sql: "DELETE FROM medicines WHERE id = ? AND rev = ?",
      params: [id, revision],
    },
  ]);
  const remaining = await cove.sql.query(
    "SELECT id FROM medicines WHERE id = ?",
    [id],
  );
  return remaining.length === 0;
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
