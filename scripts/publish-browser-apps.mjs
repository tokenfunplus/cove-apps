import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPackageArchive, verifyStoredPackageArchive } from "./browser-app-distribution.mjs";
import { packageBlobPath } from "./blob-store.mjs";
import { addedBlobReleaseKeys, readCatalogAtRef, releaseKey } from "./publication-baseline.mjs";

const project = fileURLToPath(new URL("../", import.meta.url));
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

async function readPrivateBlob(client, pathname, token) {
  const result = await client.get(pathname, { access: "private", token, useCache: false });
  if (!result) return null;
  if (result.statusCode !== 200 || !result.stream)
    throw new Error(`Private Blob returned an incomplete response: ${pathname}`);
  return Buffer.from(await new Response(result.stream).arrayBuffer());
}

async function listPrivatePackages(client, token, expectedPaths) {
  const found = new Map();
  const cursors = new Set();
  let cursor;
  do {
    const page = await client.list({
      prefix: "mini-app-packages/", limit: 1000, cursor, token,
    });
    if (!page || !Array.isArray(page.blobs) || typeof page.hasMore !== "boolean")
      throw new Error("Private Blob returned an invalid package listing.");
    for (const blob of page.blobs) {
      if (!expectedPaths.has(blob.pathname)) continue;
      if (!Number.isSafeInteger(blob.size) || blob.size < 0 || found.has(blob.pathname))
        throw new Error(`Private Blob returned invalid package metadata: ${blob.pathname}`);
      found.set(blob.pathname, blob.size);
    }
    if (!page.hasMore) break;
    if (!page.cursor || cursors.has(page.cursor))
      throw new Error("Private Blob package listing did not advance.");
    cursors.add(page.cursor);
    cursor = page.cursor;
  } while (true);
  return found;
}

export async function publishBrowserApps({
  root = project,
  baselineRef,
  all = false,
  token = process.env.COVE_PACKAGE_BLOB_TOKEN,
  blobClient,
  buildArchive = buildPackageArchive,
  verifyStoredArchive = verifyStoredPackageArchive,
} = {}) {
  if (!all && !baselineRef) throw new Error("Pass --since <git-ref> or --all to publish browser Apps.");
  const catalog = JSON.parse(await readFile(join(root, "catalog/browser-app-index.json"), "utf8"));
  if (catalog.format !== "cove.browser-app/1" || !Array.isArray(catalog.releases))
    throw new Error("Invalid browser App catalog.");
  const newKeys = new Set(all ? [] : addedBlobReleaseKeys(catalog, readCatalogAtRef(root, baselineRef)));
  const releases = catalog.releases.filter((release) => release.package_blob_path);
  if (!releases.length) return [];
  if (!token) throw new Error("Set COVE_PACKAGE_BLOB_TOKEN for the private package store.");
  const client = blobClient ?? await import("@vercel/blob");
  const paths = new Set();
  for (const release of releases) {
    const pathname = packageBlobPath(release.manifest, release.digest);
    if (release.package_blob_path !== pathname)
      throw new Error(`Invalid private package path: ${releaseKey(release)}`);
    paths.add(pathname);
  }
  const storedSizes = await listPrivatePackages(client, token, paths);
  const published = [];
  for (const release of releases) {
    const key = releaseKey(release);
    const pathname = release.package_blob_path;
    if (storedSizes.has(pathname) && storedSizes.get(pathname) !== release.bytes)
      throw new Error(`Private Blob package size differs from catalog: ${key}`);
    if (!all && !newKeys.has(key) && storedSizes.has(pathname)) continue;
    if (release.signer) {
      const storedSigned = await readPrivateBlob(client, pathname, token);
      if (storedSigned) {
        await verifyStoredArchive({ root, release, bytes: storedSigned });
        published.push(key);
        continue;
      }
    }
    const bytes = await buildArchive({ root, release });
    if (bytes.length !== release.bytes || sha256(bytes) !== release.digest)
      throw new Error(`Built archive differs from published digest: ${key}`);
    let stored = await readPrivateBlob(client, pathname, token);
    if (!stored) {
      let result;
      let uploadError;
      try {
        result = await client.put(pathname, bytes, {
          access: "private", token, addRandomSuffix: false, allowOverwrite: false,
          contentType: "application/octet-stream",
        });
      } catch (error) {
        // A concurrent main push may have uploaded this immutable pathname first.
        uploadError = error;
      }
      if (result && result.pathname !== pathname)
        throw new Error(`Private Blob changed the package pathname: ${key}`);
      stored = await readPrivateBlob(client, pathname, token);
      if (!stored && uploadError) throw uploadError;
    }
    if (!stored || stored.length !== release.bytes || sha256(stored) !== release.digest)
      throw new Error(`Private Blob package differs from catalog: ${key}`);
    published.push(key);
  }
  return published;
}

function parseArgs(args) {
  if (args.length === 1 && args[0] === "--all") return { all: true };
  if (args.length === 2 && args[0] === "--since") return { baselineRef: args[1] };
  throw new Error("Usage: pnpm apps:publish --since <git-ref> | --all");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const published = await publishBrowserApps(parseArgs(process.argv.slice(2)));
  console.log(`${published.length} new or missing private browser App packages verified in Blob.`);
}
