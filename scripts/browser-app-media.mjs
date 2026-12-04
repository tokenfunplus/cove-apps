import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { publicBlobOrigin } from "./blob-store.mjs";

const project = fileURLToPath(new URL("../", import.meta.url));
const appKey = /^[a-z][a-z0-9-]{0,63}\/[a-z][a-z0-9-]{0,63}$/;
const version = /^(0|[1-9][0-9]{0,5})\.(0|[1-9][0-9]{0,5})\.(0|[1-9][0-9]{0,5})$/;
const sha = /^[a-f0-9]{64}$/;
const maxImageBytes = 20 * 1024 * 1024;

function validateImage(image, prefix, screenshot) {
  if (!image || typeof image !== "object" || Array.isArray(image) ||
      typeof image.path !== "string" || !image.path.startsWith(prefix) ||
      !/\/[a-z0-9-]+-[a-f0-9]{12}\.webp$/.test(image.path) ||
      !Number.isSafeInteger(image.width) || image.width < 1 || image.width > 10000 ||
      !Number.isSafeInteger(image.height) || image.height < 1 || image.height > 10000 ||
      typeof image.alt !== "string" || !image.alt.trim() || image.alt.length > 300 ||
      (screenshot && (typeof image.caption !== "string" || !image.caption.trim() || image.caption.length > 300)))
    throw new Error(`Invalid browser App media image: ${image?.path ?? prefix}`);
  const hasDigest = Object.hasOwn(image, "sha256");
  const hasBytes = Object.hasOwn(image, "bytes");
  if (hasDigest !== hasBytes ||
      (hasDigest && (!sha.test(image.sha256) || !Number.isSafeInteger(image.bytes) ||
        image.bytes < 1 || image.bytes > maxImageBytes ||
        !image.path.endsWith(`${image.sha256.slice(0, 12)}.webp`))))
    throw new Error(`Invalid browser App media digest: ${image.path}`);
}

function validateVideo(video, prefix) {
  const name = typeof video?.path === "string" ? video.path.slice(prefix.length) : "";
  if (typeof video?.path !== "string" || !video.path.startsWith(prefix) ||
      !/^[a-z][a-z0-9-]*-[a-f0-9]{12}\.mp4$/.test(name) ||
      !/^[a-f0-9]{64}$/.test(video.sha256) || !name.endsWith(`-${video.sha256.slice(0, 12)}.mp4`) ||
      !Number.isSafeInteger(video.bytes) || video.bytes < 12 || video.bytes > 20 * 1024 * 1024 ||
      ![video.alt, video.caption].every((text) => typeof text === "string" && text.trim() && text.length <= 300))
    throw new Error(`Invalid browser App video: ${prefix}`);
}


export function mediaEntries(media) {
  const entries = [];
  for (const [key, app] of Object.entries(media.apps)) {
    if (app.cover) entries.push({ key, asset: app.cover });
    for (const [version, asset] of Object.entries(app.videos ?? {}))
      entries.push({ key, version, asset });
    for (const [releaseVersion, screenshots] of Object.entries(app.screenshots ?? {}))
      for (const image of screenshots) entries.push({ key, version: releaseVersion, asset: image });
  }
  return entries;
}

export function validateMediaIndex(media, catalog) {
  if (!media || typeof media !== "object" || media.origin !== publicBlobOrigin ||
      !media.apps || typeof media.apps !== "object" || Array.isArray(media.apps) ||
      catalog?.format !== "cove.browser-app/1" || !Array.isArray(catalog.releases))
    throw new Error("Invalid browser App media index.");
  const known = new Map();
  for (const release of catalog.releases) {
    const { publisher, app, version: releaseVersion } = release.manifest;
    const key = `${publisher}/${app}`;
    if (!known.has(key)) known.set(key, new Set());
    known.get(key).add(releaseVersion);
  }
  const paths = new Set();
  for (const [key, app] of Object.entries(media.apps)) {
    if (!appKey.test(key) || !known.has(key) ||
        !app || typeof app !== "object" || Array.isArray(app) ||
        !app.screenshots || typeof app.screenshots !== "object" || Array.isArray(app.screenshots))
      throw new Error(`Invalid browser App media entry: ${key}`);
    if (app.cover) {
      const match = app.cover.path?.match(new RegExp(`^/mini-apps/${key}/([^/]+)/`));
      if (!match || !known.get(key).has(match[1])) throw new Error(`Unknown cover version: ${key}`);
      validateImage(app.cover, `/mini-apps/${key}/${match[1]}/`, false);
    }
    for (const [releaseVersion, screenshots] of Object.entries(app.screenshots)) {
      if (!version.test(releaseVersion) || !known.get(key).has(releaseVersion) ||
          !Array.isArray(screenshots) || screenshots.length < 1 || screenshots.length > 12)
        throw new Error(`Invalid browser App screenshots: ${key}/${releaseVersion}`);
      for (const image of screenshots)
        validateImage(image, `/mini-apps/${key}/${releaseVersion}/`, true);
    }
    if (app.videos !== undefined) {
      if (!app.videos || typeof app.videos !== "object" || Array.isArray(app.videos))
        throw new Error(`Invalid browser App videos: ${key}`);
      for (const [releaseVersion, video] of Object.entries(app.videos)) {
        if (!known.get(key).has(releaseVersion)) throw new Error(`Unknown video version: ${key}@${releaseVersion}`);
        validateVideo(video, `/mini-apps/${key}/${releaseVersion}/`);
      }
    }
    for (const { asset: image } of mediaEntries({ apps: { [key]: app } })) {
      if (paths.has(image.path)) throw new Error(`Duplicate browser App media path: ${image.path}`);
      paths.add(image.path);
    }
  }
  return mediaEntries(media);
}

export async function checkMediaIndex(root = project) {
  const [media, catalog] = await Promise.all([
    readFile(join(root, "catalog/browser-app-media.json"), "utf8").then(JSON.parse),
    readFile(join(root, "catalog/browser-app-index.json"), "utf8").then(JSON.parse),
  ]);
  return validateMediaIndex(media, catalog);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const entries = await checkMediaIndex();
  console.log(`${entries.length} browser App media assets verified.`);
}
