import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const pkg = new URL(
  "../apps/cove/bay/versions/1.5.0/package/",
  import.meta.url,
);
const source = [
  "language.js",
  "logic.js",
  "navigation.js",
  "view.js",
  "samples.js",
]
  .map((file) => readFileSync(new URL(file, pkg), "utf8"))
  .join("\n");
const {
  sampleHomes,
  sampleViewpoint,
  example,
  verify,
  issues,
  packRoom,
  unpackRoom,
  footprintTile,
  scene,
  footprint,
  bayRoute,
  make,
} = runInNewContext(
  source +
    "\n;({sampleHomes,sampleViewpoint,example,verify,issues,packRoom,unpackRoom,footprintTile,scene,footprint,bayRoute,make})",
  { structuredClone, esc: String },
);
const copy = structuredClone;
const versions = (layout) => [layout, { ...layout, items: [] }];

test("Bay offers five independent furnished homes alongside the original Sunroom", () => {
  const homes = sampleHomes();
  assert.equal(homes.length, 6);
  assert.equal(new Set(homes.map((h) => h.layout.title)).size, 6);
  const furnished = homes.filter((h) => h.layout.partitions?.length);
  assert.equal(furnished.length, 5);
  assert.deepEqual(
    homes.find((h) => !h.layout.partitions?.length).layout,
    example(),
  );
  for (const { layout, caption, viewpoint } of furnished) {
    assert.ok(caption.trim());
    assert.equal(viewpoint.length, 4);
    assert.ok(viewpoint.every(Number.isFinite));
    for (const type of ["bed", "sofa", "kitchen", "dining", "bath", "vanity"])
      assert.ok(
        layout.items.some((item) => item.type === type),
        layout.title + " lacks " + type,
      );
  }
  const original = copy(homes);
  furnished[0].layout.items.length = 0;
  furnished[0].layout.partitions[0].x++;
  assert.deepEqual(copy(sampleHomes()), original);
});

test("Bay sample layouts are conflict-free and round-trip through JSON and Chat with or without furniture", () => {
  for (const home of sampleHomes())
    for (const layout of versions(home.layout)) {
      assert.deepEqual(copy(issues(layout)), [], layout.title);
      const draft = {
        ...layout,
        title: layout.title + " \u5bb6\u00b7\uc9d1\u00b7\u3044\u3048",
      };
      assert.deepEqual(
        copy(verify(JSON.parse(JSON.stringify(draft)))),
        copy(draft),
      );
      assert.deepEqual(copy(unpackRoom(packRoom(draft))), copy(draft));
    }
});

test("Bay draws finite sample thumbnails, plans and models, with local SVG paint references", () => {
  for (const home of sampleHomes())
    for (const layout of versions(home.layout)) {
      for (const svg of [
        footprintTile(layout),
        scene(layout, false, null, false, { labels: false }),
        scene(layout, true),
      ]) {
        assert.match(svg, /<svg\b/);
        assert.doesNotMatch(
          svg,
          /NaN|undefined|Infinity|(?:rx|ry|width|height)="-/,
        );
        const ids = new Set(
          Array.from(svg.matchAll(/\bid="([^"]+)"/g), (m) => m[1]),
        );
        for (const [, id] of svg.matchAll(/url\(#([^)]+)\)/g))
          assert.ok(ids.has(id), layout.title + " missing paint " + id);
      }
    }
});

// Match the walker's maximum step and use the same circular collision test.
// Begin at the actual doorway. Falling back to map placement would conceal
// a blocked entrance or a piece of furniture sealing a room.
function flood(layout, route) {
  const step = 4;
  const cols = Math.ceil(layout.w / step),
    rows = Math.ceil(layout.d / step);
  const key = (x, z) => Math.round(z / step) * cols + Math.round(x / step);
  const grid = new Uint8Array(cols * rows);
  for (let i = 0; i < grid.length; i++)
    grid[i] = route.clear((i % cols) * step, Math.floor(i / cols) * step);
  const queue = [];
  function visit(i) {
    if (grid[i] !== 1) return;
    grid[i] = 2;
    queue.push(i);
  }
  visit(key(layout.offset + layout.door * 0.6, layout.d - 26));
  assert.equal(queue.length, 1, layout.title + " entrance");
  for (const i of queue) {
    visit(i - 1);
    visit(i + 1);
    visit(i - cols);
    visit(i + cols);
  }
  if (!layout.items.length)
    assert.ok(!grid.includes(1), layout.title + " has isolated floor space");
  return (x, z) =>
    x >= 0 && x <= layout.w && z >= 0 && z <= layout.d && grid[key(x, z)] === 2;
}

// Probe the usable face of each fixture. Beds need access from at least
// one long side.
function approachable(item, reached) {
  const { x, y, r } = item,
    { w, d } = footprint(item);
  const sides = item.type === "bed" ? [1, 3] : [0];
  return sides.some((side) => {
    const face = (side + r) % 4;
    return [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8].some((t) =>
      reached(
        [x + w * t, x - 20, x + w * t, x + w + 20][face],
        [y + d + 20, y + d * t, y - 20, y + d * t][face],
      ),
    );
  });
}

test("Bay visitors can walk from each entrance to all rooms, viewpoints, beds and working fixtures", () => {
  for (const home of sampleHomes())
    for (const layout of versions(home.layout)) {
      const route = bayRoute(layout);
      const reached = flood(layout, route);
      if (home.viewpoint) {
        assert.ok(route.clear(...home.viewpoint), layout.title + " camera");
        assert.ok(
          reached(...home.viewpoint),
          layout.title + " camera is isolated",
        );
      }
      for (const item of layout.items) {
        if (["rug", "lamp", "plant", "table"].includes(item.type)) continue;
        assert.ok(
          approachable(item, reached),
          layout.title + " cannot reach " + item.type + " " + item.id,
        );
      }
    }
});

test("Bay keeps a sample view after renaming but drops it when the camera is obstructed or walls change", () => {
  for (const { layout, viewpoint } of sampleHomes()) {
    const start = (plan) => sampleViewpoint(plan, bayRoute(plan));
    assert.deepEqual(start({ ...layout, title: "My room" }), viewpoint);
    if (!viewpoint) continue;
    const [x, z] = viewpoint;
    assert.equal(
      start({ ...layout, items: [make("box", 1, x - 20, z - 20)] }),
      undefined,
    );
    assert.equal(
      start({ ...layout, partitions: layout.partitions.slice(1) }),
      undefined,
    );
  }
});

test("Bay translates sample and tool labels without changing placeholder counts or user text", () => {
  const keys = new Map();
  for (const name of [
    "words",
    "walk-words",
    "trace-words",
    "records-words",
    "studio-words",
    "materials-words",
    "space-words",
  ]) {
    runInNewContext(readFileSync(new URL(name + ".js", pkg), "utf8"), {
      registerBayWords(entries) {
        const args = (s) =>
          s
            .match(/\{\d+\}/g)
            ?.sort()
            .join() || "";
        for (const [key, translations] of Object.entries(entries)) {
          assert.equal(translations.length, 3);
          for (const value of translations) {
            assert.ok(value.trim(), key);
            assert.equal(args(key), args(value), key);
          }
          assert.ok(!keys.has(key), "Duplicate language key " + key);
          keys.set(key, translations);
        }
      },
    });
  }
  for (const file of [
    "app",
    "base",
    "logic",
    "inline",
    "samples",
    "records",
    "trace",
    "walk",
    "language",
    "studio",
    "space",
    "materials",
    "arrange",
    "film",
  ]) {
    const js = readFileSync(new URL(file + ".js", pkg), "utf8");
    for (const [, key] of js.matchAll(/\btr\(\s*"([^"]+)"/g))
      assert.ok(keys.has(key), key);
  }
  for (const [language, tag] of [
    ["zh-CN", "zh-Hans"],
    ["ko-KR", "ko"],
    ["ja-JP", "ja"],
    ["fr", "en"],
  ]) {
    const { tr, locale, parseSize, sampleHomes } = runInNewContext(
      source +
        "\nregisterBayWords(data);({tr,locale:bayLanguage,parseSize,sampleHomes})",
      { data: Object.fromEntries(keys), navigator: { language } },
    );
    assert.equal(locale, tag);
    for (const key of [
      "Sample layouts",
      "Walk in",
      "Day",
      "Night",
      "Undo",
      "Open layout file",
      "Save layout",
      "Studio",
    ]) {
      assert.equal(tr(key) === key, tag === "en", key);
    }
    assert.equal(sampleHomes()[0].layout.title, tr("Studio"));
    assert.ok(
      tr("{0} crosses a partition.", "Title {1} $&").includes("Title {1} $&"),
    );
    for (const text of [
      "\u5bbd120\u5398\u7c73 \u6df1\u5ea660\u5398\u7c73",
      "\ud3ed 120cm \uae4a\uc774 60cm",
      "\u5e45120cm \u5965\u884c\u304d60cm",
    ]) {
      assert.deepEqual(copy(parseSize(text)), [120, 60]);
    }
  }
});
