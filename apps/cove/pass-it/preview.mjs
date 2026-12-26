// Portable, self-contained browser preview. Use the normal standalone path
// in bridge.js so the preview never fabricates Chat or its permissions.
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

const pkg = new URL("./versions/0.1.2/package/", import.meta.url);
const output = resolve(process.env.PASS_IT_OUT || fileURLToPath(new URL("../../../.artifacts/pass-it/", import.meta.url)));
await mkdir(output, { recursive:true });
const read = file => readFile(new URL(file, pkg), "utf8");
let html = await read("index.html");
let js = "";
for (const [, tag, file] of html.matchAll(/(<script (?:defer )?src="([^"]+)"><\/script>)/g)) {
  if (file !== "/cove-sdk.js") js += (await read(file)) + "\n";
  if (file === "vendor/encode.js") js += (await read("vendor/decode.js")) + "\n";
  html = html.replace(tag, "");
}
for (const [tag, file] of html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)) {
  const css = await read(file);
  html = html.replace(tag, () => "<style>" + css + "</style>");
}
const art = {};
for (const [file, type] of Object.entries({
  "icon.png": "png", "grain.svg": "svg+xml", "send.webp": "webp", "receive.webp": "webp",
})) {
  const path = "assets/" + file;
  const src = "data:image/" + type + ";base64," + (await readFile(new URL(path,pkg))).toString("base64");
  if (type === "webp") {
    const key = file.split(".")[0];
    art[key] = src;
    html = html.replaceAll('url("'+path+'")', "var(--art-"+key+")")
      .replaceAll('href="'+path+'"', 'data-art="'+key+'"');
  } else html = html.replaceAll(path, src);
}
const start = "(() => { const art=" + JSON.stringify(art) + ";\n" +
  "for (const [name,src] of Object.entries(art)) document.documentElement.style.setProperty('--art-'+name, 'url('+src+')');\n" +
  "for (const image of document.querySelectorAll('[data-art]')) image.setAttribute('href', art[image.dataset.art]); })();\n";
const license = await read("vendor/LICENSE.txt");
const scripts = "<script>\n/* " + license + " */\n" + start + js.replace(/<\/script/gi,"<\\/script") + "</script>";
await writeFile(join(output,"pass-it.html"), html.replace("</body>", () => scripts + "\n</body>"));
