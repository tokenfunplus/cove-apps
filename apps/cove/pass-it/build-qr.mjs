// Rebuild both offline bundles without installing anything in the workspace.
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const output = fileURLToPath(new URL("./versions/0.1.2/package/vendor/", import.meta.url));
const temp = await mkdtemp(join(tmpdir(), "pass-it-codec-"));
const pkg = "@nuintun/qrcode";
const version = "5.1.0";
try {
  execFileSync("npm", [
    "install", "--ignore-scripts", "--no-fund", "--no-audit", "--save-exact",
    pkg + "@" + version, "tslib@2.9.1", "esbuild@0.25.12",
  ], { cwd: temp, stdio: "inherit" });
  const require = createRequire(join(temp, "package.json"));
  const { build } = require("esbuild");
  const dir = join(temp, "node_modules", pkg);

  // FinderPatternFinder#groups enumerates triples. Bound the combinatorial search on
  // extremely noisy images since the host does not allow a separate worker.
  const finder = join(dir, "esm/detector/FinderPatternFinder.js");
  const source = await readFile(finder, "utf8");
  const bounded = source.replace("const { length } = patterns;", "patterns.length = Math.min(patterns.length, 48); const { length } = patterns;");
  if (bounded === source) throw new Error("Inspect the detector before upgrading");
  await writeFile(finder, bounded);

  for (const [name, members] of Object.entries({
    encode: "Encoder, Byte, Charset",
    decode: "Decoder, Detector, grayscale, binarize",
  })) {
    const result = await build({
      absWorkingDir: temp,
      stdin: { contents: 'export { ' + members + ' } from "@nuintun/qrcode"', resolveDir: temp },
      bundle: true, format: "iife", platform: "browser", target: "es2022",
      globalName: name === "encode" ? "PassEncoder" : "PassDecoder",
      charset: "ascii", minify: true, legalComments: "none",
      banner: { js: "/*! " + pkg + " " + version + " | MIT | See vendor/LICENSE.txt */" },
      metafile: true, write: false,
    });
    if (Object.keys(result.metafile.inputs).some(input => input !== "<stdin>" && !input.startsWith("node_modules/" + pkg + "/"))) {
      throw new Error("Check new third-party dependencies and licenses");
    }
    await writeFile(join(output, name + ".js"), result.outputFiles[0].contents);
  }
  const license = await readFile(join(dir, "LICENSE"), "utf8");
  await writeFile(join(output, "LICENSE.txt"),
    pkg + " " + version + "\nhttps://github.com/nuintun/qrcode\nBundled with a finder-pattern limit for PASS IT!\n\n" + license);
} finally {
  await rm(temp, { recursive: true, force: true });
}
