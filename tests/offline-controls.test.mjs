import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = file => readFileSync(file, "utf8");
const index = JSON.parse(read(join(root, "catalog/browser-app-index.json")));
const latest = new Map();
for (const {channel, manifest: app} of index.releases) {
  if (channel !== "stable") continue;
  const key = app.publisher + "/" + app.app;
  const previous = latest.get(key);
  if (!previous || app.version.localeCompare(previous.version, "en", {numeric:true}) > 0)
    latest.set(key, app);
}

test("stable app surfaces ship their offline control styles and picker implementations", () => {
  const styles = /<(?:dialog|progress|details)\b|<input\b[^>]*\btype=["']?(?:checkbox|radio|range|search|number)\b/;
  const widgets = /<(?:select|datalist)\b|<input\b[^>]*\btype=["']?(?:date|time|month|week|color|datetime-local)\b|\.type\s*=\s*["'](?:date|time|color)["']|(?:element|el|node|createElement)\(["']select["']/;
  for (const [id, app] of latest) {
    const dir = resolve(root, "apps", id, "versions", app.version, "package");
    const files = readdirSync(dir).filter(f => /\.(js|html)$/.test(f) && !["cove-controls.js","PageSkiff.html","pdf.js"].includes(f));
    const source = files.map(f => read(join(dir, f))).join("\n");
    const picker = widgets.test(source);
    if (!picker && !styles.test(source)) continue;
    const css = read(join(dir, "cove-controls.css"));
    assert.match(css, /appearance:\s*none/, id);
    for (const name of files.filter(f => f.endsWith(".html"))) {
      const page = read(join(dir, name));
      assert.match(page, /<link\b[^>]*href="cove-controls\.css"/, id + "/" + name);
      if (picker) {
        assert.match(page, /<script\b[^>]*src="cove-controls\.js"/, id + "/" + name);
        assert.match(read(join(dir, "cove-controls.js")), /cv-choice/, id);
      }
    }
  }
});
