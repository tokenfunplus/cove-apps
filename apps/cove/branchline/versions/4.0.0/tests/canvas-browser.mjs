// Run with Node 22+, playwright-core and a local Chromium executable. Use only
// the packaged app, an isolated in-memory database and synthetic source notes.
import { chromium } from "playwright-core";
import { DatabaseSync } from "node:sqlite";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root = new URL("../package/", import.meta.url);
const executablePath = [
  process.env.COVE_BROWSER_BIN,
  process.env.CHROME_BIN,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));
const db = new DatabaseSync(":memory:");
const browser = await chromium.launch({ executablePath });

function fixture() {
  window.cove = {
    ready: Promise.resolve(),
    supports: () => false,
    sql: {
      migrate: (steps) => sql("migrate", steps),
      execute: async (s, p) => {
        const result = await sql("execute", s, p);
        if (s.includes("INTO prefs") && p?.[0]?.startsWith("view:")) window.savedView = JSON.parse(p[1]);
        return result;
      },
      query: (s, p) => sql("query", s, p),
    },
    ui: {
      getContext: () => ({ surface: "page" }),
      onContextChange: (fn) => {
        window.deliver = fn;
      },
    },
    actions: {
      register(name, handler) {
        this[name] = handler;
      },
    },
  };
}

try {
  const page = await browser.newPage({ viewport: { width: 1250, height: 810 }, hasTouch: false });
  const errors = [];
  page.setDefaultTimeout(4500);
  page.on("pageerror", (err) => errors.push(err.message));
  await page.route("**/*", (route) => {
    const { origin, pathname } = new URL(route.request().url());
    if (origin !== "http://localhost") return route.abort();
    if (pathname === "/cove-sdk.js")
      return route.fulfill({
        contentType: "application/javascript",
        body: "(" + fixture.toString() + ")()",
      });
    const file = new URL("." + pathname, root);
    if (!file.href.startsWith(root.href)) return route.abort();
    return route.fulfill({ path: fileURLToPath(file) });
  });
  let applied = 0;
  await page.exposeFunction("sql", (op, stmt, params = []) => {
    if (op === "migrate") {
      for (const step of stmt.slice(applied)) {
        for (const item of step) db.exec(item.sql);
        applied++;
      }
    } else if (op === "query") return db.prepare(stmt).all(...params);
    else if (op === "execute") return db.prepare(stmt).run(...params);
    else assert.fail(op);
  });
  const $ = (selector) => page.locator(selector);
  const click = (selector) => $(selector).click();
  const level = async () => parseFloat(await $("#zoomLevel").innerText());
  const transform = () => $(".bl-world").evaluate((el) => el.style.transform);
  const rows = () =>
    page.evaluate(async () =>
      (await cove.actions["map.branches"]({})).items.map((item) => JSON.parse(item.content)),
    );
  const inspect = async (name) => {
    assert.deepEqual(errors, []);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
      name,
    );
    assert.equal(
      await $(".map-navigation").evaluate((el) => el.scrollWidth <= el.clientWidth),
      true,
      name,
    );
    if (process.env.BRANCHLINE_SCREENSHOTS)
      await page.screenshot({ path: process.env.BRANCHLINE_SCREENSHOTS + "/canvas-" + name + ".png" });
  };
  await page.goto("http://localhost/index.html");
  await page.waitForFunction(() => window.cove?.actions["map.branches"]);
  await inspect("sample");
  await click("#branchTab");
  await click("#fitMap");
  const initial = await rows();
  // Check editing on a pointer device before emulating touch for the pinch test.
  const card = (key) => $("#network .bl-idea:has([data-point='" + key + "'])");
  const from = card("0-0"),
    to = card("1-0");
  const handle = (name) => from.locator(".bl-" + name);
  await from.hover();
  await handle("add").click();
  await $("#inlineName").waitFor();
  await page.keyboard.press("Escape");
  assert.deepEqual(await rows(), initial);
  await from.hover();
  await handle("link").dragTo(to);
  assert.equal(await $("#edgeTarget").inputValue(), await to.getAttribute("data-uid"));
  await $("#lineLabel").fill("Needs feedback");
  await click("#nodeApply");
  await click("#fitMap");
  assert.equal(await $(".bl-link-label").innerText(), "Needs feedback");
  await $(".bl-link-label").dblclick();
  assert.equal(await $("#lineLabel").inputValue(), "Needs feedback");
  await $("#lineLabel").fill("Confirmed");
  await click("#nodeApply");
  assert.equal(await $(".bl-link-label").innerText(), "Confirmed");
  await click("#undo");
  await click("#undo");
  await click("#fitMap");
  await from.dragTo(to);
  await click("#fitMap");
  assert.equal(await $("#network .bl-idea[data-depth='1']").count(), 1);
  await click("#undo");
  await click("#layoutFree");
  await click("#fitMap");
  const world = await $("#network").boundingBox();
  const screenPosition = async () => {
    const r = await from.boundingBox();
    return [r.x + r.width / 2, r.y + r.height / 2];
  };
  const moveBy = async (dx, dy) => {
    const [x, y] = await screenPosition();
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy, { steps: 8 });
    await page.mouse.up();
  };
  const beforeDrag = await screenPosition();
  await moveBy(-50, -28);
  await page.waitForFunction(() => document.querySelectorAll(".bl-lift").length === 0);
  assert.ok((await screenPosition())[0] < beforeDrag[0] - 30);
  await from.hover();
  await handle("pin").click();
  await handle("pin").filter({ visible: true }).waitFor();
  assert.equal(await handle("pin").getAttribute("aria-pressed"), "true");
  const pinned = await screenPosition();
  await moveBy(48, 19);
  assert.deepEqual(await screenPosition(), pinned);
  await $("#network").focus();
  await page.keyboard.down("Space");
  const hand = await transform();
  await moveBy(25, 15);
  await page.keyboard.up("Space");
  assert.notEqual(await transform(), hand);
  await click("#fitMap");
  await click("#boxSelect");
  const box1 = await from.boundingBox(),
    box2 = await to.boundingBox();
  await page.mouse.move(box1.x - 9, box1.y - 7);
  await page.mouse.down();
  await page.mouse.move(box2.x + box2.width, box2.y + box2.height, { steps: 10 });
  await page.mouse.up();
  assert.ok(Number(await $(".edit-bar strong").innerText()) >= 2);
  await page.mouse.dblclick(world.x + 14, world.y + 24);
  await $("#inlineName").fill("Detached");
  await page.keyboard.press("Enter");
  assert.equal(await $("#network [data-route]").count(), initial.length + 1);
  await click("#undo");
  await click("#undo");
  await click("#undo");
  assert.deepEqual(await rows(), initial);
  await click("#layoutTree");
  await click("#fitMap");
  console.log("Canvas gestures passed.");

  await $('[data-point="0-1"]').click();
  assert.equal(await $("#quote").textContent(), initial[0].stops[1].quote);
  await $('[data-point="0-1"]').dragTo($('[data-route="2"]'));
  assert.equal((await rows())[2].stops.at(-1).quote, initial[0].stops[1].quote);
  await click("#undo");
  assert.deepEqual(await rows(), initial);
  await click("#fitMap");
  await $('[data-route="2"]').dragTo($('[data-route="0"]'));
  assert.equal((await rows())[0].route, initial[2].route);
  await click("#undo");
  await click('[data-collapse="1"]');
  assert.equal(await $('[data-point="1-0"]').count(), 0);
  await click('[data-collapse="1"]');
  await click("#layoutSplit");
  await click("#fitMap");
  await inspect("split");
  const b = await $("#network").boundingBox();
  const x = Math.floor(b.x + b.width / 2),
    y = Math.floor(b.y + b.height / 2);
  const start = await transform();
  await page.mouse.move(b.x + 7, b.y + 7);
  await page.mouse.down();
  await page.mouse.move(b.x + 75, b.y + 30, { steps: 8 });
  await page.mouse.up();
  assert.notEqual(await transform(), start);
  const before = await level();
  await page.mouse.wheel(0, -100);
  await page.waitForFunction((n) => parseFloat(document.querySelector("#zoomLevel").value) > n, before);
  const cdp = await page.context().newCDPSession(page);
  const gesture = (type, d) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: d
        ? [
            { x: x - d, y, id: 1 },
            { x: x + d, y, id: 2 },
          ]
        : [],
    });
  const prePinch = await level();
  await gesture("touchStart", 40);
  await gesture("touchMove", 65);
  await gesture("touchEnd");
  assert.ok((await level()) > prePinch);
  assert.deepEqual(await rows(), initial);
  if (!(await $(".bl-minimap").isVisible())) await click("#minimapToggle");
  const beforeMini = await transform();
  await click(".bl-minimap");
  assert.notEqual(await transform(), beforeMini);
  await click("#focusBranch");
  assert.equal(await $("[data-route]").count(), 1);
  await click("#focusBranch");
  await click("#canvasFullscreen");
  await inspect("fullscreen");
  await page.keyboard.press("Escape");
  assert.equal(await $(".bl-immersive").count(), 0);
  await click("#layoutOutline");
  await click("#fitMap");
  await click('[data-point="1-1"]');
  await click("#keep");
  await page.waitForFunction(() => document.querySelector("#mapKind").textContent === "Saved map");
  await click("#zoomIn");
  const retrieved = await level();
  await page.waitForFunction(
    (z) => Math.round(window.savedView?.canvas.camera.z * 100) === z,
    retrieved,
  );
  await page.reload();
  await page.waitForFunction(() => window.cove?.actions["map.branches"]);
  assert.equal(await $("#layoutOutline").getAttribute("aria-pressed"), "true");
  assert.equal(await level(), retrieved);
  assert.equal(await $("#quote").textContent(), initial[1].stops[1].quote);
  for (const width of [280, 320, 550, 740, 970, 1140, 1290]) {
    await page.setViewportSize({ width, height: 740 });
    await page.waitForFunction(() => {
      const scene = document.querySelector(".bl-world").getBoundingClientRect();
      const viewport = document.querySelector("#network").getBoundingClientRect();
      return Math.abs(scene.left + scene.right - viewport.left - viewport.right) < 2;
    });
    await inspect("outline-" + width);
  }
  await click("#layoutTree");
  await click("#new");
  await $("#inputText").fill(
    Array.from(
      { length: 12 },
      (_, i) =>
        "## Team " +
        (i + 1) +
        "\n" +
        Array.from({ length: 8 }, (_, j) => "Decision " + (j + 1) + " is pending.").join("\n"),
    ).join("\n"),
  );
  await click("#build");
  await $("#editor").waitFor({ state: "hidden" });
  await click("#overview");
  await click("#overview");
  await click("#fitMap");
  assert.equal(await $("[data-point]").count(), 96);
  assert.equal(
    await $("#network").evaluate((host) => {
      const b = host.getBoundingClientRect();
      return [...host.querySelectorAll(".bl-node")].every((node) => {
        const a = node.getBoundingClientRect();
        return a.left >= b.left && a.right <= b.right && a.top >= b.top && a.bottom <= b.bottom;
      });
    }),
    true,
  );
  await click("#locate");
  await inspect("large");
  await click("#new");
  await $("#inputText").fill(
    "## Teams\n### West\nThree tickets remain.\nOne booth is free.\n## Tours\nTwo bus stops.",
  );
  await $("#nestedMode").check();
  await click("#build");
  await $("#editor").waitFor({ state: "hidden" });
  await click("#fitMap");
  await $('[data-subnode="0"]').dragTo($('[data-route="1"]'));
  const grouped = await rows();
  assert.equal(grouped.length, 1);
  assert.deepEqual(
    grouped[0].stops.map((s) => s.subtopic),
    [undefined, "West", "West"],
  );
  await click("#undo");
  const snapshot = await page.evaluate(() => cove.actions["map.branches"]({}));
  await page.evaluate(
    (snapshot) => deliver({ surface: "panel", handoff: { id: 1, snapshot } }),
    snapshot,
  );
  if (await $("#incoming").isVisible()) await click("#incoming");
  await page.waitForFunction(
    () => document.querySelector("#mapKind").textContent === "Shared branch snapshot",
  );
  const frozen = await rows();
  await click("#fitMap");
  await $('[data-point="0-0"]').dragTo($('[data-route="1"]'));
  assert.deepEqual(await rows(), frozen);
  assert.equal(
    await $("#mapKind")
      .innerText()
      .then((s) => s.toLowerCase()),
    "shared branch snapshot",
  );
  await inspect("frozen");
  console.log("Canvas pan, pinch, wheel, focus, drag, restore and fit passed.");
} finally {
  await browser.close();
  db.close();
}
