import { createHash, randomUUID } from "node:crypto";
import { lstat, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import lockfile from "proper-lockfile";
import { publicBlobOrigin } from "./blob-store.mjs";
import { validateMediaIndex } from "./browser-app-media.mjs";
import { webpDimensions } from "./webp.mjs";

const project = fileURLToPath(new URL("../", import.meta.url));
const identity = /^[a-z][a-z0-9-]{0,63}$/;
const releaseVersion = /^(0|[1-9][0-9]{0,5})\.(0|[1-9][0-9]{0,5})\.(0|[1-9][0-9]{0,5})$/;
const namePattern = /^[a-z][a-z0-9-]{0,63}$/;
const maxImageBytes = 20 * 1024 * 1024;
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

async function verifyRemote(pathname, bytes, fetcher, contentType) {
  const response = await fetcher(`${publicBlobOrigin}/${pathname}`, { cache: "no-store" });
  if (response.status === 404) return false;
  if (!response.ok || response.headers.get("content-type")?.split(";")[0] !== contentType)
    throw new Error(`Blob media cannot be read as ${contentType}: ${pathname}`);
  const stored = Buffer.from(await response.arrayBuffer());
  if (stored.length !== bytes.length || sha256(stored) !== sha256(bytes))
    throw new Error(`Blob media differs from the prepared image: ${pathname}`);
  return true;
}

export async function uploadBrowserAppMedia({
  root = project,
  descriptorPath,
  token = process.env.COVE_MEDIA_BLOB_TOKEN,
  blobClient,
  fetcher = fetch,
} = {}) {
  if (!descriptorPath) throw new Error("Pass a captures.json or media descriptor path.");
  const descriptor = JSON.parse(await readFile(descriptorPath, "utf8"));
  const { publisher, app, version } = descriptor;
  if (!identity.test(publisher) || !identity.test(app) || !releaseVersion.test(version))
    throw new Error("Invalid App media identity or version.");
  if (!descriptor.cover && !descriptor.video && (!Array.isArray(descriptor.shots) || !descriptor.shots.length))
    throw new Error("Media descriptor needs a cover, video or screenshots.");
  if (descriptor.shots !== undefined &&
      (!Array.isArray(descriptor.shots) || descriptor.shots.length > 12))
    throw new Error("Media descriptor must contain at most 12 screenshots.");
  if (!token) throw new Error("Set COVE_MEDIA_BLOB_TOKEN for the public media store.");
  const client = blobClient ?? await import("@vercel/blob");
  const catalog = JSON.parse(await readFile(join(root, "catalog/browser-app-index.json"), "utf8"));
  if (!catalog.releases.some((release) => release.manifest.publisher === publisher &&
      release.manifest.app === app && release.manifest.version === version))
    throw new Error(`Unknown browser App version: ${publisher}/${app}/${version}`);
  const indexPath = join(root, "catalog/browser-app-media.json");
  const initialMedia = JSON.parse(await readFile(indexPath, "utf8"));
  if (initialMedia.origin !== publicBlobOrigin)
    throw new Error("Unexpected public Blob media origin.");

  async function uploadAsset(entry, kind) {
    const video = kind === "video";
    const captioned = kind !== "cover";
    const contentType = video ? "video/mp4" : "image/webp";
    if (!entry || typeof entry !== "object" || !namePattern.test(entry.name) ||
        typeof entry.path !== "string" || !entry.path ||
        typeof entry.alt !== "string" || !entry.alt.trim() ||
        (captioned && (typeof entry.caption !== "string" || !entry.caption.trim())))
      throw new Error("Invalid media descriptor image.");
    const file = resolve(dirname(descriptorPath), entry.path);
    if (!(await lstat(file)).isFile()) throw new Error(`Media source must be a regular file: ${file}`);
    const bytes = await readFile(file);
    if (!bytes.length || bytes.length > maxImageBytes)
      throw new Error(`Media image size is out of range: ${file}`);
    if (video && bytes.toString("ascii", 4, 8) !== "ftyp") throw new Error("Invalid MP4 media file.");
    const dimensions = video ? {} : await webpDimensions(bytes);
    const digest = sha256(bytes);
    if ((entry.sha256 && entry.sha256 !== digest) ||
        (entry.bytes !== undefined && entry.bytes !== bytes.length) ||
        (entry.width !== undefined && entry.width !== dimensions.width) ||
        (entry.height !== undefined && entry.height !== dimensions.height))
      throw new Error(`Media descriptor differs from image bytes: ${file}`);
    const pathname = `mini-apps/${publisher}/${app}/${version}/${entry.name}-${digest.slice(0, 12)}.${video ? "mp4" : "webp"}`;
    if (!(await verifyRemote(pathname, bytes, fetcher, contentType))) {
      const result = await client.put(pathname, bytes, {
        access: "public", token, addRandomSuffix: false, allowOverwrite: false,
        contentType,
      });
      if (result.pathname !== pathname || !(await verifyRemote(pathname, bytes, fetcher, contentType)))
        throw new Error(`Blob media upload could not be verified: ${pathname}`);
    }
    const image = { path: `/${pathname}`, ...dimensions, alt: entry.alt.trim() };
    if (captioned) image.caption = entry.caption.trim();
    image.sha256 = digest;
    image.bytes = bytes.length;
    return image;
  }

  const cover = descriptor.cover ? await uploadAsset(descriptor.cover, "cover") : undefined;
  const video = descriptor.video ? await uploadAsset(descriptor.video, "video") : undefined;
  const screenshots = [];
  for (const entry of descriptor.shots ?? [])
    screenshots.push(await uploadAsset(entry, "screenshot"));

  // Uploading can take minutes. Lock only the final read/merge/write so parallel
  // App uploads retain each other's catalog entries.
  const release = await lockfile.lock(indexPath, {
    stale: 60_000,
    update: 15_000,
    retries: { retries: 600, factor: 1, minTimeout: 500, maxTimeout: 500 },
  });
  const temporary = `${indexPath}.tmp-${process.pid}-${randomUUID()}`;
  try {
    const media = JSON.parse(await readFile(indexPath, "utf8"));
    if (media.origin !== publicBlobOrigin) throw new Error("Unexpected public Blob media origin.");
    const key = `${publisher}/${app}`;
    const appMedia = structuredClone(media.apps[key] ?? { screenshots: {} });
    if (cover) appMedia.cover = cover;
    if (video) appMedia.videos = { ...appMedia.videos, [version]: video };
    if (screenshots.length) appMedia.screenshots[version] = screenshots;
    media.apps[key] = appMedia;
    validateMediaIndex(media, catalog);
    await writeFile(temporary, JSON.stringify(media, null, 2) + "\n");
    await rename(temporary, indexPath);
    return appMedia;
  } finally {
    await rm(temporary, { force: true });
    await release();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const descriptorPath = process.argv[2];
  if (process.argv.length !== 3) throw new Error("Usage: pnpm apps:media:upload <captures.json>");
  const result = await uploadBrowserAppMedia({ descriptorPath: resolve(descriptorPath) });
  console.log(`Published ${Object.values(result.screenshots).flat().length} browser App screenshots to Blob.`);
}
