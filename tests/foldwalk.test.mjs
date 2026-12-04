import assert from "node:assert/strict";
import test from "node:test";
import {
  checked,
  clock,
  emptyStop,
  localExample,
  schedule,
  stopItems,
  ticketDraft,
} from "../apps/cove/foldwalk/versions/1.0.0/package/route.js";
test("the English sample waits for its fixed booking and flags late edits", () => {
  const trip = localExample(),
    rows = schedule(trip);
  assert.equal(trip.title, "Suzhou Creek to the Bund");
  assert.equal(rows.at(-1).wait, 15);
  trip.stops[0].stay += 35;
  assert.equal(schedule(trip).at(-1).late, 20);
  assert.equal(trip.stops.at(-1).at, "15:30");
});
test("only selected stop records are needed to render an old card", () => {
  const trip = localExample(),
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
  const trip = localExample();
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
