const steps = [
  [
    {
      "sql": "CREATE TABLE preferences (id INTEGER PRIMARY KEY, data TEXT NOT NULL)",
      "params": []
    },
    {
      "sql": "CREATE TABLE copies (id INTEGER PRIMARY KEY AUTOINCREMENT, created TEXT NOT NULL, final TEXT NOT NULL, original TEXT, joins INTEGER NOT NULL)",
      "params": []
    }
  ],
  [
    {
      "sql": "ALTER TABLE copies ADD COLUMN redacted INTEGER NOT NULL DEFAULT 0",
      "params": []
    }
  ]
];

async function restorePreferences() {
  const [row] = await cove.sql.query('SELECT data FROM preferences WHERE id = 1');
  return row ? JSON.parse(row.data) : {};
}

async function remember(data) {
  await cove.sql.execute('INSERT INTO preferences (id, data) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data', [JSON.stringify(data)]);
}

async function recent() {
  return cove.sql.query('SELECT id, created, substr(final, 1, 60) AS title, original IS NOT NULL AS paired FROM copies ORDER BY id DESC LIMIT 100');
}

async function copiesForReview() {
  const rows = await cove.sql.query('SELECT final, original, joins FROM copies ORDER BY id DESC LIMIT 10');
  const items = [];
  for (const row of rows) {
    const item = Clean.item(row.final, row.original, row.joins);
    if (Clean.bytes(JSON.stringify({items:[...items, item]})) > 59000) break;
    items.push(item);
  }
  return items.length ? {items} : {text: 'No saved excerpts yet. Save a copy in Clean Copy to review it here.'};
}
