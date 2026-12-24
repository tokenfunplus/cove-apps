import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const pkg = new URL(
  "../apps/cove/bay/versions/1.5.0/package/",
  import.meta.url,
);
let decoded = 0;
class LocalImage {
  async decode() {
    decoded++;
  }
}

const sandbox = { AbortController, performance, Image: LocalImage };
const { T, bayWindow, bayExteriorImages } = runInNewContext(
  ["engine", "coast", "city", "court", "forest", "window"]
    .map((key) => readFileSync(new URL(key + ".js", pkg), "utf8"))
    .join("\n") + "\n;({T: BayEngine, bayWindow, bayExteriorImages})",
  sandbox,
);

test("Only the active pair of offline panoramas is decoded", async () => {
  const unique = new Set();
  for (const key of ["bay", "city", "forest", "court", "snow", "rain"]) {
    const before = decoded;
    const images = await bayExteriorImages(key);
    assert.equal(decoded - before, 2);
    assert.equal(images?.length, 2);
    for (const photo of images) {
      const prefix = "data:image/webp;base64,";
      assert.ok(photo.src.startsWith(prefix));
      const bytes = Buffer.from(photo.src.slice(prefix.length), "base64");
      assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
      assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
      assert.equal(bytes.readUInt32LE(4) + 8, bytes.length);
      // Rain intentionally reuses the coast and refracts it at the glass.
      assert.equal(unique.has(photo.src), key === "rain");
      unique.add(photo.src);
    }
  }
  assert.equal(unique.size, 10);
});

test("A missing WebP decoder preserves the procedural sky fallback", async () => {
  sandbox.Image = class {
    async decode() {
      throw new Error("Unavailable");
    }
  };
  try {
    assert.equal(await bayExteriorImages("forest"), null);
  } finally {
    sandbox.Image = LocalImage;
  }
});

test("Changing scenery releases both old textures and redraws only visible weather", async () => {
  const wall = new T.Group();
  const camera = new T.PerspectiveCamera(60, 1.5, 1, 2200);
  camera.position.set(96, 144, 225);
  camera.rotation.y = Math.PI / 2;
  const pane = bayWindow(
    T,
    { win: 25, window: 400, environment: "rain" },
    await bayExteriorImages("rain"),
    70,
    235,
    wall,
  );
  const { material, geometry } = wall.children[0];
  const { dayPlate, nightPlate, hasImages } = material.uniforms;
  let disposed = 0;
  function watch() {
    for (const plate of [dayPlate, nightPlate])
      plate.value.addEventListener("dispose", () => disposed++);
  }
  function moving() {
    // Fast mode skips the reflection render but still checks visibility.
    pane.frame(null, null, camera, false);
    return pane.animated;
  }
  watch();
  assert.ok(moving());
  camera.rotation.y = -Math.PI / 2;
  assert.ok(!moving());
  camera.rotation.y = Math.PI / 2;
  wall.visible = false;
  assert.ok(!moving());
  wall.visible = true;
  pane.setExterior("court", null);
  assert.equal(disposed, 2);
  assert.ok(!hasImages.value);
  assert.ok(!moving());
  pane.setExterior("snow", await bayExteriorImages("snow"));
  assert.ok(hasImages.value);
  assert.ok(moving());
  watch();
  pane.dispose();
  assert.equal(disposed, 4);
  geometry.dispose();
  material.dispose();
});

test("A paired still can freeze the weather at exactly zero seconds", () => {
  const wall = new T.Group();
  const camera = new T.PerspectiveCamera(60, 1.5, 1, 2200);
  camera.position.set(96, 144, 225);
  camera.rotation.y = Math.PI / 2;
  const pane = bayWindow(
    T,
    { win: 25, window: 400, environment: "snow", weatherTime: 0 },
    null,
    70,
    235,
    wall,
  );
  pane.frame(null, null, camera, false);
  const { material, geometry } = wall.children[0];
  assert.equal(material.uniforms.seconds.value, 0);
  assert.equal(pane.animated, false);
  pane.dispose();
  geometry.dispose();
  material.dispose();
});
