import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const pkg = new URL("../apps/cove/pass-it/versions/0.1.2/package/", import.meta.url);
const context = vm.createContext({ TextEncoder, TextDecoder });
for (const file of ["vendor/encode.js", "qr.js"]) {
  vm.runInContext(readFileSync(new URL(file, pkg), "utf8"), context, { filename: file });
}
const { encode, draw, loadImage } = context.PassQR;

test("PASS IT! counts UTF-8 bytes and never truncates text", () => {
  assert.ok(encode("\u{1f4ee}".repeat(500)).size <= 177);
  assert.throws(() => encode("\u{1f4ee}".repeat(500) + "a"), { code: "TOO_LONG" });
  assert.throws(() => encode("x".repeat(2001)), { code: "TOO_LONG" });
  assert.throws(() => encode(" \n  "), { code: "EMPTY" });
  assert.throws(() => encode("\ud800"), { code: "INVALID_TEXT" });
});

test("PASS IT! exports an opaque, whole-pixel matrix with a four-module quiet zone", () => {
  const matrix = encode("https://example.com/road-trip");
  assert.equal(matrix.size, 29);
  assert.equal(matrix.level, "M");
  const rects = [];
  const ctx = {
    fillRect(...args) { rects.push([this.fillStyle, ...args]); },
  };
  const canvas = { getContext: () => ctx };
  const px = Math.ceil(1024 / (matrix.size + 8));
  assert.equal(draw(matrix, canvas, px), canvas);
  assert.equal(canvas.width, 1036);
  assert.equal(canvas.height, canvas.width);
  assert.deepEqual(rects.shift(), ["#fff", 0, 0, canvas.width, canvas.height]);
  assert.ok(rects.length > 0);
  for (const [color, x, y, width, height] of rects) {
    assert.equal(color, "#000");
    assert.equal(width, px);
    assert.equal(height, px);
    for (const axis of [x, y]) {
      assert.equal(axis % px, 0);
      assert.ok(axis >= px * 4 && axis + px <= canvas.width - px * 4);
    }
  }
  assert.throws(() => draw(matrix, canvas, 1.5), /positive integer/);
});

test("PASS IT! rejects mislabeled, animated and oversized images before rasterization", async () => {
  const png = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");
  function fixture(width, height, type) {
    const bytes = Buffer.alloc(45);
    png.copy(bytes);
    bytes.writeUInt32BE(width, 16);
    bytes.writeUInt32BE(height, 20);
    bytes.write(type, 37, "ascii");
    return bytes;
  }
  const invalid = [
    [new Blob(["<svg></svg>"], { type: "image/png" }), "IMAGE_FORMAT"],
    [new Blob([fixture(1, 1, "IDAT")], { type: "image/jpeg" }), "IMAGE_FORMAT"],
    [new Blob([fixture(20, 20, "acTL")]), "IMAGE_FORMAT"],
    [new Blob([fixture(0, 50, "IDAT")]), "IMAGE_INVALID"],
    [new Blob([fixture(5000, 4001, "IDAT")]), "IMAGE_SIZE"],
    [new Blob([Buffer.from("ffd8ffc00011081500150001011100000000000000", "hex")]), "IMAGE_SIZE"],
    [new Blob([Buffer.from("524946461600000057454250565038580a00000002000000000000000000", "hex")]), "IMAGE_FORMAT"],
    [{ size: 12 * 1024 * 1024 + 1, arrayBuffer: assert.fail }, "IMAGE_SIZE"],
  ];
  for (const [image, code] of invalid) await assert.rejects(loadImage(image), { code });
});
