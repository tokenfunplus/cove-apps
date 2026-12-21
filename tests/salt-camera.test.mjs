import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { runInNewContext } from "node:vm";

const root = new URL("../apps/personal/salt-camera/versions/2.0.1/package/", import.meta.url);
const window = {};
for (const name of ["catalog", "history", "plates", "archive-codes"]) {
  runInNewContext(readFileSync(new URL(name + ".js", root), "utf8"), {
    window,
  });
}
const {
  SaltCatalog: { catalog },
  SaltHistory: prices,
  SaltPlates: plates,
  SaltReferences: references,
  SaltCodes: codes,
} = window;

test("each catalogue entry has a matching price record, a body and a real exposure", () => {
  assert.equal(prices.length, catalog.length);
  assert.equal(Object.keys(plates).length, catalog.length);
  const linked = [];
  for (const [i, price] of prices.entries()) {
    assert.equal(price.model, catalog[i].slice(0, 2).join(" "));
    assert.match(price.source, /^https?:\/\/\S+$/);
    assert.match(price.amount, /\d/);
    assert.match(price.market, /^[A-Z]{2}$/);
    assert.ok(price.kind);
    if (price.kind === "Price at release") assert.ok(price.year);
    for (const key of ["body", "sample"]) {
      const printed = plates[i].some((row) => row[5] === (key === "sample"));
      const source = references[i]?.[key];
      assert.notEqual(printed, Boolean(source), price.model + " / " + key);
      if (source) {
        assert.match(source[0], /^https:\/\//);
        assert.ok(source[1] && source[2]);
        linked.push([price.model, key]);
      }
    }
  }
  assert.deepEqual(linked, [
    ["Sony DSC-T1", "body"],
    ["Polaroid Model 95", "sample"],
    ["Sony Mavica FD5", "sample"],
  ]);
});

test("all packaged archive photographs carry individual attribution, source and license", () => {
  const files = new Set(),
    sources = new Set(),
    categories = [0, 0];
  for (const [
    name,
    author,
    license,
    source,
    terms,
    sample,
    title,
  ] of Object.values(plates).flat()) {
    assert.match(name, /^plate-[\w-]+\.jpg$/);
    const jpeg = readFileSync(new URL(name, root));
    assert.equal(jpeg.readUInt16BE(), 0xffd8, name);
    assert.ok(author.trim() && license.trim());
    assert.match(
      source,
      /^https:\/\/(?:commons\.wikimedia\.org\/wiki\/File:|www\.flickr\.com\/photos\/)/,
    );
    if (!source.includes("File:")) assert.ok(title);
    assert.ok(
      terms.startsWith("https://creativecommons.org/") ||
        (terms === source && license === "Attribution only"),
    );
    assert.equal(typeof sample, "boolean");
    categories[Number(sample)]++;
    assert.ok(!files.has(name) && !sources.has(source), name);
    files.add(name);
    sources.add(source);
  }
  assert.deepEqual(categories, [61, 64]);
  assert.deepEqual(
    files,
    new Set(readdirSync(root).filter((f) => f.startsWith("plate-"))),
  );
});

test("every price and source-only reference has its own complete QR matrix", () => {
  const urls = new Set([
    ...prices.map((p) => p.source),
    ...Object.values(references).flatMap((r) =>
      Object.values(r).map(([source]) => source),
    ),
  ]);
  assert.deepEqual(new Set(Object.keys(codes)), urls);
  for (const [size, packed] of Object.values(codes)) {
    assert.ok(size >= 29 && (size - 29) % 4 === 0);
    const bytes = Buffer.from(packed, "base64");
    assert.equal(bytes.length, Math.ceil((size * size) / 8));
    for (let i = 0; i < size * size; i++) {
      const y = Math.floor(i / size),
        x = i % size;
      if (x < 4 || y < 4 || x >= size - 4 || y >= size - 4)
        assert.equal(bytes[i >> 3] & (1 << (i & 7)), 0);
    }
  }
});

test("Salt Camera ships with the beta.28 camera contract and photo credits", () => {
  const manifest = JSON.parse(readFileSync(new URL("manifest.json", root)));
  const release = JSON.parse(readFileSync(new URL("../release.json", root)));
  assert.equal(manifest.version, "2.0.1");
  assert.equal(manifest.min_host_version, "0.1.0-beta.28");
  assert.equal(release.host_version, manifest.min_host_version);
  assert.ok(manifest.capabilities.includes("camera.capture"));
  assert.ok(manifest.capabilities.includes("local.embed"));
  assert.match(readFileSync(new URL("credits.txt", root), "utf8"), /https:\/\//);
});
