// Use the CLI for the targeted host. Compatibility packages sort below the
// full build, allowing the normal update path after a host upgrade.
import { execFileSync } from "node:child_process";
import { copyFile, cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const legacy = process.argv.includes("--beta22");
const cli = process.env.COVEAPP_CLI || "coveapp";
const source = fileURLToPath(new URL("./versions/0.1.2/package/", import.meta.url));
const output = resolve(process.env.PASS_IT_OUT || fileURLToPath(new URL("../../../.artifacts/pass-it/", import.meta.url)));
const dir = await mkdtemp(join(tmpdir(), "pass-it-build-"));
try {
  await mkdir(output, { recursive: true });
  const input = legacy ? join(dir, "package") : source;
  if (legacy) {
    await cp(source, input, { recursive: true });
    const file = join(input, "manifest.json");
    const manifest = JSON.parse(await readFile(file, "utf8"));
    manifest.min_host_version = "0.1.0-beta.22";
    manifest.version = "0.0.11";
    manifest.capabilities = ["chat.attach"];
    delete manifest.views.accepts;
    delete manifest.views.suggestFor;
    await writeFile(file, JSON.stringify(manifest, null, 2) + "\n");
  }
  const archive = join(output, legacy ? "pass-it-beta22.coveapp" : "pass-it.coveapp");
  const run = (...args) => execFileSync(cli, args, { stdio: "inherit" });
  run("validate", input);
  const staged = join(dir, "staged.coveapp");
  run("pack", input, staged);
  run("validate", staged);
  await copyFile(staged, archive);
  console.log("Wrote", archive);
} finally {
  await rm(dir, { recursive: true, force: true });
}
