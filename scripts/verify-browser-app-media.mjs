import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { mediaEntries, validateMediaIndex } from "./browser-app-media.mjs";
import { webpDimensions } from "./webp.mjs";

const project = fileURLToPath(new URL("../", import.meta.url));
const legacyPaths = new Set([
  "/mini-apps/reading-room/furi-reader/1.2.0/cover-d9a8d42187ff.webp",
  "/mini-apps/reading-room/furi-reader/1.2.0/reading-room-1d4dd4cf630c.webp",
  "/mini-apps/reading-room/furi-reader/1.2.0/sentence-guide-40eaa76e2ea3.webp",
  "/mini-apps/reading-room/furi-reader/1.2.0/notebook-be8745d294f4.webp",
  "/mini-apps/reading-room/furi-reader/1.2.0/compact-reader-6854653e072f.webp",
]);
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

function mediaAtRef(root, ref) {
  if (/^0{40}(?:0{24})?$/.test(ref)) return { apps: {} };
  const result = spawnSync("git", ["show", `${ref}:catalog/browser-app-media.json`], {
    cwd: root, encoding: "utf8", maxBuffer: 32 * 1024 * 1024,
  });
  if (result.status !== 0) {
    const exists = spawnSync("git", ["rev-parse", "--verify", ref], { cwd: root, stdio: "ignore" });
    if (exists.status !== 0) throw new Error(`Media baseline Git ref is unavailable: ${ref}`);
    return { apps: {} };
  }
  return JSON.parse(result.stdout);
}

export async function verifyBrowserAppMedia({
  root = project,
  baselineRef,
  all = false,
  fetcher = fetch,
} = {}) {
  if (!all && !baselineRef) throw new Error("Pass --since <git-ref> or --all to verify media.");
  const [media, catalog] = await Promise.all([
    readFile(join(root, "catalog/browser-app-media.json"), "utf8").then(JSON.parse),
    readFile(join(root, "catalog/browser-app-index.json"), "utf8").then(JSON.parse),
  ]);
  const entries = validateMediaIndex(media, catalog);
  const prior = all ? { apps: {} } : mediaAtRef(root, baselineRef);
  const oldByPath = new Map(mediaEntries(prior).map(({ asset: image }) => [image.path, image]));
  const changed = entries.filter(({ asset: image }) => all ||
    JSON.stringify(oldByPath.get(image.path)) !== JSON.stringify(image));
  for (const { asset: image } of changed) {
    if (!legacyPaths.has(image.path) && (!image.sha256 || !image.bytes))
      throw new Error(`New media needs a full digest and byte size: ${image.path}`);
    const response = await fetcher(media.origin + image.path, {
      cache: "no-store", signal: AbortSignal.timeout(60000),
    });
    const video = image.path.endsWith(".mp4");
    if (!response.ok || response.headers.get("content-type")?.split(";")[0] !== (video ? "video/mp4" : "image/webp"))
      throw new Error(`Published media is unavailable with the expected content type: ${image.path}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    const digest = sha256(bytes);
    if (video) {
      if (bytes.toString("ascii", 4, 8) !== "ftyp" || bytes.length !== image.bytes || digest !== image.sha256)
        throw new Error(`Published MP4 differs from the catalog: ${image.path}`);
      continue;
    }
    const dimensions = await webpDimensions(bytes);
    if ((image.sha256 && digest !== image.sha256) ||
        (image.bytes && bytes.length !== image.bytes) ||
        dimensions.width !== image.width || dimensions.height !== image.height ||
        !image.path.endsWith(`${digest.slice(0, 12)}.webp`))
      throw new Error(`Published media differs from the catalog: ${image.path}`);
  }
  return changed.length;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const options = args.length === 1 && args[0] === "--all" ? { all: true } :
    args.length === 2 && args[0] === "--since" ? { baselineRef: args[1] } : null;
  if (!options) throw new Error("Usage: pnpm apps:media:verify --since <git-ref> | --all");
  const count = await verifyBrowserAppMedia(options);
  console.log(`${count} new or changed browser App media assets verified in Blob.`);
}
