import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

const version = new URL("../apps/personal/pika-roll/versions/1.4.0/", import.meta.url);
const json = name => JSON.parse(readFileSync(new URL(name, version), "utf8"));

test("Pika Roll uses only the camera and voice permissions on Cove beta.27", () => {
  const manifest = json("package/manifest.json");
  const release = json("release.json");
  assert.equal(manifest.publisher, "personal");
  assert.equal(manifest.app, "pika-roll");
  assert.equal(manifest.version, "1.4.0");
  assert.equal(manifest.min_host_version, "0.1.0-beta.27");
  assert.equal(release.channel, "stable");
  assert.equal(release.host_version, manifest.min_host_version);
  assert.deepEqual(manifest.capabilities.toSorted(), ["camera.capture", "speech.speak"]);
});

test("Pika Roll starts with an empty local album", () => {
  const db = new DatabaseSync(":memory:");
  try {
    for (const step of json("package/cove-startup.json").steps) {
      db.exec("BEGIN");
      for (const { sql, args = [] } of step) db.prepare(sql).run(...args);
      db.exec("COMMIT");
    }
    assert.equal(db.prepare("SELECT count(*) AS n FROM pages").get().n, 0);
  } finally {
    db.close();
  }
});

test("Cove beta.27 has the SDK and capabilities needed by Pika Roll portraits", () => {
  const root = new URL("../contracts/0.1.0-beta.27/", import.meta.url);
  const read = name => JSON.parse(readFileSync(new URL(name, root), "utf8"));
  const contract = read("contract.json");
  assert.equal(contract.channel, "stable");
  assert.equal(contract.host_version, json("release.json").host_version);
  const [major, minor] = contract.sdk_version.split(".").map(Number);
  assert.ok(major > 1 || (major === 1 && minor >= 22));
  const supported = read("browser-app-manifest.schema.json").properties.capabilities.items.enum;
  for (const capability of json("package/manifest.json").capabilities) {
    assert.ok(supported.includes(capability), capability);
  }
});
