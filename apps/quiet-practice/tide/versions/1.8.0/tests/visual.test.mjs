import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../package/visual.js", import.meta.url), "utf8");

function renderer() {
  const frames = new Map();
  let id = 0, ink = 0, radius = 0, intersect;
  const noop = () => {};
  class Path2D { moveTo() {} lineTo() {} closePath() {} }
  function gradient() { return {addColorStop:noop}; }
  const context = new Proxy({
    createRadialGradient:gradient, createLinearGradient:gradient,
    createImageData:(w, h) => ({data:new Uint8ClampedArray(w * h * 4)}),
    stroke() { ink++; },
    lineTo(x) { radius = Math.max(x, radius); },
  }, {get:(target, key) => target[key] ?? noop});
  const canvas = {clientWidth:240, clientHeight:320, getContext:() => context};
  const document = Object.assign(new EventTarget(), {hidden:false, createElement:() => ({...canvas})});
  const motion = Object.assign(new EventTarget(), {matches:false});
  class ResizeObserver { observe() {} disconnect() {} }
  const api = vm.runInNewContext(source + "\ncreateTideScene(canvas)", {
    canvas, document, Path2D, devicePixelRatio:2, ResizeObserver,
    IntersectionObserver:class extends ResizeObserver { constructor(fn) { super(); intersect = fn; } },
    matchMedia:() => motion,
    requestAnimationFrame:fn => { frames.set(++id, fn); return id; },
    cancelAnimationFrame:key => frames.delete(key),
  });
  function draw() {
    radius = ink = 0;
    for (const [key, fn] of [...frames]) { frames.delete(key); fn(key * 150); }
    return {radius, ink};
  }
  return {api, frames, motion, document, canvas, draw, inView:isIntersecting => intersect([{isIntersecting}])};
}

test("all backdrops paint a breathing ring and respond to the active practice scale", () => {
  const {api, draw} = renderer();
  for (const id of ["ocean", "moon", "mist", "ember", "aurora", "void"]) {
    api.setTheme(id);
    api.breath(.74, true);
    const small = draw();
    api.breath(.99, true, .5);
    const large = draw();
    assert.ok(small.ink > 0 && large.radius > small.radius, id);
  }
  api.destroy();
});

test("low power idles, visibility gates drawing and reduced motion stops all animation", () => {
  const {api, draw, frames, motion, document, inView, canvas} = renderer();
  api.setPowerSave(true);
  draw();
  assert.equal(canvas.width, canvas.clientWidth);
  assert.equal(frames.size, 0);
  api.breath(.74, true);
  draw();
  assert.equal(frames.size, 1);
  inView(false);
  api.breath(.83, true);
  assert.equal(frames.size, 0);
  inView(true);
  assert.equal(frames.size, 1);
  document.hidden = true;
  document.dispatchEvent(new Event("visibilitychange"));
  assert.equal(frames.size, 0);
  document.hidden = false;
  document.dispatchEvent(new Event("visibilitychange"));
  motion.matches = true;
  motion.dispatchEvent(new Event("change"));
  draw();
  api.breath(1, true, .7);
  assert.equal(frames.size, 0);
  api.setTheme("mist");
  assert.ok(draw().ink > 0);
  assert.equal(frames.size, 0);
  motion.matches = false;
  motion.dispatchEvent(new Event("change"));
  assert.equal(frames.size, 1);
  api.destroy();
  api.breath(.9, true);
  assert.equal(frames.size, 0);
});
