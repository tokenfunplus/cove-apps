import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const project = fileURLToPath(new URL("../", import.meta.url));
const catalogPath = "catalog/browser-app-index.json";
const migrationPath = "catalog/migration-baseline.json";
const migrationDigest = "acd9b2c27d6b1793f86ca8080a1a278adab84374a702828cd63777f3a35ff54c";
const migrationStableKit = new Map([
  ["contracts/0.1.0-beta.15/contract.json", "5d53b3443868a80f4babda9a06c868a242b11e1151602a281cb7486016c66600"],
  ["contracts/0.1.0-beta.15/browser-app-manifest.schema.json", "f7a5a187f974eb3a4b8426f02be64a6eb0d9e8f752b0cca097d165882ef1fb67"],
  ["contracts/0.1.0-beta.16/contract.json", "233f79213d037f3c40c7aae1391f2e96e329c99d18a0491132c657984b1fd68b"],
  ["contracts/0.1.0-beta.16/browser-app-manifest.schema.json", "4e00949ea153b4ede3c7cb97e1e727cdde7420987723353524c2cc04e18b1ae3"],
]);

function git(args, root) {
  const result = spawnSync("git", args, {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  return result;
}

function key(release) {
  const { publisher, app, version } = release.manifest;
  return `${publisher}/${app}/${version}`;
}

export function assertPublishedBaseline(baseline, current) {
  if (baseline.format !== "cove.browser-app/1" || !Array.isArray(baseline.releases) ||
      current.format !== "cove.browser-app/1" || !Array.isArray(current.releases))
    throw new Error("Invalid browser App catalog for baseline comparison.");
  const releases = new Map(current.releases.map((release) => [key(release), release]));
  if (releases.size !== current.releases.length) throw new Error("Duplicate current release identity.");
  for (const prior of baseline.releases) {
    const identity = key(prior);
    const now = releases.get(identity);
    if (!now || JSON.stringify(now) !== JSON.stringify(prior))
      throw new Error(`Previously published release changed or disappeared: ${identity}`);
  }
}

export function assertImmutableStableContracts(baseline, current) {
  for (const [path, content] of baseline) {
    if (path.startsWith("contracts/preview/")) continue;
    if (current.get(path) !== content)
      throw new Error(`Previously published stable author kit changed or disappeared: ${path}`);
  }
}

export async function checkPublishedBaseline({ root = project, ref = "origin/main" } = {}) {
  const migrationBytes = await readFile(resolve(root, migrationPath));
  if (createHash("sha256").update(migrationBytes).digest("hex") !== migrationDigest)
    throw new Error("The fixed browser App migration baseline changed.");
  for (const [path, digest] of migrationStableKit) {
    const bytes = await readFile(resolve(root, path));
    if (createHash("sha256").update(bytes).digest("hex") !== digest)
      throw new Error(`The fixed stable author kit changed: ${path}`);
  }
  const current = JSON.parse(await readFile(resolve(root, catalogPath), "utf8"));
  assertPublishedBaseline(JSON.parse(migrationBytes), current);
  if (/^0{40}(?:0{24})?$/.test(ref)) return false;
  const revision = git(["rev-parse", "--verify", ref], root);
  if (revision.status !== 0) throw new Error(`Git baseline ref is unavailable: ${ref}`);
  const existence = git(["cat-file", "-e", `${ref}:${catalogPath}`], root);
  if (existence.status !== 0) return false;
  const saved = git(["show", `${ref}:${catalogPath}`], root);
  if (saved.status !== 0) throw new Error(`Cannot read published baseline: ${ref}`);
  const baseline = JSON.parse(saved.stdout);
  assertPublishedBaseline(baseline, current);
  const tree = git(["ls-tree", "-r", "--name-only", ref, "--", "contracts"], root);
  if (tree.status !== 0) throw new Error(`Cannot list stable author kits in ${ref}.`);
  const paths = tree.stdout.split("\n").filter((path) => path.startsWith("contracts/") &&
    !path.startsWith("contracts/preview/"));
  const oldContracts = new Map();
  const newContracts = new Map();
  for (const path of paths) {
    const old = git(["show", `${ref}:${path}`], root);
    if (old.status !== 0) throw new Error(`Cannot read stable author kit in ${ref}: ${path}`);
    oldContracts.set(path, old.stdout);
    try {
      newContracts.set(path, await readFile(join(root, path), "utf8"));
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }
  assertImmutableStableContracts(oldContracts, newContracts);
  return true;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ref = process.argv[2] ?? "origin/main";
  const checked = await checkPublishedBaseline({ ref });
  console.log(checked
    ? `Fixed migration and published releases match ${ref}.`
    : `Fixed migration baseline verified; ${ref} has no previous catalog.`);
}
