import { createHash } from "node:crypto";
import { appendFile, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const project = fileURLToPath(new URL("../", import.meta.url));
const stableHostVersion = "0.1.0-beta.15";
const stableSourceRevision = "81624d0adbbcee8ba3b4e7567ae7e7ee892a8322";

async function revision(directory, channel) {
  const root = join(project, "contracts", directory);
  const contract = JSON.parse(await readFile(join(root, "contract.json"), "utf8"));
  const schema = await readFile(join(root, "browser-app-manifest.schema.json"));
  const digest = createHash("sha256").update(schema).digest("hex");
  if (contract.format !== "cove-app-author-kit/1" || contract.channel !== channel ||
      contract.source_dirty !== false || !/^[0-9a-f]{40}$/.test(contract.source_revision) ||
      contract.files?.["browser-app-manifest.schema.json"] !== digest)
    throw new Error(`Invalid ${channel} author-kit source revision or schema snapshot.`);
  return contract.source_revision;
}

const stable = await revision(stableHostVersion, "stable");
const preview = await revision("preview", "preview");
if (stable !== stableSourceRevision)
  throw new Error("The published beta.15 stable CLI source revision cannot change.");
const index = JSON.parse(await readFile(join(project, "catalog/browser-app-index.json"), "utf8"));
if (index.releases.some((release) => release.channel === "stable" &&
    release.host_version !== stableHostVersion))
  throw new Error("Add a pinned CI validator before publishing a new stable host version.");
const output = `stable_ref=${stable}\npreview_ref=${preview}\n`;
if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, output);
else process.stdout.write(output);
