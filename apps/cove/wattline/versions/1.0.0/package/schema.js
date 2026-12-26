const migrationSteps = [
  [
    {
      "sql": "CREATE TABLE bills(id INTEGER PRIMARY KEY, meter_alias TEXT NOT NULL, start TEXT NOT NULL, end TEXT NOT NULL, billed_days INTEGER NOT NULL, kwh REAL NOT NULL, reading_type TEXT NOT NULL, confirmed INTEGER NOT NULL, UNIQUE(meter_alias,start,end,kwh,billed_days))",
      "params": []
    },
    {
      "sql": "CREATE TABLE pairs(id INTEGER PRIMARY KEY, token TEXT NOT NULL UNIQUE, earlier INTEGER NOT NULL, later INTEGER NOT NULL)",
      "params": []
    }
  ]
];
