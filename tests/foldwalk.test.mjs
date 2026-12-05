import assert from "node:assert/strict";
import test from "node:test";
import {
  checked,
  clock,
  emptyStop,
  schedule,
  stopItems,
  ticketDraft,
} from "../apps/cove/foldwalk/versions/1.7.2/package/route.js";
import {
  editions as cities,
  countries,
  countryOf,
  snapshotEdition,
  placeCount,
  routeFor,
  regions,
  artwork,
  streetMap,
  cityOf,
} from "../apps/cove/foldwalk/versions/1.7.2/package/cities.js";
import { trailPoints } from "../apps/cove/foldwalk/versions/1.7.2/package/trail.js";
import { useLanguage } from "../apps/cove/foldwalk/versions/1.7.2/package/i18n.js";
import { existsSync, readFileSync } from "node:fs";
test("each city has a printable plate and four bilingual, plottable stops", () => {
  assert.equal(cities.length, 344);
  assert.equal(
    new Set(cities.map((c) => c.region)).size,
    Object.keys(regions).length,
  );
  assert.equal(new Set(cities.map((c) => c.id)).size, 344);
  for (const language of ["en", "zh"]) {
    useLanguage(language);
    for (const city of cities) {
      const route = checked(routeFor(city));
      assert.ok(
        existsSync(
          new URL(
            "../apps/cove/foldwalk/versions/1.7.2/package/" + artwork(city),
            import.meta.url,
          ),
        ),
      );
      assert.equal(route.stops.length, 4);
      const trail = trailPoints(city, route.stops);
      assert.ok(trail.geographic);
      assert.ok(trail.points.flat().every((v) => v >= 0 && v <= 100));
      assert.deepEqual(
        trailPoints(city, [...route.stops].reverse()).points,
        trail.points.slice().reverse(),
      );
      assert.equal(
        trailPoints(city, [{ name: "My own stop" }]).geographic,
        false,
      );
    }
  }
  useLanguage("en");
});
test("the English sample waits for its fixed booking and flags late edits", () => {
  const trip = routeFor(cities[0]);
  trip.stops.at(-1).at = "15:30";
  const rows = schedule(trip);
  assert.equal(trip.title, "Suzhou Creek to the Bund");
  assert.equal(rows.at(-1).wait, 38);
  trip.stops[0].stay += 58;
  assert.equal(schedule(trip).at(-1).late, 20);
  assert.equal(trip.stops.at(-1).at, "15:30");
});
test("only selected stop records are needed to render an old card", () => {
  const trip = routeFor(cities[0]),
    chosen = stopItems(trip).slice(0, 2);
  trip.stops[0].name = "Revised";
  assert.match(chosen[0].content, /Shanghai Postal Museum/);
  assert.match(chosen[1].content, /Rain: Riverside café/);
  assert.doesNotMatch(
    JSON.stringify(chosen),
    /Garden Bridge|Bund Architecture Exhibit|Revised/,
  );
});
test("booking OCR favors the entry time and leaves absent fields editable", () => {
  assert.deepEqual(
    ticketDraft("Printed 10:45\nVenue: Print Room\nEntry: 16:45"),
    { name: "Print Room", at: "16:45" },
  );
  assert.deepEqual(ticketDraft("场馆：美术馆\n入场 9：05"), {
    name: "美术馆",
    at: "09:05",
  });
  assert.deepEqual(ticketDraft("Handwritten ticket"), { name: "", at: "" });
});
test("invalid edits and overlong walks cannot enter storage", () => {
  const trip = routeFor(cities[0]);
  trip.stops[0].stay = NaN;
  assert.throws(() => checked(trip));
  trip.stops = Array.from({ length: 10 }, () => ({
    ...emptyStop(),
    name: "Park",
    stay: 240,
  }));
  assert.throws(() => checked(trip));
  trip.stops = [{ ...emptyStop(), name: "Park", walk: 70 }];
  trip.start = "23:50";
  assert.equal(clock(schedule(trip)[0].end), "+1d 00:20");
});
import {
  shuffledStops,
  correctPrefix,
  earned,
  foundMark,
} from "../apps/cove/foldwalk/versions/1.7.2/package/games.js";
test("country editions have distinct stops, matching snapshot artwork and offline street plates", () => {
  assert.equal(countries.length, 18);
  assert.equal(placeCount, 1376);
  assert.equal(
    countries.reduce((n, c) => n + c.cities.length, 0),
    68,
  );
  for (const country of countries) {
    const expanded = ["China", "Japan"].includes(country.name[0]);
    assert.equal(country.cities.length, expanded ? 10 : 3);
    for (const city of country.cities) {
      assert.equal(city.routes.length, expanded ? 10 : 3);
      assert.equal(
        new Set(city.routes.map((r) => r.title[0])).size,
        city.routes.length,
      );
      assert.equal(
        new Set(
          city.routes.map((r) =>
            r.stops
              .map((s) => s.name[0])
              .sort()
              .join("|"),
          ),
        ).size,
        city.routes.length,
      );
      for (const route of city.routes) {
        assert.equal(cityOf(route), city);
        if (route.plate) {
          const sprite = readFileSync(
            new URL(
              "../apps/cove/foldwalk/versions/1.7.2/package/" + route.plate,
              import.meta.url,
            ),
            "utf8",
          );
          assert.ok(sprite.includes('<view id="' + route.id + '-front"'));
          assert.ok(sprite.includes('<view id="' + route.id + '-back"'));
          assert.equal(route.blurb.length, 2);
        }
        assert.equal(new Set(route.stops.map((s) => s.name[0])).size, 4);
        assert.ok(
          route.stops.every(
            (s) => s.note.length === 2 && s.note.every(Boolean),
          ),
        );
      }
    }
    for (const edition of country.routes) {
      assert.equal(countryOf(edition), country);
      for (const lang of [0, 1])
        assert.equal(
          snapshotEdition(edition.name[lang], edition.title[lang]),
          edition,
        );
      assert.ok(
        existsSync(
          new URL(
            "../apps/cove/foldwalk/versions/1.7.2/package/" +
              streetMap(edition),
            import.meta.url,
          ),
        ),
      );
    }
  }
});
test("renamed pocket cards keep identifiable street editions and original city covers", () => {
  const venice = cities.find((e) => e.id === "venice-w1");
  assert.equal(
    snapshotEdition("Venice", "My morning", [venice.stops[0].name[0]]),
    venice,
  );
  assert.equal(snapshotEdition("京都", "我的手册", ["私房小店"])?.id, "kyoto");
  assert.equal(
    snapshotEdition("Venice", "My café only", ["My own stop"]),
    undefined,
  );
});
test("route shuffle cannot deal a solved hand; both games are needed for a postcard", () => {
  for (const roll of [0, 0.25, 0.5, 0.9999]) {
    const hand = shuffledStops(4, () => roll);
    assert.equal(new Set(hand).size, 4);
    assert.notEqual(correctPrefix(hand), 4);
  }
  assert.equal(correctPrefix([0, 1, 3, 2]), 2);
  assert.equal(correctPrefix([0, 1, 2, 3]), 4);
  const marks = new Set(cities[0].stops.map((_, i) => foundMark(i)));
  assert.equal(earned(cities[0], marks), false);
  marks.add("order");
  assert.ok(earned(cities[0], marks));
  marks.delete(foundMark(1));
  assert.equal(earned(cities[0], marks), false);
});
import {
  routeDuration,
  durationLabel,
} from "../apps/cove/foldwalk/versions/1.7.2/package/route.js";
import {
  scenes,
  sceneProgress,
  sceneMark,
  inFrame,
} from "../apps/cove/foldwalk/versions/1.7.2/package/scenes.js";
test("total tour duration includes dwell and waiting time; walking excludes the first leg", () => {
  const route = routeFor(cities.find((c) => c.id === "kyoto"));
  assert.deepEqual(routeDuration(route), { total: 100, walk: 15 });
  route.stops[0].walk = 28;
  route.stops[0].at = "13:20";
  assert.deepEqual(routeDuration(route), { total: 120, walk: 15 });
  useLanguage("en");
  assert.equal(durationLabel(100), "1 h 40 min");
  useLanguage("zh");
  assert.equal(durationLabel(100), "1 小时 40 分钟");
  useLanguage("en");
});
test("print studies use distinct stops and bounded artwork targets, and resume in sequence", () => {
  for (const [id, data] of Object.entries(scenes)) {
    const route = cities.find((e) => e.id === id);
    assert.deepEqual(route.stops[data.station].name, data.subject);
    const marks = new Set(["order", "find-0"]);
    assert.equal(sceneProgress(data, marks), 0);
    for (const [i, round] of data.rounds.entries()) {
      assert.ok(round.target.every((v) => v > 0 && v < 100));
      marks.add(sceneMark(i));
      assert.equal(sceneProgress(data, marks), i + 1);
      if (round.tolerance) {
        assert.ok(inFrame(round, ...round.target));
        assert.ok(!inFrame(round, 4, 4));
      }
    }
  }
});

import {
  landmarkSeries,
  photosForStop,
  photoURL,
} from "../apps/cove/foldwalk/versions/1.7.2/package/landmarks.js";
import { credits } from "../apps/cove/foldwalk/versions/1.7.2/package/photo-credits.js";

test("landmark postcards resolve by reviewed stop name in either language and keep their photo credits", () => {
  const ids = new Set();
  for (const [id, series] of Object.entries(landmarkSeries)) {
    const edition = cities.find((e) => e.id === id);
    assert.equal(series.length, 4);
    assert.equal(series.flat().length, 6);
    for (const [n, stop] of edition.stops.entries()) {
      for (const name of stop.name)
        assert.equal(photosForStop(edition, name), series[n]);
      for (const photo of series[n]) {
        ids.add(photo.id);
        assert.ok(
          [photo.title, photo.look, photo.reverse].every(
            (pair) => pair.length === 2 && pair.every(Boolean),
          ),
        );
        const rights = credits[photo.id];
        assert.ok(rights.author && rights.title && rights.license);
        assert.equal(new URL(rights.source).hostname, "commons.wikimedia.org");
        assert.equal(new URL(rights.terms).hostname, "creativecommons.org");
        assert.ok(
          existsSync(
            new URL(
              "../apps/cove/foldwalk/versions/1.7.2/package/" + photoURL(photo),
              import.meta.url,
            ),
          ),
        );
      }
    }
    assert.equal(photosForStop(edition, "My own meeting point"), undefined);
  }
  assert.equal(ids.size, 12);
  assert.equal(
    photosForStop(
      cities.find((e) => e.id === "laboca"),
      "Caminito",
    ),
    undefined,
  );
  assert.equal(photosForStop(undefined, ""), undefined);
});

test("edited legacy folios retain reverse walking legs and request times for new neighbours", async () => {
  const { changeStopOrder } = await import(
    "../apps/cove/foldwalk/versions/1.7.2/package/route.js"
  );
  const original = routeFor(cities.find((e) => e.id === "kyoto"));
  const swapped = changeStopOrder(original, 0, 1);
  assert.deepEqual(swapped.missing, [2]);
  assert.deepEqual(
    swapped.route.stops.map((s) => s.walk),
    [0, 6, null, 4],
  );
  assert.deepEqual(
    original.stops.map((s) => s.walk),
    [0, 6, 5, 4],
  );
  swapped.route.stops[2].walk = 8;
  assert.equal(checked(swapped.route).stops[2].walk, 8);
  assert.deepEqual(
    changeStopOrder(swapped.route, 1, 0).route.stops.map((s) => s.walk),
    [0, 6, 5, 4],
  );
  assert.deepEqual(changeStopOrder(original, 1, null).missing, [1]);
  const zeroLeg = structuredClone(original);
  zeroLeg.stops[1].walk = 0;
  assert.equal(changeStopOrder(zeroLeg, 1, 0).route.stops[1].walk, 0);
});

test("the three home-shelf choices in every Chinese and Japanese city have bilingual observation notes", () => {
  const featured = countries
    .filter((c) => ["China", "Japan"].includes(c.name[0]))
    .flatMap((c) => c.cities.flatMap((city) => city.routes.slice(0, 3)));
  assert.equal(featured.length, 60);
  for (const edition of featured) {
    for (const { note } of edition.stops) {
      assert.doesNotMatch(note[0], /away on the map|find the pin/i);
      assert.doesNotMatch(note[1], /图上直线距离/);
      assert.ok(note.every((text) => text.length >= 15 && text.length <= 100));
    }
  }
});
