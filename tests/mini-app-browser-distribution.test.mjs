import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cp, mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  assertStableReleases,
  assertSignerContinuity,
  buildPackageArchive,
  browserDistribution,
} from "../scripts/browser-app-distribution.mjs";
import {
  assertImmutableStableContracts,
  assertPublishedBaseline,
  checkPublishedBaseline,
} from "../scripts/check-published-baseline.mjs";
import { packageBlobPath } from "../scripts/blob-store.mjs";
import { archiveResources } from "../scripts/zip-manifest.mjs";
import { publishBrowserApps } from "../scripts/publish-browser-apps.mjs";
import {
  localDate,
  deferredDate,
  normalizeEntry,
  reference,
} from "../apps/bookshelf/reading-inbox/versions/2.1.0/package/rules.js";

const project = new URL("../", import.meta.url);
const migration = new URL("catalog/migration-baseline.json", project);
const migrationBaseline = JSON.parse(await readFile(migration, "utf8"));

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), "cove-apps-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const paths = new Set(["contracts", "apps/examples/pocket-tarot"]);
  for (const { manifest: { publisher, app, version } } of migrationBaseline.releases) {
    const appRoot = `apps/${publisher}/${app}`;
    paths.add(`${appRoot}/package.json`);
    paths.add(`${appRoot}/versions/${version}`);
    paths.add(`releases/${publisher}/${app}/${version}.coveapp`);
  }
  for (const path of paths)
    await cp(new URL(path, project), join(root, path), { recursive: true, filter: (source) => !source.endsWith("/.DS_Store") });
  await cp(migration, join(root, "catalog/migration-baseline.json"));
  await cp(migration, join(root, "catalog/browser-app-index.json"));
  return root;
}

test("the public catalog preserves migration releases and matches every browser App archive", async () => {
  const releases = await browserDistribution();
  assertPublishedBaseline(migrationBaseline, { format: migrationBaseline.format, releases });
  for (const release of releases) {
    const { publisher, app, version } = release.manifest;
    assert.equal(release.download_url, `/apps/${publisher}/${app}/${version}.coveapp`);
    if (release.package_blob_path) {
      assert.equal(release.package_blob_path, packageBlobPath(release.manifest, release.digest));
    } else {
      const archive = await readFile(new URL(`releases/${publisher}/${app}/${version}.coveapp`, project));
      assert.equal(createHash("sha256").update(archive).digest("hex"), release.digest);
      assert.equal(archive.length, release.bytes);
    }
  }
});

test("Finder metadata does not block listing App source folders", async (t) => {
  const root = await fixture(t);
  await writeFile(join(root, "apps", ".DS_Store"), "Finder metadata");
  assert.deepEqual(await browserDistribution({ root }), migrationBaseline.releases);
});

test("unlisting and relisting keep immutable releases in the catalog", async (t) => {
  const root = await fixture(t);
  const indexPath = join(root, "catalog/browser-app-index.json");
  const source = join(root, "catalog/unlisted-releases.json");
  const key = "cove/japanese-review-book/2.1.0";
  const unlisted = { ...migrationBaseline, unlisted_releases: [key] };
  await writeFile(source, JSON.stringify([key]));
  await assert.rejects(browserDistribution({ root }), /Catalog differs/);
  await browserDistribution({ root, mode: "catalog" });
  assert.deepEqual(JSON.parse(await readFile(indexPath, "utf8")), unlisted);
  assert.deepEqual(await browserDistribution({ root }), migrationBaseline.releases);

  for (const invalid of [{}, [key, key], [null], ["cove/japanese-review-book/9.9.9"]]) {
    await writeFile(source, JSON.stringify(invalid));
    await assert.rejects(browserDistribution({ root, mode: "catalog" }), /unlisted release/);
    assert.deepEqual(JSON.parse(await readFile(indexPath, "utf8")), unlisted);
  }
  await writeFile(source, "[]");
  await browserDistribution({ root, mode: "catalog" });
  assert.deepEqual(JSON.parse(await readFile(indexPath, "utf8")), migrationBaseline);
});

test("category changes regenerate the catalog without changing any release", async (t) => {
  const root = await fixture(t);
  const indexPath = join(root, "catalog/browser-app-index.json");
  const source = join(root, "catalog/app-categories.json");
  const classification = {
    groups: [
      { id: "education", label: "Education", topics: [{ id: "languages", label: "Languages" }] },
      { id: "reference", label: "Reference", topics: [{ id: "dictionaries", label: "Dictionaries" }] },
    ],
    assignments: { "cove/japanese-review-book": ["languages", "dictionaries"] },
  };
  await writeFile(source, JSON.stringify(classification));
  await assert.rejects(browserDistribution({ root }), /Catalog differs/);
  const releases = await browserDistribution({ root, mode: "catalog" });
  assert.deepEqual(releases, migrationBaseline.releases);
  assert.deepEqual(JSON.parse(await readFile(indexPath, "utf8")), { ...migrationBaseline, classification });
  await browserDistribution({ root });

  for (const assignments of [
    { "cove/japanese-review-book": ["education"] },
    { "cove/japanese-review-book": ["languages", "languages"] },
    { "examples/pocket-tarot": ["languages"] },
  ]) {
    await writeFile(source, JSON.stringify({ ...classification, assignments }));
    await assert.rejects(browserDistribution({ root, mode: "catalog" }), /App category topic|unpublished App/);
  }
  assert.deepEqual(JSON.parse(await readFile(indexPath, "utf8")), { ...migrationBaseline, classification });
});

test("a published source, archive, or metadata change needs a new version", async (t) => {
  const root = await fixture(t);
  const source = join(root, "apps/cove/japanese-review-book/versions/2.1.0/package/index.html");
  const originalSource = await readFile(source);
  await writeFile(source, Buffer.concat([originalSource, Buffer.from("changed")]));
  await assert.rejects(browserDistribution({ root }), /Archive resource differs/);
  await writeFile(source, originalSource);

  const archive = join(root, "releases/bookshelf/reading-inbox/2.0.0.coveapp");
  const originalArchive = await readFile(archive);
  await writeFile(archive, Buffer.concat([originalArchive, Buffer.from("changed")]));
  await assert.rejects(browserDistribution({ root }), /ZIP/);
  await writeFile(archive, originalArchive);

  const metadata = join(root, "apps/bookshelf/reading-inbox/versions/2.0.0/release.json");
  const originalMetadata = await readFile(metadata);
  const edited = JSON.parse(originalMetadata);
  edited.category = "Changed";
  await writeFile(metadata, JSON.stringify(edited));
  await assert.rejects(browserDistribution({ root }), /immutable/);
});

test("the archive's embedded manifest must match its indexed App", async (t) => {
  const root = await fixture(t);
  const wrongArchive = await readFile(join(root, "releases/cove/japanese-review-book/2.0.0.coveapp"));
  await writeFile(join(root, "releases/bookshelf/reading-inbox/2.0.0.coveapp"), wrongArchive);
  await assert.rejects(browserDistribution({ root }), /Archive resources differ/);
});

test("public manifest fields meet the website catalog contract", async (t) => {
  const root = await fixture(t);
  const path = join(root, "apps/bookshelf/reading-inbox/versions/2.1.0/package/manifest.json");
  const original = await readFile(path);
  for (const change of [
    (manifest) => { delete manifest.description; },
    (manifest) => { manifest.name = " "; },
    (manifest) => { delete manifest.capabilities; },
  ]) {
    const manifest = JSON.parse(original);
    change(manifest);
    await writeFile(path, JSON.stringify(manifest));
    await assert.rejects(browserDistribution({ root }), /Invalid public App manifest/);
  }
});

test("website archive and catalog size limits are enforced before publication", async (t) => {
  const root = await fixture(t);
  const archive = join(root, "releases/bookshelf/reading-inbox/2.0.0.coveapp");
  const originalArchive = await readFile(archive);
  await writeFile(archive, Buffer.concat([
    originalArchive,
    Buffer.alloc(32 * 1024 * 1024 + 1 - originalArchive.length),
  ]));
  await assert.rejects(browserDistribution({ root }), /32 MiB archive limit/);
  await writeFile(archive, originalArchive);

  const index = join(root, "catalog/browser-app-index.json");
  const originalIndex = await readFile(index);
  await writeFile(index, Buffer.concat([originalIndex, Buffer.alloc(32 * 1024 * 1024, 0x20)]));
  await assert.rejects(browserDistribution({ root }), /32 MiB limit/);
});

test("a generated catalog over the website limit is rejected before publishing", {
  skip: !process.env.COVEAPP_CLI,
}, async (t) => {
  const root = await fixture(t);
  const versions = join(root, "apps/bookshelf/reading-inbox/versions");
  await cp(join(versions, "2.1.0"), join(versions, "2.2.0"), { recursive: true });
  const manifestPath = join(versions, "2.2.0/package/manifest.json");
  const manifest = JSON.parse(await readFile(manifestPath));
  manifest.version = "2.2.0";
  await writeFile(manifestPath, JSON.stringify(manifest));
  const metadataPath = join(versions, "2.2.0/release.json");
  const metadata = JSON.parse(await readFile(metadataPath));
  metadata.features = ["x".repeat(32 * 1024 * 1024)];
  await writeFile(metadataPath, JSON.stringify(metadata));
  await assert.rejects(browserDistribution({ root, mode: "build", cli: process.env.COVEAPP_CLI }), /32 MiB limit/);
  await assert.rejects(stat(join(root, "releases/bookshelf/reading-inbox/2.2.0.coveapp")), { code: "ENOENT" });
});

test("the published baseline keeps old versions immutable while allowing additions", async () => {
  const old = { format: "cove.browser-app/1", releases: await browserDistribution() };
  const next = { ...old, releases: [...old.releases, {
    ...old.releases[0], manifest: { ...old.releases[0].manifest, version: "2.2.0" },
  }] };
  assert.doesNotThrow(() => assertPublishedBaseline(old, next));
  const changed = structuredClone(next);
  changed.releases[0].digest = "0".repeat(64);
  assert.throws(() => assertPublishedBaseline(old, changed), /changed or disappeared/);
  assert.throws(() => assertPublishedBaseline(old, {
    ...old, releases: old.releases.slice(1),
  }), /changed or disappeared/);
});

test("stable author-kit snapshots are immutable while preview pins can advance", () => {
  const old = new Map([
    ["contracts/0.1.0-beta.15/contract.json", "stable-snapshot"],
    ["contracts/preview/contract.json", "preview-snapshot"],
  ]);
  assert.doesNotThrow(() => assertImmutableStableContracts(old, new Map([
    ["contracts/0.1.0-beta.15/contract.json", "stable-snapshot"],
    ["contracts/preview/contract.json", "later-preview-snapshot"],
  ])));
  assert.throws(() => assertImmutableStableContracts(old, new Map([
    ["contracts/0.1.0-beta.15/contract.json", "changed"],
  ])), /stable author kit changed/);
});

test("first migration and an all-zero push base still enforce the fixed release baseline", async (t) => {
  const root = await fixture(t);
  const git = (...args) => spawnSync("git", args, { cwd: root, encoding: "utf8" });
  assert.equal(git("init", "-q").status, 0);
  assert.equal(git("config", "user.name", "Review Test").status, 0);
  assert.equal(git("config", "user.email", "review@example.invalid").status, 0);
  await writeFile(join(root, "initial.txt"), "Initial commit\n");
  assert.equal(git("add", "initial.txt").status, 0);
  assert.equal(git("commit", "-qm", "Initial commit").status, 0);
  assert.equal(await checkPublishedBaseline({ root, ref: "HEAD" }), false);
  assert.equal(await checkPublishedBaseline({ root, ref: "0".repeat(40) }), false);
  assert.equal(await checkPublishedBaseline({ root, ref: "0".repeat(64) }), false);
  const indexPath = join(root, "catalog/browser-app-index.json");
  const original = await readFile(indexPath);
  const changed = JSON.parse(original);
  changed.releases[0].digest = "0".repeat(64);
  await writeFile(indexPath, JSON.stringify(changed) + "\n");
  await assert.rejects(checkPublishedBaseline({ root, ref: "HEAD" }), /changed or disappeared/);
  await writeFile(indexPath, original);
  for (const host of ["0.1.0-beta.15", "0.1.0-beta.16"]) {
    const schemaPath = join(root, "contracts", host, "browser-app-manifest.schema.json");
    const schema = await readFile(schemaPath);
    const changedSchema = Buffer.concat([schema, Buffer.from(" ")]);
    await writeFile(schemaPath, changedSchema);
    const contractPath = join(root, "contracts", host, "contract.json");
    const originalContract = await readFile(contractPath);
    const contract = JSON.parse(originalContract);
    contract.files["browser-app-manifest.schema.json"] = createHash("sha256").update(changedSchema).digest("hex");
    await writeFile(contractPath, JSON.stringify(contract) + "\n");
    await assert.rejects(checkPublishedBaseline({ root, ref: "HEAD" }), /fixed stable author kit changed/);
    await writeFile(schemaPath, schema);
    await writeFile(contractPath, originalContract);
  }
  const migration = join(root, "catalog/migration-baseline.json");
  await writeFile(migration, Buffer.concat([await readFile(migration), Buffer.from(" ")]));
  await assert.rejects(checkPublishedBaseline({ root, ref: "HEAD" }), /fixed browser App migration baseline changed/);
});

test("a later stable version may coexist with published stable history", async () => {
  const releases = await browserDistribution();
  const current = releases.find((release) => release.manifest.app === "reading-inbox" && release.channel === "stable");
  assert.doesNotThrow(() => assertStableReleases([
    ...releases,
    { ...current, manifest: { ...current.manifest, version: "2.2.0" } },
  ]));
  assert.throws(() => assertStableReleases(releases.filter((release) =>
    release.manifest.app !== "reading-inbox" || release.channel !== "stable")), /at least one stable/);
});

test("signed versions keep one signer and cannot return to unsigned updates", () => {
  const app = { publisher: "bookshelf", app: "reading-inbox" };
  assert.doesNotThrow(() => assertSignerContinuity([
    { ...app, version: "2.0.0", signer: null },
    { ...app, version: "2.1.0", signer: "key-a" },
    { ...app, version: "2.2.0", signer: "key-a" },
  ]));
  assert.throws(() => assertSignerContinuity([
    { ...app, version: "2.1.0", signer: "key-a" },
    { ...app, version: "2.2.0", signer: "key-b" },
  ]), /same public key/);
  assert.throws(() => assertSignerContinuity([
    { ...app, version: "2.1.0", signer: "key-a" },
    { ...app, version: "2.2.0", signer: null },
  ]), /later unsigned/);
});

test("the beta.15 previous host cannot publish a signed update", async (t) => {
  const root = await fixture(t);
  const base = join(root, "apps/bookshelf/reading-inbox/versions");
  await cp(join(base, "2.0.0"), join(base, "2.2.0"), { recursive: true });
  const manifestPath = join(base, "2.2.0/package/manifest.json");
  const manifest = JSON.parse(await readFile(manifestPath));
  manifest.version = "2.2.0";
  await writeFile(manifestPath, JSON.stringify(manifest) + "\n");
  const metadataPath = join(base, "2.2.0/release.json");
  const metadata = JSON.parse(await readFile(metadataPath));
  metadata.signing = "ed25519";
  await writeFile(metadataPath, JSON.stringify(metadata) + "\n");
  await assert.rejects(browserDistribution({ root }), /does not support signed App updates/);
});

test("a release build requires a CLI mapping for each versioned Cove host", async (t) => {
  const root = await fixture(t);
  await assert.rejects(browserDistribution({ root, mode: "build", hostClis: {} }), /compatible Cove CLI/);
  assert.equal((await browserDistribution({ root })).length, 4);
});

test("the Cove CLI can add a new stable without changing old archives", {
  skip: !process.env.COVEAPP_CLI,
}, async (t) => {
  const root = await fixture(t);
  const old = await browserDistribution({ root });
  const base = join(root, "apps/bookshelf/reading-inbox/versions");
  await cp(join(base, "2.1.0"), join(base, "2.2.0"), { recursive: true });
  const manifestPath = join(base, "2.2.0/package/manifest.json");
  const manifest = JSON.parse(await readFile(manifestPath));
  manifest.version = "2.2.0";
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  const result = await browserDistribution({
    root, mode: "build",
    hostClis: {
      "0.1.0-beta.15": process.env.COVEAPP_CLI,
      "0.1.0-beta.16": process.env.COVEAPP_CLI,
    },
  });
  assert.equal(result.length, 5);
  assert.deepEqual(result.filter((release) => release.manifest.version !== "2.2.0"), old);
  const added = result.find((release) => release.manifest.app === "reading-inbox" &&
    release.manifest.version === "2.2.0");
  assert.equal(added.package_blob_path,
    `mini-app-packages/bookshelf/reading-inbox/2.2.0/${added.digest}/2.2.0.coveapp`);
  const rebuilt = await buildPackageArchive({ root, release: added, cli: process.env.COVEAPP_CLI });
  assert.equal(createHash("sha256").update(rebuilt).digest("hex"), added.digest);
  assert.equal(result.filter((release) => release.manifest.app === "reading-inbox" &&
    release.channel === "stable").length, 2);
  await rm(join(root, "releases/bookshelf/reading-inbox/2.2.0.coveapp"));
  assert.equal((await browserDistribution({ root })).length, 5);
  assert.equal((await browserDistribution({ root, mode: "catalog" })).length, 5);
});

test("signed releases use an external key and can resume from a matching archive", {
  skip: !process.env.COVEAPP_CLI,
}, async (t) => {
  const root = await fixture(t);
  const keyDirectory = await mkdtemp(join(tmpdir(), "cove-apps-signing-test-"));
  t.after(() => rm(keyDirectory, { recursive: true, force: true }));
  const key = join(keyDirectory, "private-key");
  const cli = process.env.COVEAPP_CLI;
  assert.equal(spawnSync(cli, ["keygen", key]).status, 0);
  const versions = join(root, "apps/bookshelf/reading-inbox/versions");
  await cp(join(versions, "2.1.0"), join(versions, "2.2.0"), { recursive: true });
  const firstSource = join(versions, "2.2.0/package");
  const firstManifest = JSON.parse(await readFile(join(firstSource, "manifest.json")));
  firstManifest.version = "2.2.0";
  await writeFile(join(firstSource, "manifest.json"), JSON.stringify(firstManifest) + "\n");
  const metadata = JSON.parse(await readFile(join(versions, "2.2.0/release.json")));
  metadata.signing = "ed25519";
  await writeFile(join(versions, "2.2.0/release.json"), JSON.stringify(metadata) + "\n");
  const firstArchive = join(root, "releases/bookshelf/reading-inbox/2.2.0.coveapp");
  assert.equal(spawnSync(cli, ["sign", firstSource, key, firstArchive]).status, 0);
  const first = await browserDistribution({ root, mode: "build", cli, signingKey: key });
  assert.equal(first.length, 5);
  assert.ok(archiveResources(await readFile(firstArchive)).has("signature.json"));
  assert.equal(createHash("sha256").update(await buildPackageArchive({ root,
    release: first.find((release) => release.manifest.version === "2.2.0"),
    cli, signingKey: key,
  })).digest("hex"), first.find((release) => release.manifest.version === "2.2.0").digest);

  const signedRelease = first.find((release) => release.manifest.version === "2.2.0");
  const signedBytes = await readFile(firstArchive);
  const stored = new Map([[signedRelease.package_blob_path, signedBytes]]);
  const blobClient = {
    list: async () => ({ blobs: [...stored].map(([pathname, bytes]) =>
      ({ pathname, size: bytes.length })), hasMore: false }),
    get: async (pathname) => {
      const bytes = stored.get(pathname);
      return bytes ? { statusCode: 200, stream: new Response(bytes).body } : null;
    },
    put: async () => { throw new Error("The signed package was already uploaded."); },
  };
  await rm(firstArchive);
  const publish = { root, all: true, token: "test", blobClient,
    buildArchive: async () => { throw new Error("CI must not need the signing key."); } };
  assert.deepEqual(await publishBrowserApps(publish), ["bookshelf/reading-inbox/2.2.0"]);
  const corrupt = Buffer.from(signedBytes);
  corrupt[corrupt.length - 1] ^= 1;
  stored.set(signedRelease.package_blob_path, corrupt);
  await assert.rejects(publishBrowserApps(publish), /Stored archive differs/);
  stored.set(signedRelease.package_blob_path, signedBytes);

  await cp(join(versions, "2.2.0"), join(versions, "2.3.0"), { recursive: true });
  const secondManifestPath = join(versions, "2.3.0/package/manifest.json");
  const secondManifest = JSON.parse(await readFile(secondManifestPath));
  secondManifest.version = "2.3.0";
  await writeFile(secondManifestPath, JSON.stringify(secondManifest) + "\n");
  const second = await browserDistribution({ root, mode: "build", cli, signingKey: key });
  assert.equal(second.length, 6);
  assert.ok(archiveResources(await readFile(join(root, "releases/bookshelf/reading-inbox/2.3.0.coveapp"))).has("signature.json"));
  assert.equal((await browserDistribution({ root })).length, 6);
});

test("two Apps can publish signed previews with separate persistent keys", {
  skip: !process.env.COVEAPP_CLI,
}, async (t) => {
  const root = await fixture(t);
  const keyDirectory = await mkdtemp(join(tmpdir(), "cove-apps-multiple-keys-test-"));
  t.after(() => rm(keyDirectory, { recursive: true, force: true }));
  const cli = process.env.COVEAPP_CLI;
  const apps = [
    ["cove", "japanese-review-book"],
    ["bookshelf", "reading-inbox"],
  ];
  const keys = {};
  for (const [publisher, app] of apps) {
    const key = join(keyDirectory, `${publisher}-${app}.key`);
    assert.equal(spawnSync(cli, ["keygen", key]).status, 0);
    keys[`${publisher}/${app}`] = key;
  }
  async function addPreview(publisher, app, from, to) {
    const versions = join(root, "apps", publisher, app, "versions");
    await cp(join(versions, from), join(versions, to), { recursive: true });
    const manifestPath = join(versions, to, "package/manifest.json");
    const manifest = JSON.parse(await readFile(manifestPath));
    manifest.version = to;
    await writeFile(manifestPath, JSON.stringify(manifest) + "\n");
    const metadataPath = join(versions, to, "release.json");
    const metadata = JSON.parse(await readFile(metadataPath));
    metadata.channel = "preview";
    metadata.host_version = null;
    metadata.signing = "ed25519";
    await writeFile(metadataPath, JSON.stringify(metadata) + "\n");
  }
  async function signer(publisher, app, version) {
    const archive = await readFile(join(root, "releases", publisher, app, `${version}.coveapp`));
    return JSON.parse(archiveResources(archive).get("signature.json")).publicKey;
  }
  for (const [publisher, app] of apps) await addPreview(publisher, app, "2.1.0", "2.2.0");
  assert.equal((await browserDistribution({ root, mode: "build", cli, signingKeys: keys })).length, 6);
  const firstKeys = await Promise.all(apps.map(([publisher, app]) => signer(publisher, app, "2.2.0")));
  assert.notEqual(firstKeys[0], firstKeys[1]);
  for (const [publisher, app] of apps) await addPreview(publisher, app, "2.2.0", "2.3.0");
  assert.equal((await browserDistribution({ root, mode: "build", cli, signingKeys: keys })).length, 8);
  for (let index = 0; index < apps.length; index++) {
    const [publisher, app] = apps[index];
    assert.equal(await signer(publisher, app, "2.3.0"), firstKeys[index]);
  }
});

test("a failed build leaves no orphan archive and can be retried", {
  skip: !process.env.COVEAPP_CLI,
}, async (t) => {
  const root = await fixture(t);
  const manifestPath = join(root, "apps/examples/pocket-tarot/versions/0.1.0/package/manifest.json");
  const manifest = JSON.parse(await readFile(manifestPath));
  manifest.description = "A preview-only test App.";
  await writeFile(manifestPath, JSON.stringify(manifest));
  const metadata = join(root, "apps/examples/pocket-tarot/versions/0.1.0/release.json");
  await writeFile(metadata, JSON.stringify({
    channel: "preview", host_version: null, category: "Examples", artwork: "book",
    features: [], sections: [],
  }) + "\n");
  await assert.rejects(browserDistribution({ root, mode: "build", cli: process.env.COVEAPP_CLI }),
    /at least one stable/);
  await assert.rejects(stat(join(root, "releases/examples/pocket-tarot/0.1.0.coveapp")),
    { code: "ENOENT" });
  await rm(metadata);
  assert.equal((await browserDistribution({ root, mode: "build", cli: process.env.COVEAPP_CLI })).length, 4);
});

test("Reading Inbox schedules local days and rejects unsafe saved references", () => {
  const now = new Date(2026, 0, 30, 23, 55);
  assert.equal(deferredDate(0, now), "2026-02-01");
  assert.equal(deferredDate(1, now), "2026-02-06");
  assert.equal(deferredDate(7, now), "2026-02-06");
  assert.equal(localDate(0, now), "2026-01-30");
  assert.deepEqual(normalizeEntry({
    title: "  An essay  ", note: "  Note  ", url: "https://example.com/essay",
  }), { title: "An essay", note: "Note", url: "https://example.com/essay" });
  assert.equal(reference({ title: "Essay", url: "https://example.com", note: "Note" }),
    "Essay\n\nhttps://example.com\n\nNote");
  for (const input of [
    { title: "" },
    { title: "x", url: "javascript:alert(1)" },
    { title: "x", url: "https://user:secret@example.com" },
    { title: "x", note: [] },
    { title: "x".repeat(181) },
  ]) assert.throws(() => normalizeEntry(input));
});
