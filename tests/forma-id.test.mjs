import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const source = new URL("../apps/cove/forma-id/versions/1.4.0/package/formats.js", import.meta.url);
const {
  parseSize,
  photoChecks,
  convertSize,
  findFormats,
  formats,
  references,
  sizeOf,
  sheetPlan,
  validateSize,
  framing,
  cropArea,
  withDensity,
} = vm.runInNewContext(
  readFileSync(source, "utf8") +
    ";({parseSize,photoChecks,convertSize,findFormats,formats,references,sizeOf,sheetPlan,validateSize,framing,cropArea,withDensity})",
);
const byId = (id) => formats.find((f) => f.id === id);

test("Forma ID gives each document preset a source and preserves dimensions", () => {
  assert.equal(formats.length, 36);
  assert.equal(new Set(formats.map((f) => f.id)).size, formats.length);
  for (const f of formats) {
    assert.ok(f.en && f.zh && validateSize(f.w, f.h, f.unit));
    if (f.authority) assert.equal(new URL(references[f.id]).protocol, "https:");
  }
  assert.deepEqual({ ...sizeOf(byId("us"), 300) }, { w: 600, h: 600 });
  assert.deepEqual({ ...sizeOf(byId("standard"), 300) }, { w: 413, h: 531 });
  assert.deepEqual({ ...sizeOf(byId("sg"), 600) }, { w: 400, h: 514 });
  assert.ok(validateSize(50.8, 50.8, "mm"));
  assert.ok(validateSize(12.34, 16, "mm"));
  assert.ok(!validateSize(12.345, 16, "mm"));
  assert.ok(!validateSize(701, 0, "px"));
  assert.ok(!validateSize(320.4, 400, "px"));
  assert.ok(!validateSize(30, 90, "mm"));
});
test("Forma ID fits every sheet inside the paper with room for cut marks", () => {
  for (const dpi of [300, 600])
    for (const f of formats) {
      const plan = sheetPlan(f, dpi);
      if (f.unit === "px") {
        assert.equal(plan, null);
        continue;
      }
      assert.ok(plan.count > 0);
      const { w, h } = sizeOf(f, dpi);
      assert.ok(plan.x >= plan.gap && plan.y >= plan.gap);
      assert.ok(plan.x + (w + plan.gap) * plan.cols <= plan.width);
      assert.ok(plan.y + (h + plan.gap) * plan.rows <= plan.height);
      assert.equal(plan.width * plan.height, 24 * dpi * dpi);
      if (f.id === "standard") assert.equal(plan.count, 8);
    }
});
test("Forma ID keeps the crop in bounds after zoom and drag", () => {
  for (const f of formats)
    for (const image of [
      { width: 480, height: 640 },
      { width: 1800, height: 960 },
    ]) {
      const initial = framing(image, { x: 110, y: 600, span: 70 }, f);
      for (const p of [initial, { x: 9999, y: -15, zoom: 4 }, { x: -1, y: 5555, zoom: 1 }]) {
        const a = cropArea(image, f, p);
        assert.ok(a.x >= a.w / 2 - 1e-6 && a.x + a.w / 2 <= image.width + 1e-6);
        assert.ok(a.y >= a.h / 2 - 1e-6 && a.y + a.h / 2 <= image.height + 1e-6);
        assert.ok(Math.abs(a.w / a.h - f.w / f.h) < 1e-6);
      }
    }
});
test("Forma ID inserts or updates JPEG print density without changing pixels", () => {
  const jpeg = Uint8Array.of(255, 216, 255, 219, 0, 3, 1, 255, 217);
  const first = withDensity(jpeg, 300);
  assert.deepEqual([...first.slice(13, 18)], [1, 1, 44, 1, 44]);
  const second = withDensity(first, 600);
  assert.deepEqual([...second.slice(13, 18)], [1, 2, 88, 2, 88]);
  assert.deepEqual([...second.slice(20)], [...jpeg.slice(2)]);
});

test("Forma ID searches country and document in either order, including localized names", () => {
  const top = (q, type) => findFormats(q, type)[0]?.id;
  assert.equal(top("photo for Japan passport"), "jpp");
  assert.equal(top("passport JAPAN"), "jpp");
  assert.equal(top("Japan", "visa"), "jp");
  assert.equal(top("US", "digital"), "usv");
  assert.equal(top("United States"), "us");
  assert.equal(top("2 by 2 in"), "us");
  assert.equal(top("visa France"), "eu");
  assert.equal(top("Türkiye"), "tr");
  assert.equal(top("New Zealand"), "nz");
  assert.equal(top("35 mm x 45 mm"), "standard");
  assert.equal(top("\u65e5\u672c \u62a4\u7167"), "jpp");
  assert.equal(findFormats("Canada", "visa").length, 0);
  assert.equal(
    findFormats("", "digital").every((f) => f.unit === "px"),
    true,
  );
});
test("Forma ID leaves space above a tall hairstyle when the source permits", () => {
  const face = { x: 570, y: 570, span: 195, crown: 80 };
  const image = { width: 1150, height: 1500 };
  const f = byId("jpp");
  const crop = cropArea(image, f, framing(image, face, f));
  assert.ok(crop.y - crop.h / 2 < face.crown - 45);
});

test("Forma ID custom sizes use the current print density and retain precise values", () => {
  for (const [dpi, w, h] of [
    [300, 472, 709],
    [600, 945, 1417],
  ]) {
    const mm = { w: 40, h: 60, unit: "mm" };
    const px = convertSize(mm, "px", dpi);
    assert.deepEqual({ ...px }, { w, h, unit: "px" });
    assert.deepEqual({ ...convertSize(px, "mm", dpi) }, mm);
  }
});
test("Forma ID flags undersized crops, clipping and changed backgrounds independently", () => {
  const f = byId("uk"),
    crop = { x: 225, y: 270, w: 420, h: 540 };
  const face = { x: 225, y: 240, crown: 45, span: 100, angle: 0 };
  const ok = photoChecks(f, 300, crop, [face], false);
  assert.equal(ok.count, 0);
  assert.equal(ok.estimated, "31.1 mm");
  const changed = photoChecks(f, 600, crop, [face], true);
  assert.ok(changed.low && changed.edited && !changed.framing);
  assert.equal(changed.count, 2);
  const clipped = photoChecks(f, 300, crop, [{ ...face, x: 90, crown: 3, angle: 0.3 }], false);
  assert.ok(clipped.clipped && clipped.offCenter && clipped.tilted);
  assert.equal(photoChecks(f, 300, crop, [], false).count, 1);
  assert.equal(photoChecks(f, 300, crop, [face, face], false).count, 1);
  assert.equal(photoChecks(byId("usv"), 300, crop, [face], false).estimated, "69%");
});
test("Forma ID parses custom sizes and converts print units without rounding through pixels", () => {
  for (const [query, w, h, unit] of [
    ["420 x 560", 420, 560, "px"],
    ["420px by 560px", 420, 560, "px"],
    ["3.5 cm × 4.5 cm", 35, 45, "mm"],
    ["1.25 × 1.75 in", 1.25, 1.75, "in"],
    ['2" * 2"', 2, 2, "in"],
    ["35×45", 35, 45, "mm"],
    ["35 \u6beb\u7c73 × 45 \u6beb\u7c73", 35, 45, "mm"],
    ["4,0cm × 5,0cm", 40, 50, "mm"],
  ]) {
    const f = parseSize(query);
    assert.deepEqual([f?.w, f?.h, f?.unit], [w, h, unit], query);
  }
  for (const invalid of ["0x0", "4cm × 6in", "123x", "2 × 2 visa", "-30 × 40", "99x500 px", "10x1000 mm"])
    assert.equal(parseSize(invalid), null);
  const f = parseSize("1.25×1.75in");
  assert.deepEqual({ ...sizeOf(f, 300) }, { w: 375, h: 525 });
  assert.deepEqual({ ...convertSize(f, "px", 600) }, { w: 750, h: 1050, unit: "px" });
  assert.equal(sheetPlan(f, 300).count, sheetPlan(f, 600).count);
  assert.ok(sheetPlan(f, 300).count > 0);
  assert.equal(convertSize(parseSize("50.8 × 50.8 mm"), "in", 300).h, 2);
});

test("Forma ID preserves fractional inches and digital pixel counts across print conversions", () => {
  const f = parseSize("1.75 × 2.25 in");
  assert.deepEqual({ ...convertSize(f, "mm", 300) }, { w: 44.45, h: 57.15, unit: "mm" });
  assert.equal(sizeOf(parseSize("1.005x1.005in"), 300).w, 302);
  for (const dpi of [300, 600]) {
    for (let n = 250; n < 1050; n++) {
      const px = { w: n, h: n, unit: "px" };
      for (const unit of ["mm", "in"]) {
        const converted = convertSize(px, unit, dpi);
        assert.equal(sizeOf(converted, dpi).w, n);
      }
    }
  }
});

const matteSource = readFileSync(new URL("matte.js", source), "utf8");
function matteFixture(background) {
  // A known flat contour with a slightly offset initial mask. Use the same
  // pixel buffers as the browser without depending on Canvas in Node.
  const w = 240,
    h = 260;
  const make = () => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) });
  const photo = make(),
    mask = make();
  const point = (x, y) => 4 * (y * w + x);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = point(x, y);
      photo.data.set([...background(x, y), 255], i);
      mask.data[i + 3] = x >= 60 && x < 180 && y >= 47 ? 255 : 0;
    }
  const ctx = (c) => ({
    drawImage: (s) => c.data.set(s.data),
    getImageData: () => ({ data: c.data.slice() }),
    createImageData: make,
    putImageData: (frame) => c.data.set(frame.data),
  });
  const refine = vm.runInNewContext(matteSource + ";refineMatte", {
    ctx,
    canvas: make,
    clampTo: (n, a, b) => Math.min(b, Math.max(a, n)),
  });
  const run = () => refine(photo, mask, { x: 120, y: 124, span: 45 });
  return { photo, mask, point, run };
}

test("Forma ID preserves low-contrast clothing and leaves textured backgrounds to the model", () => {
  for (const wall of [() => [249, 249, 249], (x, y) => ((x + y) % 3 ? [17, 28, 39] : [235, 168, 76])]) {
    const { mask, point, run } = matteFixture(wall);
    run();
    assert.equal(mask.data[point(62, 222) + 3], 255);
    assert.equal(mask.data[point(45, 222) + 3], 0);
  }
});
test("Forma ID removes blue spill on translucent hair, recovers a missed edge and protects the face", () => {
  const { mask, photo, point, run } = matteFixture((x, y) => {
    if (x >= 58 && x < 182 && y >= 44) return [20, 30, 40];
    if (y === 43 && x >= 58 && x < 182) return [85, 125, 145];
    return [150, 220, 250];
  });
  const before = photo.data.slice();
  const layer = run();
  assert.deepEqual(photo.data, before);
  const edge = point(120, 43);
  assert.ok(mask.data[edge + 3] > 95 && mask.data[edge + 3] < 165);
  assert.ok(layer.data[edge + 2] < 60 && layer.data[edge + 3] > 220);
  assert.equal(mask.data[point(120, 22) + 3], 0);
  assert.equal(mask.data[point(120, 125) + 3], 255);
  assert.equal(layer.data[point(120, 125) + 3], 0);
  assert.ok(mask.data[point(58, 142) + 3] > 160);
});
