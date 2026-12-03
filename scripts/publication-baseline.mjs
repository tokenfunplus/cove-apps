import { spawnSync } from "node:child_process";

export const releaseKey = (release) => {
  const { publisher, app, version } = release.manifest;
  return `${publisher}/${app}/${version}`;
};

export function readCatalogAtRef(root, ref) {
  if (!ref || typeof ref !== "string") throw new Error("Choose a publication baseline Git ref.");
  if (/^0{40}(?:0{24})?$/.test(ref)) return { format: "cove.browser-app/1", releases: [] };
  const result = spawnSync("git", ["show", `${ref}:catalog/browser-app-index.json`], {
    cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024,
  });
  if (result.error || result.status !== 0)
    throw new Error(`Cannot read browser App catalog at ${ref}: ${result.stderr || result.error?.message}`);
  const catalog = JSON.parse(result.stdout);
  if (catalog.format !== "cove.browser-app/1" || !Array.isArray(catalog.releases))
    throw new Error(`Invalid browser App catalog at ${ref}.`);
  return catalog;
}

export function addedBlobReleaseKeys(current, baseline) {
  const prior = new Map(baseline.releases.map((release) => [releaseKey(release), release]));
  const added = [];
  for (const release of current.releases) {
    const key = releaseKey(release);
    const old = prior.get(key);
    if (old && JSON.stringify(old) !== JSON.stringify(release))
      throw new Error(`Published release changed: ${key}`);
    if (!old && release.package_blob_path) added.push(key);
  }
  for (const key of prior.keys())
    if (!current.releases.some((release) => releaseKey(release) === key))
      throw new Error(`Published release disappeared: ${key}`);
  return added;
}
