import { createHash } from "node:crypto";
import { constants, createReadStream } from "node:fs";
import { copyFile, lstat, mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { delimiter, join } from "node:path";

export function modelRoots(env = process.env, home = homedir()) {
  const explicit = env.COVE_TEST_MODEL_DIRS?.split(delimiter).filter(dir => dir.trim());
  if (explicit?.length) return [...new Set(explicit)];
  const roots = ["cove", "Cove", "Cove Morsel"].map(name =>
    join(home, "Library/Application Support", name, "models"));
  if (env.COVE_DATA_DIR?.trim()) roots.unshift(join(env.COVE_DATA_DIR, "models"));
  return [...new Set(roots)];
}

const sha = text => createHash("sha256").update(text).digest("hex");
const digest = /^[a-f0-9]{64}$/;

async function matches(dir, { filename, bytes, sha256 }) {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(filename) || !digest.test(sha256)) return false;
  const path = join(dir, filename);
  const info = await lstat(path);
  if (!info.isFile() || info.size !== bytes) return false;
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest("hex") === sha256;
}

// The host pins plain GGUF files by content hash and bundles by the ordered artifact hashes.
async function candidate(dir, model) {
  if (model.role === "chat" && !model.projector) {
    const file = { ...model, filename: model.sha256 + ".gguf" };
    if (await matches(dir, file)) return { dir, files: [file] };
    return;
  }
  const key = model.projector ? sha(model.sha256 + model.projector.sha256) : model.sha256;
  dir = join(dir, key);
  if (!(await lstat(dir)).isDirectory()) return;
  const path = join(dir, ".installed.json");
  const info = await lstat(path);
  if (!info.isFile() || info.size > 65536) return;
  const marker = JSON.parse(await readFile(path, "utf8"));
  if (marker.sha256 !== key || !Array.isArray(marker.files)) return;
  const files = marker.files.map(({ filename, bytes, sha256 }) => ({ filename, bytes, sha256 }));
  if (files[0]?.filename !== model.filename ||
      (model.projector && files[1]?.filename !== model.projector.filename) ||
      files.reduce((sum, f) => sum + f.bytes, 0) !== model.bytes ||
      sha(files.map(f => f.sha256).join("")) !== key) return;
  for (const file of files) if (!await matches(dir, file)) return;
  return { dir, files, key };
}

async function stage(model, roots, target) {
  if (!model) return "unknown to this host";
  if (!model.runtime_ready) return "runtime unavailable";
  if (!/^[a-z0-9-]+$/.test(model.id) || !digest.test(model.sha256)) return "invalid registry entry";
  let reason = "missing";
  for (const root of roots) {
    const dir = join(root, model.id);
    let source;
    try {
      const info = await lstat(dir);
      reason = "incomplete or invalid weights";
      if (info.isDirectory()) source = await candidate(dir, model);
    } catch (error) {
      if (error.code === "EACCES" || error.code === "EPERM") reason = "weights inaccessible";
    }
    if (!source) continue;
    const dest = join(target, model.id, source.key || "");
    try {
      await mkdir(dest, { recursive: true });
      for (const { filename } of source.files) {
        await copyFile(join(source.dir, filename), join(dest, filename), constants.COPYFILE_FICLONE | constants.COPYFILE_EXCL);
      }
      if (source.key) await writeFile(join(dest, ".installed.json"),
        JSON.stringify({sha256: source.key, files: source.files}), { flag: "wx" });
    } catch {
      throw new Error("Could not stage local model " + model.id);
    }
    return;
  }
  return reason;
}

export async function prepareModels(list, target, required, optional = [], roots = modelRoots()) {
  const registry = await list();
  const staged = [], errors = [];
  for (const id of new Set([...required, ...optional])) {
    const problem = await stage(registry.find(m => m.id === id), roots, target);
    if (!problem) staged.push(id);
    else if (required.includes(id)) errors.push(id + " (" + problem + ")");
    else console.log("Skipping optional model", id, problem);
  }
  const current = await list();
  const ready = staged.filter(id => current.some(m => m.id === id && m.state === "installed" && m.runtime_ready));
  for (const id of staged) if (!ready.includes(id)) errors.push(id + " (host rejected staged model)");
  if (errors.length) throw new Error("Local model check failed for " + errors.join(", "));
  return ready;
}
