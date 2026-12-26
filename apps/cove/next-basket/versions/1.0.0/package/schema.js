const migrationSteps = [
  [
    {
      "sql": "CREATE TABLE runs(id INTEGER PRIMARY KEY, run TEXT NOT NULL, revision INTEGER NOT NULL, token TEXT NOT NULL UNIQUE, category TEXT NOT NULL, trial TEXT NOT NULL, changed INTEGER NOT NULL, weeks TEXT NOT NULL, UNIQUE(run,revision))",
      "params": []
    }
  ]
];
