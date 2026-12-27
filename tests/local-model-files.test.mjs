import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { modelRoots, prepareModels } from "./local-model-files.mjs";

const sha = text => createHash("sha256").update(text).digest("hex");
const artifact = (filename, data) => ({ filename, bytes: Buffer.byteLength(data), sha256: sha(data) });
const installed = { runtime_ready: true, state: "installed" };
const chat = { id: "chat", role: "chat", ...artifact("model.gguf", "good"), ...installed };
const name = chat.sha256 + ".gguf";
async function sandbox(t) {
  const dir = await mkdtemp(join(tmpdir(), "model-check-"));
  t.after(() => rm(dir, {recursive: true, force: true}));
  return ["output", "old", "valid"].map(name => join(dir, name));
}

test("explicit model roots are isolated, and empty entries never select the working directory", () => {
  const env = { COVE_TEST_MODEL_DIRS: ":/first::/second:/first:", COVE_DATA_DIR: "/custom" };
  assert.deepEqual(modelRoots(env, "/home"), ["/first", "/second"]);
  env.COVE_TEST_MODEL_DIRS = "";
  assert.deepEqual(modelRoots(env, "/home"), ["/custom/models",
    ...["cove", "Cove", "Cove Morsel"].map(n => join("/home/Library/Application Support", n, "models"))]);
});

test("same-size corrupt and empty roots cannot shadow valid weights or copy unrelated state", async t => {
  const [target, old, valid] = await sandbox(t);
  const empty = join(old, "empty");
  for (const root of [old, empty, valid]) await mkdir(join(root, chat.id), {recursive: true});
  await writeFile(join(old, chat.id, name), "oops");
  await writeFile(join(valid, chat.id, name), "good");
  await writeFile(join(valid, chat.id, "unrelated"), "ignored");
  const list = async () => [chat];
  assert.deepEqual(await prepareModels(list, target, ["chat"], ["missing"], [empty, old, valid]), ["chat"]);
  assert.deepEqual(await readdir(join(target, chat.id)), [name]);
  assert.equal(await readFile(join(target, chat.id, name), "utf8"), "good");
});

test("vision and optional processing bundles require ordered hashes and complete files", async t => {
  const [target, old, valid] = await sandbox(t);
  const files = [artifact("first.onnx", "first"), artifact("extra.bin", "extra")];
  const key = sha(files[0].sha256 + files[1].sha256);
  const vision = { ...chat, ...files[0], id: "vision", projector: files[1], bytes: 10 };
  const tool = { ...vision, id: "tool", role: "tool", projector: undefined, sha256: key };
  const list = async () => [vision, tool];
  for (const model of [vision, tool]) {
    for (const root of [old, valid]) {
      const dir = join(root, model.id, key);
      await mkdir(dir, {recursive: true});
      await writeFile(join(dir, ".installed.json"), JSON.stringify({sha256: key, files, ignored: true}));
      await writeFile(join(dir, "first.onnx"), "first");
      if (root === valid) await writeFile(join(dir, "extra.bin"), "extra");
    }
  }
  await assert.rejects(prepareModels(list, target, ["vision"], [], [old]), /vision .*incomplete/);
  assert.deepEqual(await prepareModels(list, target, ["vision"], ["tool"], [old, valid]), ["vision", "tool"]);
  for (const id of ["vision", "tool"]) {
    const dir = join(target, id, key);
    assert.deepEqual(JSON.parse(await readFile(join(dir, ".installed.json"), "utf8")), {sha256: key, files});
    assert.equal(await readFile(join(dir, "extra.bin"), "utf8"), "extra");
  }
});

test("reject symlinks, separate runtime failures and avoid disclosing local paths", async t => {
  const [target, old] = await sandbox(t);
  await mkdir(join(old, chat.id), {recursive: true});
  await writeFile(join(old, "other"), "good");
  await symlink(join(old, "other"), join(old, chat.id, name));
  const list = async () => [chat, { ...chat, id: "speech", runtime_ready: false }, {...chat, id: "ocr"}];
  await assert.rejects(prepareModels(list, target, ["chat", "speech", "ocr"], [], [old]), error => {
    assert.match(error.message, /chat .*invalid weights.*speech .*runtime unavailable.*ocr .*missing/);
    assert.ok(!error.message.includes(old));
    return true;
  });
});

test("the isolated host must recognize the staged model", async t => {
  const [target, old] = await sandbox(t);
  await mkdir(join(old, chat.id), {recursive: true});
  await writeFile(join(old, chat.id, name), "good");
  const list = async () => [{...chat, state: "not_installed"}];
  await assert.rejects(prepareModels(list, target, ["chat"], [], [old]), /host rejected staged model/);
});
