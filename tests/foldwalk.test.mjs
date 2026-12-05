import assert from "node:assert/strict";
import test from "node:test";
import {
  checked,
  clock,
  emptyStop,
  schedule,
  stopItems,
  ticketDraft,
} from "../apps/cove/foldwalk/versions/1.1.0/package/route.js";
import {
  cities,
  routeFor,
  regions,
  artwork,
} from "../apps/cove/foldwalk/versions/1.1.0/package/cities.js";
import { trailPoints } from "../apps/cove/foldwalk/versions/1.1.0/package/trail.js";
import { useLanguage } from "../apps/cove/foldwalk/versions/1.1.0/package/i18n.js";
import { existsSync } from "node:fs";
test("each city has a printable plate and four bilingual, plottable stops", () => {
  assert.equal(cities.length, 12);
  assert.equal(
    new Set(cities.map((c) => c.region)).size,
    Object.keys(regions).length,
  );
  assert.equal(new Set(cities.map((c) => c.id)).size, 12);
  for (const language of ["en", "zh"]) {
    useLanguage(language);
    for (const city of cities) {
      const route = checked(routeFor(city));
      assert.ok(
        existsSync(
          new URL(
            "../apps/cove/foldwalk/versions/1.1.0/package/" + artwork(city),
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
