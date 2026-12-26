import { createHash } from "node:crypto";
import { appendFile, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const project = fileURLToPath(new URL("../", import.meta.url));
const pinnedStableHosts = new Map([
  ["0.1.0-beta.15", "81624d0adbbcee8ba3b4e7567ae7e7ee892a8322"],
  ["0.1.0-beta.16", "23b3d9d17b74bfb0652804dfc2173627667fee26"],
  ["0.1.0-beta.17", "ee24edc53d36544826f92289f6a66e201acf3d58"],
  ["0.1.0-beta.18", "c9f2f68c450955ba54c83dfd83f9efd297fed725"],
  ["0.1.0-beta.20", "7f27289d510ea94838a25e69597d86b657c19dee"],
  ["0.1.0-beta.21", "3c51b430f26b4e09ba477624b11ac42773d90c39"],
  ["0.1.0-beta.25", "88a97b45e0df1a2ca8a0424edb53b5672c1fc9dd"],
  ["0.1.0-beta.26", "a6522258544a906a5c0f0df6fb6c0fe66fd6ec14"],
  ["0.1.0-beta.27", "791a766e0bfb9aac1db1726a3faa44a00ccdf5e3"],
  ["0.1.0-beta.28", "d27effff92a8372027256eaaa5b5936a51fe81ea"],
  ["0.1.0-beta.29", "fcfa154244b105fa9d467547e11477b52c9144f9"],
  ["0.1.0-beta.30", "c481aaef85ab14294143986fc77d9ed787bdd35f"],
]);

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

for (const [host, source] of pinnedStableHosts)
  if (await revision(host, "stable") !== source)
    throw new Error(`The published ${host} stable CLI source revision cannot change.`);
const preview = await revision("preview", "preview");
const index = JSON.parse(await readFile(join(project, "catalog/browser-app-index.json"), "utf8"));
if (index.releases.some((release) => release.channel !== "preview" &&
    !pinnedStableHosts.has(release.host_version)))
  throw new Error("Add a pinned CI validator before publishing a new stable host version.");
const output = `previous_ref=${pinnedStableHosts.get("0.1.0-beta.15")}\n` +
  `stable_ref=${pinnedStableHosts.get("0.1.0-beta.16")}\n` +
  `beta17_ref=${pinnedStableHosts.get("0.1.0-beta.17")}\n` +
  `beta18_ref=${pinnedStableHosts.get("0.1.0-beta.18")}\n` +
  `beta20_ref=${pinnedStableHosts.get("0.1.0-beta.20")}\n` +
  `beta21_ref=${pinnedStableHosts.get("0.1.0-beta.21")}\n` +
  `beta25_ref=${pinnedStableHosts.get("0.1.0-beta.25")}\nbeta26_ref=${pinnedStableHosts.get("0.1.0-beta.26")}\nbeta27_ref=${pinnedStableHosts.get("0.1.0-beta.27")}\nbeta28_ref=${pinnedStableHosts.get("0.1.0-beta.28")}\nbeta29_ref=${pinnedStableHosts.get("0.1.0-beta.29")}\nbeta30_ref=${pinnedStableHosts.get("0.1.0-beta.30")}\npreview_ref=${preview}\n`;
if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, output);
else process.stdout.write(output);
