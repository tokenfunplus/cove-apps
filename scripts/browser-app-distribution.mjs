import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  mkdir,
  mkdtemp,
  lstat,
  link,
  readFile,
  realpath,
  readdir,
  rename,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { validateAppClassification } from "./app-classification.mjs";
import { archiveResources } from "./zip-manifest.mjs";
import { packageBlobPath } from "./blob-store.mjs";
import { addedBlobReleaseKeys, readCatalogAtRef, releaseKey } from "./publication-baseline.mjs";

const project = fileURLToPath(new URL("../", import.meta.url));
const format = "cove.browser-app/1";
const maxIndexBytes = 32 * 1024 * 1024;
const maxArchiveBytes = 32 * 1024 * 1024;
const identityPart = /^[a-z][a-z0-9-]{0,63}$/;
const versionPart = /^(0|[1-9][0-9]{0,5})\.(0|[1-9][0-9]{0,5})\.(0|[1-9][0-9]{0,5})$/;
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const compareVersions = (a, b) => {
  const left = a.split(".").map(Number), right = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    const order = compare(left[i], right[i]);
    if (order) return order;
  }
  return 0;
};

async function readJSON(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

async function directories(path) {
  const entries = (await readdir(path, { withFileTypes: true }))
    .filter((entry) => entry.name !== ".DS_Store" || !entry.isFile());
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.isSymbolicLink())
      throw new Error(`Expected only directories in ${path}: ${entry.name}`);
  }
  return entries.map((entry) => entry.name).sort(compare);
}

async function sourceResources(directory) {
  const files = new Map();
  async function walk(base, prefix = "") {
    for (const entry of await readdir(base, { withFileTypes: true })) {
      const name = prefix + entry.name;
      if (entry.isSymbolicLink())
        throw new Error(`App package source cannot contain a symlink: ${name}`);
      if (entry.name === "node_modules" || entry.name === "package.json" || entry.name === ".git")
        throw new Error(`Development file inside App package source: ${name}`);
      if (name === "signature.json")
        throw new Error("Generate signature.json with coveapp sign, outside the source folder.");
      if (entry.isDirectory()) await walk(join(base, entry.name), name + "/");
      else if (entry.isFile()) files.set(name, await readFile(join(base, entry.name)));
      else throw new Error(`Unsupported App package resource: ${name}`);
    }
  }
  await walk(directory);
  return files;
}

function digestResources(files) {
  const hash = createHash("sha256");
  for (const [name, bytes] of [...files].sort(([a], [b]) => compare(a, b)))
    hash.update(name).update("\0").update(createHash("sha256").update(bytes).digest());
  return hash.digest("hex");
}

export async function sourceDigest(directory) {
  return digestResources(await sourceResources(directory));
}

async function appVersions(root) {
  const versions = [];
  for (const publisher of await directories(join(root, "apps"))) {
    if (!identityPart.test(publisher)) throw new Error(`Invalid publisher directory: ${publisher}`);
    for (const app of await directories(join(root, "apps", publisher))) {
      if (!identityPart.test(app)) throw new Error(`Invalid App directory: ${app}`);
      const appRoot = join(root, "apps", publisher, app);
      await readJSON(join(appRoot, "package.json"));
      for (const version of await directories(join(appRoot, "versions"))) {
        if (!versionPart.test(version)) throw new Error(`Invalid version directory: ${version}`);
        const directory = join(appRoot, "versions", version);
        const source = join(directory, "package");
        if (!(await lstat(source)).isDirectory())
          throw new Error(`App package source must be a directory: ${source}`);
        const manifest = await readJSON(join(source, "manifest.json"));
        if (manifest.format !== format || manifest.publisher !== publisher ||
            manifest.app !== app || manifest.version !== version)
          throw new Error(`Manifest identity differs from its source path: ${directory}`);
        const digest = digestResources(await sourceResources(source));
        const metadata = await exists(join(directory, "release.json"))
          ? await readJSON(join(directory, "release.json")) : null;
        versions.push({ publisher, app, version, source, manifest, digest, metadata });
      }
    }
  }
  return versions;
}

async function checkVersionedContract(root, release) {
  const { host_version: hostVersion } = release.metadata;
  if (hostVersion === "0.1.0-beta.15" && release.metadata.signing)
    throw new Error("Cove 0.1.0-beta.15 does not support signed App updates.");
  const contractRoot = join(root, "contracts", hostVersion);
  const contract = await readJSON(join(contractRoot, "contract.json"));
  const schemaBytes = await readFile(join(contractRoot, "browser-app-manifest.schema.json"));
  const schema = JSON.parse(schemaBytes);
  if (contract.format !== "cove-app-author-kit/1" ||
      contract.channel !== "stable" || contract.host_version !== hostVersion ||
      contract.files?.["browser-app-manifest.schema.json"] !== sha(schemaBytes))
    throw new Error(`Invalid stable author kit snapshot: ${hostVersion}`);
  if (Object.keys(release.manifest).some((key) => !Object.hasOwn(schema.properties, key)))
    throw new Error(`Stable manifest uses unsupported fields: ${release.app} ${release.version}`);
}

function checkMetadata(release) {
  const metadata = release.metadata;
  if (!metadata) return;
  const fields = ["artwork", "category", "channel", "features", "host_version", "sections"];
  if (Object.hasOwn(metadata, "signing")) fields.push("signing");
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata) ||
      !isDeepStrictEqual(Object.keys(metadata).sort(), fields) ||
      !["stable", "previous", "preview"].includes(metadata.channel) ||
      (metadata.channel !== "preview" && (typeof metadata.host_version !== "string" ||
        !/^[a-zA-Z0-9][a-zA-Z0-9.+-]*$/.test(metadata.host_version))) ||
      (metadata.channel === "preview" && metadata.host_version !== null) ||
      (Object.hasOwn(metadata, "signing") && metadata.signing !== "ed25519") ||
      !["category", "artwork"].every((field) => typeof metadata[field] === "string" && metadata[field]) ||
      !["features", "sections"].every((field) => Array.isArray(metadata[field]) &&
        metadata[field].every((value) => typeof value === "string")))
    throw new Error(`Invalid publication metadata: ${release.publisher}/${release.app}/${release.version}`);
}

function runCLI(cli, args) {
  const result = spawnSync(cli, args, { encoding: "utf8", timeout: 60000 });
  if (result.error || result.status !== 0)
    throw new Error(`coveapp ${args[0]} failed: ${result.stderr || result.error?.message || result.stdout}`);
}

async function stageNewRelease(cli, item, output, signingKey, root) {
  runCLI(cli, ["validate", item.source]);
  if (item.metadata.signing === "ed25519") {
    if (!signingKey) throw new Error(`Set COVEAPP_SIGNING_KEY for ${item.publisher}/${item.app}/${item.version}.`);
    const key = await realpath(signingKey);
    const projectRoot = await realpath(root);
    if (key === projectRoot || key.startsWith(projectRoot + sep))
      throw new Error("Keep the signing key outside the Cove Apps repository.");
    runCLI(cli, ["sign", item.source, key, output]);
  } else {
    runCLI(cli, ["pack", item.source, output]);
  }
  runCLI(cli, ["validate", output]);
  return readFile(output);
}

export async function buildPackageArchive({
  root = project,
  release,
  cli,
  hostClis = process.env.COVEAPP_HOST_CLIS ? JSON.parse(process.env.COVEAPP_HOST_CLIS) : {},
  previewCli = process.env.COVEAPP_PREVIEW_CLI,
  signingKey = process.env.COVEAPP_SIGNING_KEY,
  signingKeys = process.env.COVEAPP_SIGNING_KEYS ? JSON.parse(process.env.COVEAPP_SIGNING_KEYS) : {},
} = {}) {
  const { publisher, app, version } = release.manifest;
  const key = `${publisher}/${app}/${version}`;
  if (!release.package_blob_path ||
      release.package_blob_path !== packageBlobPath({ publisher, app, version }, release.digest))
    throw new Error(`Invalid Blob package path: ${key}`);
  const source = join(root, "apps", publisher, app, "versions", version, "package");
  const metadata = await readJSON(join(root, "apps", publisher, app, "versions", version, "release.json"));
  const selectedCLI = metadata.host_version ? hostClis[metadata.host_version] ?? cli : previewCli ?? cli;
  if (!selectedCLI) throw new Error(`Set a compatible Cove CLI for ${key}.`);
  const resources = await sourceResources(source);
  if (digestResources(resources) !== release.source_digest)
    throw new Error(`Source digest differs from published release: ${key}`);
  await mkdir(join(root, ".artifacts"), { recursive: true });
  const directory = await mkdtemp(join(root, ".artifacts", "browser-app-publish-"));
  try {
    const output = join(directory, `${version}.coveapp`);
    const raw = await stageNewRelease(selectedCLI, { source, metadata, publisher, app, version }, output,
      signingKeys[`${publisher}/${app}`] ?? signingKey, root);
    if (raw.length !== release.bytes || sha(raw) !== release.digest)
      throw new Error(`Built archive differs from published digest: ${key}`);
    const signer = verifyArchiveResources({ publisher, app, version, manifest: release.manifest,
      metadata, resources }, raw);
    if ((release.signer ?? null) !== signer)
      throw new Error(`Built archive signer differs from published release: ${key}`);
    return raw;
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

// A signed package may be uploaded by its key holder before the protected main
// workflow runs. Verify those exact Blob bytes without handing the key to CI.
export async function verifyStoredPackageArchive({
  root = project,
  release,
  bytes,
  cli = process.env.COVEAPP_CLI,
  hostClis = process.env.COVEAPP_HOST_CLIS ? JSON.parse(process.env.COVEAPP_HOST_CLIS) : {},
  previewCli = process.env.COVEAPP_PREVIEW_CLI,
} = {}) {
  const { publisher, app, version } = release.manifest;
  const key = `${publisher}/${app}/${version}`;
  if (!Buffer.isBuffer(bytes) || bytes.length !== release.bytes || sha(bytes) !== release.digest ||
      release.package_blob_path !== packageBlobPath({ publisher, app, version }, release.digest))
    throw new Error(`Stored archive differs from published release: ${key}`);
  const versionRoot = join(root, "apps", publisher, app, "versions", version);
  const metadata = await readJSON(join(versionRoot, "release.json"));
  const resources = await sourceResources(join(versionRoot, "package"));
  if (digestResources(resources) !== release.source_digest)
    throw new Error(`Source digest differs from published release: ${key}`);
  const signer = verifyArchiveResources({ publisher, app, version, manifest: release.manifest,
    metadata, resources }, bytes);
  if (signer !== (release.signer ?? null))
    throw new Error(`Stored archive signer differs from published release: ${key}`);
  const selectedCLI = metadata.host_version ? hostClis[metadata.host_version] ?? cli : previewCli ?? cli;
  if (!selectedCLI) throw new Error(`Set a compatible Cove CLI to verify ${key}.`);
  await mkdir(join(root, ".artifacts"), { recursive: true });
  const directory = await mkdtemp(join(root, ".artifacts", "browser-app-verify-"));
  try {
    const archive = join(directory, `${version}.coveapp`);
    await writeFile(archive, bytes);
    runCLI(selectedCLI, ["validate", archive]);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

function verifyArchiveResources(item, bytes) {
  const archive = archiveResources(bytes);
  const expectedNames = [...item.resources.keys()];
  if (item.metadata.signing === "ed25519") expectedNames.push("signature.json");
  if (!isDeepStrictEqual([...archive.keys()].sort(compare), expectedNames.sort(compare)))
    throw new Error(`Archive resources differ from App source: ${item.publisher}/${item.app}/${item.version}`);
  for (const [name, sourceBytes] of item.resources)
    if (!archive.get(name).equals(sourceBytes))
      throw new Error(`Archive resource differs from App source: ${item.publisher}/${item.app}/${item.version}/${name}`);
  if (!isDeepStrictEqual(JSON.parse(archive.get("manifest.json").toString("utf8")), item.manifest))
    throw new Error(`Archive manifest differs from App source: ${item.publisher}/${item.app}/${item.version}`);
  if (item.metadata.signing === "ed25519") {
    const signature = JSON.parse(archive.get("signature.json").toString("utf8"));
    if (typeof signature.publicKey !== "string" || !signature.publicKey)
      throw new Error(`Invalid App signature metadata: ${item.publisher}/${item.app}/${item.version}`);
    return signature.publicKey;
  }
  return null;
}

async function archivePaths(directory) {
  const paths = [];
  async function walk(base) {
    for (const entry of await readdir(base, { withFileTypes: true })) {
      const path = join(base, entry.name);
      if (entry.isSymbolicLink()) throw new Error(`Symlink in releases: ${path}`);
      if (entry.isDirectory()) await walk(path);
      else if (entry.isFile()) paths.push(path);
      else throw new Error(`Unsupported release file: ${path}`);
    }
  }
  await walk(directory);
  return paths;
}

export function assertStableReleases(releases) {
  const appKeys = new Set(releases.map((release) => `${release.manifest.publisher}/${release.manifest.app}`));
  for (const key of appKeys) {
    if (!releases.some((release) => `${release.manifest.publisher}/${release.manifest.app}` === key &&
        release.channel === "stable"))
      throw new Error(`Every published App needs at least one stable release: ${key}`);
  }
}

export function assertSignerContinuity(releases) {
  const byApp = new Map();
  for (const release of releases) {
    const key = `${release.publisher}/${release.app}`;
    if (!byApp.has(key)) byApp.set(key, []);
    byApp.get(key).push(release);
  }
  for (const [key, history] of byApp) {
    const signed = history.filter((release) => release.signer);
    if (!signed.length) continue;
    if (new Set(signed.map((release) => release.signer)).size !== 1)
      throw new Error(`Signed App releases must keep the same public key: ${key}`);
    const firstSigned = signed.map((release) => release.version).sort(compareVersions)[0];
    if (history.some((release) => !release.signer && compareVersions(release.version, firstSigned) > 0))
      throw new Error(`A signed App cannot publish a later unsigned version: ${key}`);
  }
}

export async function browserDistribution({
  root = project,
  mode = "check",
  cli,
  channel = "all",
  signingKey = process.env.COVEAPP_SIGNING_KEY,
  signingKeys,
  hostClis,
  buildKeys,
} = {}) {
  if (!["check", "validate", "build", "catalog"].includes(mode)) throw new Error(`Unknown mode: ${mode}`);
  const writeIndex = mode === "build" || mode === "catalog";
  if (!["all", "stable", "previous", "preview"].includes(channel)) throw new Error(`Unknown channel: ${channel}`);
  const configuredCli = cli ?? process.env.COVEAPP_CLI;
  if (mode === "validate" && channel === "all")
    throw new Error("Choose previous, stable, or preview when validating with one Cove CLI.");
  const keyMap = signingKeys ?? (mode === "build" && process.env.COVEAPP_SIGNING_KEYS
    ? JSON.parse(process.env.COVEAPP_SIGNING_KEYS) : {});
  if (!keyMap || typeof keyMap !== "object" || Array.isArray(keyMap) ||
      Object.entries(keyMap).some(([name, path]) =>
        !/^[a-z][a-z0-9-]{0,63}\/[a-z][a-z0-9-]{0,63}$/.test(name) ||
        typeof path !== "string" || !path))
    throw new Error("COVEAPP_SIGNING_KEYS must map publisher/app to private-key paths.");
  const hostCliMap = hostClis ?? (process.env.COVEAPP_HOST_CLIS
    ? JSON.parse(process.env.COVEAPP_HOST_CLIS) : {});
  if (!hostCliMap || typeof hostCliMap !== "object" || Array.isArray(hostCliMap) ||
      Object.entries(hostCliMap).some(([host, path]) =>
        !/^[a-zA-Z0-9][a-zA-Z0-9.+-]*$/.test(host) || typeof path !== "string" || !path))
    throw new Error("COVEAPP_HOST_CLIS must map Cove host versions to CLI paths.");
  const cliFor = (item) => item.metadata?.host_version
    ? hostCliMap[item.metadata.host_version] ?? (mode === "validate" ? configuredCli : cli)
    : process.env.COVEAPP_PREVIEW_CLI ?? configuredCli;
  const selectedBuildKeys = buildKeys === undefined ? null : new Set(buildKeys);
  const indexPath = join(root, "catalog", "browser-app-index.json");
  const priorBytes = await readFile(indexPath);
  if (priorBytes.length > maxIndexBytes)
    throw new Error("Browser App index exceeds the website's 32 MiB limit.");
  const prior = JSON.parse(priorBytes.toString("utf8"));
  if (prior.format !== format || !Array.isArray(prior.releases))
    throw new Error("Invalid browser App index.");
  const previous = new Map(prior.releases.map((release) => [
    `${release.manifest.publisher}/${release.manifest.app}/${release.manifest.version}`, release,
  ]));
  if (previous.size !== prior.releases.length) throw new Error("Duplicate indexed release.");
  const all = await appVersions(root);
  const published = all.filter((item) => item.metadata);
  const unlistedPath = join(root, "catalog", "unlisted-releases.json");
  const unlisted = await exists(unlistedPath) ? await readJSON(unlistedPath) : [];
  if (!Array.isArray(unlisted) || new Set(unlisted).size !== unlisted.length)
    throw new Error("Expected a list of unique unlisted release identities.");
  const publishedKeys = new Set(published.map(releaseKey));
  for (const key of unlisted) {
    if (!publishedKeys.has(key)) throw new Error(`Unknown unlisted release: ${key}`);
  }
  const classificationPath = join(root, "catalog", "app-categories.json");
  const classification = await exists(classificationPath) ? await readJSON(classificationPath) : undefined;
  if (classification === undefined && prior.classification !== undefined)
    throw new Error("The published App classification source is missing.");
  validateAppClassification(classification, new Set(published.map((item) => `${item.publisher}/${item.app}`)));
  for (const item of published) {
    checkMetadata(item);
    const { name, description, capabilities } = item.manifest;
    if (typeof name !== "string" || !name.trim() ||
        typeof description !== "string" ||
        !Array.isArray(capabilities) ||
        !capabilities.every((capability) => typeof capability === "string"))
      throw new Error(`Invalid public App manifest: ${item.publisher}/${item.app}/${item.version}`);
    if (item.metadata.channel !== "preview") await checkVersionedContract(root, item);
  }
  assertStableReleases(published.map((item) => ({ manifest: item.manifest, channel: item.metadata.channel })));
  const channelRank = { stable: 0, previous: 1, preview: 2 };
  published.sort((a, b) =>
    compare(channelRank[a.metadata.channel], channelRank[b.metadata.channel]) ||
    compare(a.app, b.app) || compare(a.publisher, b.publisher) || compareVersions(a.version, b.version));
  const releases = [];
  const signatures = [];
  const staged = [];
  const created = [];
  let stageIndex = 0;
  let staging;
  try {
    if (writeIndex) {
      await mkdir(join(root, ".artifacts"), { recursive: true });
      staging = await mkdtemp(join(root, ".artifacts", "browser-app-build-"));
    }
    for (const item of published) {
      const key = `${item.publisher}/${item.app}/${item.version}`;
      const target = join(root, "releases", item.publisher, item.app, `${item.version}.coveapp`);
      const saved = previous.get(key);
      const archived = await exists(target);
      const shouldBuild = mode === "build" && (!saved || selectedBuildKeys?.has(key));
      const selectedKey = keyMap[`${item.publisher}/${item.app}`] ?? signingKey;
      const deferSignedBuild = shouldBuild && saved?.package_blob_path &&
        item.metadata.signing === "ed25519" && !selectedKey &&
        process.env.COVEAPP_SKIP_SIGNED_REBUILD === "1";
      let raw;
      if (shouldBuild && !deferSignedBuild) {
        const selectedCLI = cliFor(item);
        if (!selectedCLI) throw new Error(`Set a compatible Cove CLI for ${key}.`);
        const output = join(staging, `release-${stageIndex++}.coveapp`);
        raw = await stageNewRelease(selectedCLI, item, output, selectedKey, root);
        if (archived) {
          if (!(await readFile(target)).equals(raw))
            throw new Error(`Preexisting archive differs from the reproducible build: ${key}`);
        } else staged.push({ output, target });
      } else if (archived) {
        raw = await readFile(target);
      } else if (!saved?.package_blob_path) {
        throw new Error(`Published archive is missing: ${key}`);
      }
      if (raw && raw.subarray(0, 2).toString() !== "PK")
        throw new Error(`Release is not a ZIP archive: ${key}`);
      if (raw && raw.length > maxArchiveBytes)
        throw new Error(`Release exceeds the website's 32 MiB archive limit: ${key}`);
      if (!raw && (!/^[a-f0-9]{64}$/.test(saved.digest) ||
          !Number.isSafeInteger(saved.bytes) || saved.bytes < 2 || saved.bytes > maxArchiveBytes ||
          saved.package_blob_path !== packageBlobPath(item, saved.digest)))
        throw new Error(`Invalid Blob package metadata: ${key}`);
      const resources = raw ? await sourceResources(item.source) : null;
      const signer = raw ? verifyArchiveResources({ ...item, resources }, raw) : saved.signer ?? null;
      if (item.metadata.signing === "ed25519" && !signer)
        throw new Error(`Signed release lacks a signer: ${key}`);
      if (item.metadata.signing !== "ed25519" && signer)
        throw new Error(`Unsigned release has a signer: ${key}`);
      signatures.push({ publisher: item.publisher, app: item.app, version: item.version, signer });
      const { signing: _signing, ...publicMetadata } = item.metadata;
      const release = {
        manifest: item.manifest,
        ...publicMetadata,
        download_url: `/apps/${key}.coveapp`,
        digest: raw ? sha(raw) : saved.digest,
        source_digest: item.digest,
        bytes: raw ? raw.length : saved.bytes,
      };
      if (saved?.package_blob_path || !saved)
        release.package_blob_path = packageBlobPath(item, release.digest);
      if (signer) release.signer = signer;
      if (saved && JSON.stringify(saved) !== JSON.stringify(release))
        throw new Error(`Published release is immutable; use a new version: ${key}`);
      releases.push(release);
    }
    assertSignerContinuity(signatures);
    if (releases.length !== previous.size && mode !== "build")
      throw new Error("Index and source release counts differ.");
    for (const key of previous.keys())
      if (!releases.some((release) => `${release.manifest.publisher}/${release.manifest.app}/${release.manifest.version}` === key))
        throw new Error(`Published release was removed: ${key}`);
    const expectedArchives = new Set(releases.map((release) =>
      join(root, "releases", release.manifest.publisher, release.manifest.app,
        `${release.manifest.version}.coveapp`)));
    for (const path of await archivePaths(join(root, "releases")))
      if (!expectedArchives.has(path))
        throw new Error(`Unindexed release archive: ${relative(root, path).split(sep).join("/")}`);
    const output = { format, releases };
    if (classification !== undefined) output.classification = classification;
    if (unlisted.length) output.unlisted_releases = unlisted;
    const outputBytes = Buffer.from(JSON.stringify(output, null, 2) + "\n");
    if (outputBytes.length > maxIndexBytes)
      throw new Error("Browser App index exceeds the website's 32 MiB limit.");
    if (!writeIndex && JSON.stringify(prior) !== JSON.stringify(output))
      throw new Error("Catalog differs from App source, storefront settings, or release archive.");
    if (mode === "validate" || mode === "build") {
      for (const item of all) {
        const selectedChannel = item.metadata?.channel ?? "preview";
        if (mode === "validate" && channel !== "all" && selectedChannel !== channel) continue;
        const selectedCLI = cliFor(item);
        if (!selectedCLI) throw new Error(`Set a compatible Cove CLI for ${item.publisher}/${item.app}.`);
        runCLI(selectedCLI, ["validate", item.source]);
        if (item.metadata) {
          const target = join(root, "releases", item.publisher, item.app, `${item.version}.coveapp`);
          const stagedEntry = staged.find((entry) => entry.target === target);
          if (stagedEntry || await exists(target))
            runCLI(selectedCLI, ["validate", stagedEntry?.output ?? target]);
        }
      }
    }
    if (writeIndex) {
      for (const entry of staged) {
        await mkdir(dirname(entry.target), { recursive: true });
        await link(entry.output, entry.target);
        created.push(entry.target);
      }
      const stagedIndex = join(staging, "browser-app-index.json");
      await writeFile(stagedIndex, outputBytes);
      await rename(stagedIndex, indexPath);
    }
    return releases;
  } catch (error) {
    for (const target of created.reverse()) await rm(target, { force: true });
    throw error;
  } finally {
    if (staging) await rm(staging, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const mode = process.argv[2] ?? "check";
  const channel = mode === "validate" ? process.argv[3] ?? "all" : "all";
  const baselineRef = mode === "build" ? process.argv[3] : undefined;
  const buildKeys = baselineRef
    ? addedBlobReleaseKeys(await readJSON(join(project, "catalog", "browser-app-index.json")),
      readCatalogAtRef(project, baselineRef)) : undefined;
  const releases = await browserDistribution({ mode, channel, buildKeys });
  console.log(`${releases.length} browser App releases verified${["build", "catalog"].includes(mode) ? "; catalog updated" : ""}.`);
}
