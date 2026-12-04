import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import webp from "webp-wasm";
import { packageBlobPath } from "../scripts/blob-store.mjs";
import { addedBlobReleaseKeys } from "../scripts/publication-baseline.mjs";
import { publishBrowserApps } from "../scripts/publish-browser-apps.mjs";
import { uploadBrowserAppMedia } from "../scripts/publish-browser-app-media.mjs";
import { validateMediaIndex } from "../scripts/browser-app-media.mjs";
import { verifyBrowserAppMedia } from "../scripts/verify-browser-app-media.mjs";
import { webpDimensions } from "../scripts/webp.mjs";

const project = new URL("../", import.meta.url);
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
function validWebp(width, height) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let index = 0; index < data.length; index += 4) {
    data[index] = 10;
    data[index + 1] = 20;
    data[index + 2] = 30;
    data[index + 3] = 255;
  }
  return webp.encode({ data, width, height }, {});
}
function incompleteWebp(width, height) {
  const bytes = Buffer.alloc(30);
  bytes.write("RIFF", 0); bytes.writeUInt32LE(22, 4); bytes.write("WEBP", 8);
  bytes.write("VP8X", 12); bytes.writeUInt32LE(10, 16);
  bytes.writeUIntLE(width - 1, 24, 3);
  bytes.writeUIntLE(height - 1, 27, 3);
  return bytes;
}

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), "cove-blob-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await import("node:fs/promises").then(({ mkdir }) => mkdir(join(root, "catalog")));
  return root;
}

test("new private package paths are deterministic and old releases stay unchanged", () => {
  const bytes = Buffer.from("PKtest");
  const release = {
    manifest: { publisher: "reading-room", app: "furi-reader", version: "1.3.0" },
    digest: digest(bytes), bytes: bytes.length,
  };
  release.package_blob_path = packageBlobPath(release.manifest, release.digest);
  assert.equal(release.package_blob_path,
    `mini-app-packages/reading-room/furi-reader/1.3.0/${release.digest}/1.3.0.coveapp`);
  const old = { format: "cove.browser-app/1", releases: [] };
  assert.deepEqual(addedBlobReleaseKeys({ ...old, releases: [release] }, old),
    ["reading-room/furi-reader/1.3.0"]);
  assert.throws(() => addedBlobReleaseKeys({ ...old, releases: [{ ...release, digest: "0".repeat(64) }] },
    { ...old, releases: [release] }), /changed/);
});

test("private package publication verifies uploaded bytes and safely retries", async (t) => {
  const root = await fixture(t);
  const bytes = Buffer.from("PKdeterministic-archive");
  const release = {
    manifest: { publisher: "reading-room", app: "furi-reader", version: "1.3.0" },
    digest: digest(bytes), bytes: bytes.length,
  };
  release.package_blob_path = packageBlobPath(release.manifest, release.digest);
  await writeFile(join(root, "catalog/browser-app-index.json"), JSON.stringify({
    format: "cove.browser-app/1", releases: [release],
  }));
  const stored = new Map();
  let writes = 0;
  const blobClient = {
    list: async (options) => {
      assert.equal(options.prefix, "mini-app-packages/");
      assert.equal(options.limit, 1000);
      return { blobs: [...stored].map(([pathname, value]) => ({ pathname, size: value.length })), hasMore: false };
    },
    get: async (path, options) => {
      assert.equal(options.access, "private");
      const value = stored.get(path);
      return value ? { statusCode: 200, stream: new Response(value).body } : null;
    },
    put: async (path, value, options) => {
      assert.equal(options.access, "private");
      assert.equal(options.allowOverwrite, false);
      assert.equal(options.addRandomSuffix, false);
      writes++;
      stored.set(path, Buffer.from(value));
      return { pathname: path };
    },
  };
  const options = { root, all: true, token: "test", blobClient, buildArchive: async () => bytes };
  assert.deepEqual(await publishBrowserApps(options), ["reading-room/furi-reader/1.3.0"]);
  assert.deepEqual(await publishBrowserApps(options), ["reading-room/furi-reader/1.3.0"]);
  assert.equal(writes, 1);
  stored.set(release.package_blob_path, Buffer.from("corrupted"));
  await assert.rejects(publishBrowserApps(options), /differs from catalog/);
});

test("a later push repairs an unpublished earlier package before website sync", async (t) => {
  const root = await fixture(t);
  const firstBytes = Buffer.from("PKfirst-archive");
  const secondBytes = Buffer.from("PKsecond-archive");
  const release = (version, bytes) => {
    const entry = {
      manifest: { publisher: "example", app: "reader", version },
      digest: digest(bytes), bytes: bytes.length,
    };
    entry.package_blob_path = packageBlobPath(entry.manifest, entry.digest);
    return entry;
  };
  const first = release("1.0.0", firstBytes);
  const second = release("1.1.0", secondBytes);
  const catalogPath = join(root, "catalog/browser-app-index.json");
  await writeFile(catalogPath, JSON.stringify({ format: "cove.browser-app/1", releases: [first] }));
  execFileSync("git", ["init", "-q"], { cwd: root });
  execFileSync("git", ["add", "catalog/browser-app-index.json"], { cwd: root });
  execFileSync("git", ["-c", "user.name=Test", "-c", "user.email=test@example.com",
    "commit", "-qm", "First release"], { cwd: root });
  const firstRef = execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
  await writeFile(catalogPath, JSON.stringify({ format: "cove.browser-app/1", releases: [first, second] }));

  const stored = new Map();
  const writes = [];
  const blobClient = {
    list: async ({ prefix, cursor, limit }) => {
      assert.equal(prefix, "mini-app-packages/");
      assert.equal(limit, 1000);
      if (!cursor) return { blobs: [], hasMore: true, cursor: "next" };
      assert.equal(cursor, "next");
      return { blobs: [...stored].map(([pathname, bytes]) => ({ pathname, size: bytes.length })), hasMore: false };
    },
    get: async (pathname) => {
      const bytes = stored.get(pathname);
      return bytes ? { statusCode: 200, stream: new Response(bytes).body } : null;
    },
    put: async (pathname, bytes) => {
      if (stored.has(pathname)) throw new Error("Blob already exists");
      stored.set(pathname, Buffer.from(bytes));
      writes.push(pathname);
      return { pathname };
    },
  };
  const buildArchive = async ({ release: entry }) => entry.digest === first.digest ? firstBytes : secondBytes;
  const laterPush = { root, baselineRef: firstRef, token: "test", blobClient, buildArchive };
  assert.deepEqual(await publishBrowserApps(laterPush), [
    "example/reader/1.0.0", "example/reader/1.1.0",
  ]);
  assert.deepEqual(writes, [first.package_blob_path, second.package_blob_path]);

  assert.deepEqual(await publishBrowserApps({ ...laterPush, buildArchive: async ({ release: entry }) => {
    if (entry.manifest.version === "1.0.0") throw new Error("Old package was rebuilt");
    return secondBytes;
  } }), ["example/reader/1.1.0"]);
  assert.equal(writes.length, 2);

  // The earlier push can finish late without changing the later package.
  await writeFile(catalogPath, JSON.stringify({ format: "cove.browser-app/1", releases: [first] }));
  assert.deepEqual(await publishBrowserApps({ root, baselineRef: "0".repeat(64), token: "test",
    blobClient, buildArchive }), ["example/reader/1.0.0"]);
  assert.equal(writes.length, 2);
});

test("concurrent uploads of the same immutable package accept a verified winner", async (t) => {
  const root = await fixture(t);
  const bytes = Buffer.from("PKconcurrent-archive");
  const release = {
    manifest: { publisher: "example", app: "reader", version: "1.0.0" },
    digest: digest(bytes), bytes: bytes.length,
  };
  release.package_blob_path = packageBlobPath(release.manifest, release.digest);
  await writeFile(join(root, "catalog/browser-app-index.json"), JSON.stringify({
    format: "cove.browser-app/1", releases: [release],
  }));
  const stored = new Map();
  let initialReads = 0;
  let unblock;
  const bothReady = new Promise((resolve) => { unblock = resolve; });
  let writes = 0;
  const blobClient = {
    list: async () => ({ blobs: [], hasMore: false }),
    get: async (pathname) => {
      if (initialReads < 2) {
        initialReads++;
        if (initialReads === 2) unblock();
        await bothReady;
        return null;
      }
      const value = stored.get(pathname);
      return value ? { statusCode: 200, stream: new Response(value).body } : null;
    },
    put: async (pathname, value, options) => {
      assert.equal(options.allowOverwrite, false);
      writes++;
      if (stored.has(pathname)) throw new Error("Blob already exists");
      stored.set(pathname, Buffer.from(value));
      return { pathname };
    },
  };
  const options = { root, all: true, token: "test", blobClient, buildArchive: async () => bytes };
  const results = await Promise.all([publishBrowserApps(options), publishBrowserApps(options)]);
  assert.deepEqual(results, [["example/reader/1.0.0"], ["example/reader/1.0.0"]]);
  assert.equal(writes, 2);
  assert.deepEqual(stored.get(release.package_blob_path), bytes);
});

test("catalog-only publication does not require a package store token", async (t) => {
  const root = await fixture(t);
  await writeFile(join(root, "catalog/browser-app-index.json"), JSON.stringify({
    format: "cove.browser-app/1", releases: [{
      manifest: { publisher: "example", app: "reader", version: "1.0.0" },
      download_url: "/apps/example/reader/1.0.0.coveapp",
    }],
  }));
  assert.deepEqual(await publishBrowserApps({ root, baselineRef: "0".repeat(64), token: undefined,
    buildArchive: () => { throw new Error("No package should be rebuilt."); },
  }), []);
});

test("media upload records immutable WebP metadata after read-back", async (t) => {
  const root = await fixture(t);
  const original = JSON.parse(await readFile(new URL("catalog/browser-app-media.json", project), "utf8"));
  const catalog = JSON.parse(await readFile(new URL("catalog/browser-app-index.json", project), "utf8"));
  await writeFile(join(root, "catalog/browser-app-media.json"), JSON.stringify(original));
  await writeFile(join(root, "catalog/browser-app-index.json"), JSON.stringify(catalog));
  const bytes = await validWebp(2, 3);
  await writeFile(join(root, "screen.webp"), bytes);
  const descriptorPath = join(root, "captures.json");
  await writeFile(descriptorPath, JSON.stringify({
    publisher: "reading-room", app: "furi-reader", version: "1.2.0",
    shots: [{ name: "sample", path: "screen.webp", width: 2, height: 3,
      sha256: digest(bytes), bytes: bytes.length, alt: "Reader view", caption: "Read a passage." }],
  }));
  const stored = new Map();
  const fetcher = async (url) => {
    const value = stored.get(url);
    return value ? new Response(value, { headers: { "content-type": "image/webp" } }) : new Response(null, { status: 404 });
  };
  const blobClient = { put: async (path, value, options) => {
    assert.equal(options.access, "public");
    stored.set(`${original.origin}/${path}`, Buffer.from(value));
    return { pathname: path };
  } };
  await uploadBrowserAppMedia({ root, descriptorPath, token: "test", blobClient, fetcher });
  const updated = JSON.parse(await readFile(join(root, "catalog/browser-app-media.json"), "utf8"));
  validateMediaIndex(updated, catalog);
  const image = updated.apps["reading-room/furi-reader"].screenshots["1.2.0"][0];
  assert.equal(image.sha256, digest(bytes));
  assert.equal(image.bytes, bytes.length);
  assert.equal(image.width, 2);
  assert.equal(image.height, 3);
  const empty = structuredClone(updated);
  empty.apps["reading-room/furi-reader"].screenshots["1.2.0"] = [];
  assert.throws(() => validateMediaIndex(empty, catalog), /screenshots/);
  await writeFile(descriptorPath, JSON.stringify({
    publisher: "reading-room", app: "furi-reader", version: "1.2.0",
    cover: { name: "cover", path: "screen.webp", alt: "Reader cover" }, shots: [],
  }));
  await uploadBrowserAppMedia({ root, descriptorPath, token: "test", blobClient, fetcher });
  const coverOnly = JSON.parse(await readFile(join(root, "catalog/browser-app-media.json"), "utf8"));
  assert.equal(coverOnly.apps["reading-room/furi-reader"].cover.sha256, digest(bytes));
  assert.equal(coverOnly.apps["reading-room/furi-reader"].screenshots["1.2.0"].length, 1);
});

test("media upload rejects a WebP header without decodable pixels", async (t) => {
  const root = await fixture(t);
  const original = await readFile(new URL("catalog/browser-app-media.json", project));
  await writeFile(join(root, "catalog/browser-app-media.json"), original);
  await writeFile(join(root, "catalog/browser-app-index.json"),
    await readFile(new URL("catalog/browser-app-index.json", project)));
  const bytes = incompleteWebp(2, 3);
  await writeFile(join(root, "screen.webp"), bytes);
  const descriptorPath = join(root, "captures.json");
  await writeFile(descriptorPath, JSON.stringify({
    publisher: "reading-room", app: "furi-reader", version: "1.2.0",
    shots: [{ name: "sample", path: "screen.webp", width: 2, height: 3,
      sha256: digest(bytes), bytes: bytes.length, alt: "Reader view", caption: "Read a passage." }],
  }));
  let writes = 0;
  await assert.rejects(uploadBrowserAppMedia({ root, descriptorPath, token: "test",
    blobClient: { put: async () => { writes++; } },
    fetcher: async () => new Response(null, { status: 404 }),
  }), /WebP/);
  assert.equal(writes, 0);
  assert.deepEqual(await readFile(join(root, "catalog/browser-app-media.json")), original);
});

test("WebP validation rejects truncated payloads and animated assets", async () => {
  const valid = await validWebp(8, 8);
  const truncated = Buffer.from(valid.subarray(0, Math.floor(valid.length / 2)));
  truncated.writeUInt32LE(truncated.length - 8, 4);
  await assert.rejects(webpDimensions(truncated), /WebP/);
  const animated = incompleteWebp(2, 3);
  animated[20] |= 0x02;
  await assert.rejects(webpDimensions(animated), /Animated WebP/);
});

test("parallel media uploads preserve both App catalog entries", async (t) => {
  const root = await fixture(t);
  const original = JSON.parse(await readFile(new URL("catalog/browser-app-media.json", project), "utf8"));
  await writeFile(join(root, "catalog/browser-app-media.json"), JSON.stringify(original));
  await writeFile(join(root, "catalog/browser-app-index.json"),
    await readFile(new URL("catalog/browser-app-index.json", project)));
  const bytes = await validWebp(2, 3);
  await writeFile(join(root, "screen.webp"), bytes);
  const descriptors = [
    { publisher: "personal", app: "arcana-atlas", version: "1.1.0" },
    { publisher: "cove", app: "japanese-review-book", version: "2.1.0" },
  ];
  let uploaded = 0;
  let unblock;
  const bothUploading = new Promise((resolve) => { unblock = resolve; });
  const stored = new Map();
  const blobClient = { put: async (pathname, value) => {
    stored.set(`${original.origin}/${pathname}`, Buffer.from(value));
    if (++uploaded === 2) unblock();
    await bothUploading;
    return { pathname };
  } };
  const fetcher = async (url) => stored.has(url)
    ? new Response(stored.get(url), { headers: { "content-type": "image/webp" } })
    : new Response(null, { status: 404 });
  const uploads = await Promise.all(descriptors.map(async (identity, index) => {
    const descriptorPath = join(root, `captures-${index}.json`);
    await writeFile(descriptorPath, JSON.stringify({ ...identity,
      shots: [{ name: "sample", path: "screen.webp", alt: "App screen", caption: "Open the app." }],
    }));
    return uploadBrowserAppMedia({ root, descriptorPath, token: "test", blobClient, fetcher });
  }));
  assert.equal(uploads.length, 2);
  assert.equal(uploaded, 2);
  const media = JSON.parse(await readFile(join(root, "catalog/browser-app-media.json"), "utf8"));
  for (const { publisher, app, version } of descriptors)
    assert.equal(media.apps[`${publisher}/${app}`].screenshots[version].length, 1);
  assert.deepEqual(media.apps["reading-room/furi-reader"], original.apps["reading-room/furi-reader"]);
});

test("media verification checks changed Blob bytes before site publication", async (t) => {
  const root = await fixture(t);
  const bytes = await validWebp(4, 5);
  const hash = digest(bytes);
  const path = `/mini-apps/example/reader/1.0.0/screen-${hash.slice(0, 12)}.webp`;
  const catalog = { format: "cove.browser-app/1", releases: [{
    manifest: { publisher: "example", app: "reader", version: "1.0.0" },
  }] };
  const media = { origin: "https://x9qnygm4wrhtkt5w.public.blob.vercel-storage.com", apps: {
    "example/reader": { screenshots: { "1.0.0": [{
      path, width: 4, height: 5, alt: "Reader screen", caption: "Open the reader.",
      sha256: hash, bytes: bytes.length,
    }] } },
  } };
  await writeFile(join(root, "catalog/browser-app-index.json"), JSON.stringify(catalog));
  await writeFile(join(root, "catalog/browser-app-media.json"), JSON.stringify(media));
  const fetcher = async () => new Response(bytes, { headers: { "content-type": "image/webp" } });
  assert.equal(await verifyBrowserAppMedia({ root, all: true, fetcher }), 1);
  await assert.rejects(verifyBrowserAppMedia({ root, all: true,
    fetcher: async () => new Response(Buffer.from("not-webp"), { headers: { "content-type": "image/webp" } }),
  }), /differs|WebP/);
  const broken = incompleteWebp(4, 5);
  media.apps["example/reader"].screenshots["1.0.0"][0] = {
    ...media.apps["example/reader"].screenshots["1.0.0"][0],
    path: `/mini-apps/example/reader/1.0.0/screen-${digest(broken).slice(0, 12)}.webp`,
    sha256: digest(broken), bytes: broken.length,
  };
  await writeFile(join(root, "catalog/browser-app-media.json"), JSON.stringify(media));
  await assert.rejects(verifyBrowserAppMedia({ root, all: true,
    fetcher: async () => new Response(broken, { headers: { "content-type": "image/webp" } }),
  }), /WebP/);
});

test("publication validates a versioned MP4 and rejects a mismatched content type or digest", async (t) => {
  const root = await fixture(t);
  const body = Buffer.from("000000186674797069736f6d0000020069736f6d69736f32", "hex");
  const hash = digest(body);
  const video = { path: `/mini-apps/example/reader/1.0.0/demo-${hash.slice(0, 12)}.mp4`,
    alt: "Reader in use", caption: "Open a page.", sha256: hash, bytes: body.length };
  const media = { origin: "https://x9qnygm4wrhtkt5w.public.blob.vercel-storage.com",
    apps: { "example/reader": { screenshots: {}, videos: { "1.0.0": video } } } };
  const catalog = { format: "cove.browser-app/1", releases: [
    { manifest: { publisher: "example", app: "reader", version: "1.0.0" } },
  ] };
  await writeFile(join(root,"catalog/browser-app-index.json"),JSON.stringify(catalog));
  await writeFile(join(root,"catalog/browser-app-media.json"),JSON.stringify(media));
  const check = (data, mime) => verifyBrowserAppMedia({ root, all: true,
    fetcher: async () => new Response(data, { headers: { "content-type": mime } }) });
  assert.equal(await check(body,"video/mp4"),1);
  await assert.rejects(check(body,"image/webp"),/content type/);
  await assert.rejects(check(Buffer.concat([body,body]),"video/mp4"),/differs/);
  video.path = video.path.replace("/1.0.0/","/1.0.1/");
  assert.throws(() => validateMediaIndex(media,catalog),/video/i);
});
