import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const path = new URL("../apps/cove/hourwire/versions/0.6.1/package/cities.js", import.meta.url);
const source = readFileSync(path, "utf8");
function catalog() {
  const context = vm.createContext({});
  vm.runInContext(source, context, { filename: "cities.js" });
  return context.HourCities;
}

const { list, get, search, local } = catalog();
const ids = (query, limit) => Array.from(search(query, limit), city => city.id);

test("Hourwire cities use stable unique IDs, valid zones and bounded coordinates", () => {
  assert.ok(list.length > 300);
  for (const city of list) {
    const { id, en, zh, lat, lon, country, countryZh, zone } = city;
    assert.equal(get(id), city);
    assert.match(id, /^[a-z0-9-]+$/);
    assert.ok(en && zh && country && countryZh);
    assert.ok(Math.abs(lat) <= 90 && Math.abs(lon) <= 180);
    assert.ok(new Intl.DateTimeFormat("en", { timeZone: zone }));
    assert.ok(ids(en).includes(id), en);
    assert.ok(ids(zh).includes(id), zh);
  }
  assert.equal(get("constructor"), undefined);
  assert.equal(get("not-a-city"), undefined);
});

test("Search prioritizes exact names and aliases in both languages", () => {
  for (const [q, id] of [
    ["NYC", "new-york"], ["  San   Fra ", "san-francisco"], ["SF", "san-francisco"],
    ["SFO", "san-francisco"], ["LA", "los-angeles"], ["\u7ebd\u7ea6", "new-york"],
    ["\u4e0a\u6d77\u5e02", "shanghai"], ["\u6771\u4eac", "tokyo"], ["B\u011bij\u012bng", "beijing"],
    ["Xi'An", "xian"], ["Sao Paulo", "sao-paulo"], ["H\u00e0 N\u1ed9i", "hanoi"],
    ["Bangalore", "bengaluru"], ["UTC", "utc"], ["London Canada", "london-on"]
  ]) assert.equal(ids(q)[0], id, q);
  assert.equal(ids("India")[0], "new-delhi");
  assert.equal(ids("unlisted-imaginary-city").length, 0);
  assert.deepEqual(ids("", 3), ["new-york", "london", "tokyo"]);
  assert.deepEqual(ids("   ", 0), []);
  assert.equal(ids("a", 3).length, 3);
});

test("Matching city names are distinguished by region and zone", () => {
  const londons = search("London");
  assert.deepEqual(ids("London"), ["london", "london-on"]);
  assert.notEqual(londons[0].zone, londons[1].zone);
  assert.notEqual(londons[0].country, londons[1].country);
  assert.notEqual(londons[0].countryZh, londons[1].countryZh);
  assert.deepEqual(ids("San Jose"), ["san-jose", "san-jose-cr"]);
  assert.deepEqual(ids("Cambridge"), ["cambridge", "cambridge-ma"]);
});

test("Device zone selection avoids guessing a city and survives a fresh context", () => {
  const fresh = catalog();
  for (const zone of ["Asia/Shanghai", "America/New_York", "Pacific/Pago_Pago", "Etc/GMT+8"]) {
    const city = local(zone);
    assert.equal(city.zone, zone);
    assert.equal(city.en, zone);
    assert.equal(city.id, "zone:" + zone);
    assert.equal(fresh.get(city.id).zone, zone);
    assert.ok(Math.abs(city.lat) <= 90 && Math.abs(city.lon) <= 180);
  }
  assert.equal(local("Asia/Katmandu").id, "kathmandu");
  assert.equal(local("Asia/Singapore").id, "singapore");
  assert.equal(local("Not/AZone").id, "utc");
  assert.equal(local("Etc/GMT+8").lon, -120);
  assert.equal(get("zone:Not/AZone"), undefined);
  assert.equal(fresh.get("zone:Australia/Darwin").id, "zone:Australia/Darwin");
});
