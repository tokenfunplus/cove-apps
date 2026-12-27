'use strict';
const schema=[[{"sql":"CREATE TABLE seat (id INTEGER PRIMARY KEY, rev INTEGER NOT NULL, state TEXT NOT NULL)"},{"sql":"INSERT INTO seat(id,rev,state) VALUES(1,0,'{}')"},{"sql":"CREATE TABLE prefs (device TEXT PRIMARY KEY, config TEXT NOT NULL)"},{"sql":"CREATE TABLE visits (id TEXT PRIMARY KEY, day TEXT NOT NULL, started INTEGER NOT NULL, seconds INTEGER NOT NULL, complete INTEGER NOT NULL, task TEXT NOT NULL, scene INTEGER NOT NULL, drink INTEGER NOT NULL, checked INTEGER NOT NULL DEFAULT 0)"},{"sql":"CREATE INDEX visit_days ON visits(day,started)"}]], towns=["kamakura","kyoto","tokyo","hokkaido","nara","okinawa"], recordings=[
  {
    "id": "piano",
    "title": "Hanadoki (Piano solo)",
    "url": "https://peritune.com/blog/2025/03/03/hanadoki/"
  },
  {
    "id": "day",
    "title": "Daybreak",
    "url": "https://peritune.com/blog/2015/11/07/daybreak/"
  },
  {
    "id": "wood",
    "title": "Gentle Theme2 (Guitar)",
    "url": "https://peritune.com/blog/2018/11/21/gentle_theme2/"
  },
  {
    "id": "bay",
    "title": "Splash ParcLess",
    "url": "https://peritune.com/blog/2015/07/28/splash/"
  },
  {
    "id": "blue",
    "title": "Piano Refreshing",
    "url": "https://peritune.com/blog/2016/07/13/piano_refreshing/"
  },
  {
    "id": "cello",
    "title": "Nostalgic",
    "url": "https://peritune.com/blog/2016/02/11/nostalgic/"
  },
  {
    "id": "bloom",
    "title": "Hanadoki",
    "url": "https://peritune.com/blog/2025/03/03/hanadoki/"
  },
  {
    "id": "cafe",
    "title": "Coffee Lounge",
    "url": "https://peritune.com/blog/2016/08/17/coffee_lounge/"
  }
];
