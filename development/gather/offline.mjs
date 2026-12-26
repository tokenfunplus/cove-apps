import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const dir = new URL("../../apps/cove/gather/versions/1.1.0/package/", import.meta.url);
const read = (file, enc = "utf8") => readFileSync(new URL(file, dir), enc);
const output = process.argv[2];
if (!output) throw Error("Specify the output directory.");
let html = read("index.html")
  .replace(/<script\s+src="\/cove-sdk\.js"><\/script>/, "")
  .replace(
    /<link\s+rel="stylesheet"\s+href="([^"]+)"\s*\/?>/g,
    (_, file) =>
      "<style>" +
      read(file).replace(
        /url\(([\w-]+\.woff2)\)/g,
        (_, font) => "url(data:font/woff2;base64," + read(font, "base64") + ")",
      ) +
      "</style>",
  )
  .replace(
    /<script\s+src="([^"]+)"><\/script>/g,
    (_, file) => "<script>" + read(file).replace(/<\/script/gi, "<\\/script") + "\n</script>",
  );
html +=
  "\n<!--\n" +
  ["pdf", "three", "geist", "instrument", "lucide"]
    .map((name) => read(name + "-license.txt").replaceAll("--", "—"))
    .join("\n") +
  "\n-->\n";
writeFileSync(join(output, "Gather.html"), html);
