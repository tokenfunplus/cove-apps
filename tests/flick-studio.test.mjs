import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const dir = new URL(
  "../apps/cove/flick/versions/1.5.0/package/",
  import.meta.url,
);
const js = (name) => readFileSync(new URL(name + ".js", dir), "utf8");
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
test("Flick · increment and decrement preserve differences between selected holds", () => {
  const p = { frames: [{ h: 1 }, { h: 2 }, { h: 4 }, { h: 94 }] };
  const ctx = {
    clamp,
    current: () => p.frames[2],
    mark: 0,
    range: () => [0, 2],
    transaction: (fn) => fn(p),
  };
  runInNewContext(js("operate").split("function help()")[0], ctx);
  ctx.hold(1);
  assert.deepEqual(
    p.frames.map((f) => f.h),
    [2, 3, 5, 94],
  );
  ctx.hold(-1);
  ctx.hold(-1);
  assert.deepEqual(
    p.frames.map((f) => f.h),
    [1, 1, 3, 94],
  );
});
test("Flick · gesture-safe camera options preserve legacy phone review", () => {
  let context = { phone: true };
  const ctx = {
    current: () => null,
    at: 0,
    context: () => context,
    nextCue: () => ({ beat: { line: "Wave." } }),
    reel: () => ({ frames: [] }),
    count: 4,
    interval: 3,
  };
  runInNewContext(js("align"), ctx);
  const options = () => JSON.parse(JSON.stringify(ctx.captureGuide(false)));
  assert.deepEqual(options(), { count: 1 });
  context.cameraLooks = true;
  runInNewContext("phoneTimer=3;triplet=true", ctx);
  assert.deepEqual(options(), { count: 3, timerSeconds: 3 });
  assert.equal(ctx.captureGuide(true).count, 1);
  context = {};
  assert.deepEqual(options(), {
    count: 4,
    intervalMs: 3000,
    cues: Array(4).fill("Wave."),
  });
});
test("Flick · batch onion skin follows adjusted predecessor or locked first photo", async () => {
  let actions;
  const seen = [],
    stage = { style: {} };
  const ctx = {
    clamp,
    reel: () => ({}),
    current: () => undefined,
    context: () => ({}),
    session: 1,
    $: (name) => (name === "#stage" ? stage : {}),
    outputSize: () => [1280, 720],
    onion: false,
    opacity: 30,
    btn: () => "",
    slider: () => "",
    foot: () => "",
    decode: async (url) => url,
    loadFrame: async () => null,
    composite: (_, f, img, prior, opacity, photo) =>
      seen.push({ img, ref: photo || null, x: prior?.x, opacity }),
    modal: (title, body, a) => {
      actions = a;
      return 1;
    },
  };
  runInNewContext(
    "let slide,pan;" +
      js("sheets").slice(js("sheets").indexOf("async function adjust(")) +
      ";this.drag=(x,y)=>pan(x,y)",
    ctx,
  );
  await ctx.adjust(
    "take",
    ["first", "second", "third"].map((url) => ({ url, f: {} })),
  );
  ctx.drag(11, 0);
  await actions.next();
  assert.deepEqual(seen.at(-1), {
    img: "second",
    ref: "first",
    x: 651,
    opacity: 0.32,
  });
  await actions.next();
  assert.equal(seen.at(-1).ref, "second");
  await actions.fixed();
  assert.equal(seen.at(-1).ref, "first");
  await actions.skip();
  assert.equal(seen.at(-1).img, "second");
});
test("Flick · block matching follows a textured background behind moving props", () => {
  const ctx = {};
  runInNewContext(js("align"), ctx);
  const w = 256,
    h = 144,
    a = new Float32Array(w * h),
    b = new Float32Array(w * h);
  let n = 12;
  for (let i = 0; i < a.length; i++) {
    n = Math.imul(n, 16807) >>> 0;
    a[i] = n >>> 24;
    if (i >= w * 3) b[i - w * 3 + 5] = a[i];
  }
  for (let y = 46; y < 105; y++) b.fill(210, y * w + 90, y * w + 142);
  const map = (gray) => ({ w, h, gray, avg: 120 });
  assert.deepEqual({ ...ctx.shiftEstimate(map(a), map(b)) }, { dx: 5, dy: -3 });
  assert.equal(ctx.shiftEstimate(map(new Float32Array(w * h)), map(b)), null);
});
test("Flick · editable cast uses real parts, traced paths reach the last point", () => {
  const ctx = { window: {}, clamp, clone: structuredClone };
  for (const name of ["fox", "bunny", "penguin", "bear", "cat"])
    runInNewContext(js("cast-" + name), ctx);
  runInNewContext(js("theatre"), ctx);
  for (const [name, atlas] of Object.entries(ctx.window.feltCast)) {
    for (const k of ["head", "eyeL", "armL", "eyeR", "body", "prop"])
      assert.ok(atlas.parts[k].src.startsWith("data:image/webp;base64,"));
    const f = ctx.freshFelt(name);
    const out = ctx.animateFelt(f, 12, 1, [
      { x: 200, y: 322 },
      { x: 310, y: 143 },
      { x: 790, y: 590 },
    ]);
    assert.equal(out.at(-1).x, 790);
    assert.equal(out.at(-1).y, 590);
    assert.ok(
      ctx
        .animateFelt(f, 16, 2, [], false, true)
        .some((frame) => frame.y !== f.y || frame.armR !== f.armR),
    );
  }
});
