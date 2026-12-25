const tideMigrations = [
  [
    {
      "sql": "CREATE TABLE preferences(id INTEGER PRIMARY KEY CHECK(id = 1), pattern TEXT NOT NULL, minutes INTEGER NOT NULL)"
    },
    {
      "sql": "CREATE TABLE practice(id TEXT PRIMARY KEY, finished INTEGER NOT NULL, pattern TEXT NOT NULL, minutes INTEGER NOT NULL)"
    }
  ],
  [
    {
      "sql": "CREATE TABLE voice_preferences(id INTEGER PRIMARY KEY CHECK(id = 1), role TEXT NOT NULL, rate REAL NOT NULL)"
    }
  ],
  [
    {
      "sql": "CREATE TABLE narration_preferences(id INTEGER PRIMARY KEY CHECK(id = 1), language TEXT NOT NULL, voices TEXT NOT NULL)"
    }
  ],
  [
    {
      "sql": "ALTER TABLE narration_preferences ADD COLUMN rate REAL NOT NULL DEFAULT 0.8"
    }
  ],
  [
    {
      "sql": "ALTER TABLE practice ADD COLUMN scene TEXT"
    },
    {
      "sql": "ALTER TABLE practice ADD COLUMN theme TEXT"
    },
    {
      "sql": "ALTER TABLE practice ADD COLUMN mood TEXT"
    },
    {
      "sql": "CREATE INDEX practice_by_date ON practice(finished, id)"
    },
    {
      "sql": "CREATE TABLE settings(id INTEGER PRIMARY KEY CHECK(id = 1), data TEXT NOT NULL)"
    }
  ]
];

function editable(context = cove.ui.getContext()) {
  return !context.readOnly && (!context.phone || (context.connected === true && context.phoneCanEdit === true));
}

async function readSettings() {
  const [saved] = await cove.sql.query("SELECT data FROM settings WHERE id=1");
  const language = navigator.language.toLowerCase().split("-")[0];
  if (saved) return resolveSettings(parseSettings(saved.data), language);
  const [daily] = await cove.sql.query("SELECT pattern, minutes FROM preferences WHERE id=1");
  const [speech] = await cove.sql.query("SELECT language, voices, rate FROM narration_preferences WHERE id=1");
  return resolveSettings({scenes:{daily}, ...speech, voices:parseSettings(speech?.voices)}, language);
}

let writes = Promise.resolve();
function storeSettings(value) {
  if (!editable()) return;
  const data = JSON.stringify(value);
  writes = writes.then(() => {
    if (editable()) return cove.sql.execute(
      "INSERT INTO settings(id, data) VALUES(1, ?) ON CONFLICT(id) DO UPDATE SET data=excluded.data", [data]);
  }).catch(() => announce("preferencesError"));
}

async function storeSession({id, finished, pattern, minutes, scene, theme}) {
  if (!editable()) throw new Error("Saving is unavailable.");
  await cove.sql.execute("INSERT INTO practice(id, finished, pattern, minutes, scene, theme) VALUES(?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING",
    [id, finished, pattern, minutes, scene, theme]);
}

async function updateMood(id, mood) {
  if (!editable() || (mood !== null && !moods.includes(mood))) throw new Error("Mood could not be saved.");
  const result = await cove.sql.execute("UPDATE practice SET mood=? WHERE id=?", [mood, id]);
  if (!result.changes) throw new Error("Session could not be found.");
}

function recent() {
  return cove.sql.query("SELECT id, finished, pattern, minutes FROM practice ORDER BY finished DESC, id DESC LIMIT 12");
}

async function rangeRows(start, end) {
  const rows = [];
  let page;
  do {
    page = await cove.sql.query("SELECT id, finished, pattern, minutes, scene, theme, mood FROM practice WHERE finished >= ? AND finished < ? ORDER BY finished DESC, id DESC LIMIT 200 OFFSET ?",
      [start.getTime(), end.getTime(), rows.length]);
    rows.push(...page);
  } while (page.length === 200);
  return rows;
}

function reference(row) {
  return "Date: " + localDate(row.finished) + "\nPattern: " + tideCopy.en[row.pattern] + " (" + describe(row.pattern, "en") + ")\nDuration: " + row.minutes + (row.minutes === 1 ? " minute" : " minutes");
}

function exportRows(rows) {
  const date = new Intl.DateTimeFormat("sv-SE", {year:"numeric", month:"2-digit", day:"2-digit"});
  return ["Date,Pattern,Minutes", ...rows.map(row =>
    [date.format(new Date(row.finished)),tideCopy.en[row.pattern],row.minutes].join(","))].join("\n") + "\n";
}
