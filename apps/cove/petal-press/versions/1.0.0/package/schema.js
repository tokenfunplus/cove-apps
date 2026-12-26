const migrationSteps = [
  [
    {
      "sql": "CREATE TABLE visits(id INTEGER PRIMARY KEY, token TEXT NOT NULL UNIQUE, tree_id TEXT NOT NULL, observed_on TEXT NOT NULL, stage TEXT NOT NULL, note TEXT NOT NULL, photo_id TEXT NOT NULL, cutout_id TEXT NOT NULL, UNIQUE(tree_id, observed_on))",
      "params": []
    },
    {
      "sql": "CREATE INDEX visits_tree ON visits(tree_id, observed_on)",
      "params": []
    }
  ]
];
