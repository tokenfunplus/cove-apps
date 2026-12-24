import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { webpDimensions } from "../scripts/webp.mjs";

// Run node tests/wobble-club-media.mjs from the repository root with Chrome.
// Every frame is played in a fresh browser context with isolated App data.
const version = "1.1.0";
const publisher = "personal";
const app = "wobble-club";
const root = fileURLToPath(new URL("../", import.meta.url));
const source = join(root, "apps", publisher, app, "versions", version, "package");
const out = join(root, ".artifacts", "app-media", publisher, app, version);
const origin = "https://wobble.test";
const viewport = { width: 1600, height: 900 };
const manifest = JSON.parse(await readFile(join(source, "manifest.json"), "utf8"));
assert.deepEqual([manifest.publisher, manifest.app, manifest.version], [publisher, app, version]);

async function open(browser, viewport, errors) {
  const page = await browser.newPage({ viewport, locale: "en-US", serviceWorkers: "block" });
  page.on("pageerror", e => errors.push(e.message));
  page.setDefaultTimeout(6000);
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || !/^\/[\w.-]+$/.test(url.pathname)) return route.abort();
    // Support the same standalone local-save path as the editor regression tests.
    if (url.pathname === "/cove-sdk.js") return route.fulfill({ contentType: "text/javascript", body: "" });
    return route.fulfill({ path: join(source, url.pathname.slice(1)) });
  });
  await page.clock.install({ time: new Date("2026-01-01T10:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T10:00:01Z"));
  await page.goto(origin + "/index.html");
  await page.locator('[data-act="play"]').waitFor();
  await page.evaluate(async () => {
    await document.fonts.ready;
    // Only seed the course draw. All movement and scoring are live.
    Cup.roll = () => 11;
  });
  // Normalize the first animation frame across fresh browser time origins.
  await page.clock.fastForward(32 - (await page.evaluate(() => performance.now())) % 16);
  return page;
}

async function step(page, duration) {
  while (duration > 0) {
    const dt = Math.min(80, duration);
    await page.clock.fastForward(dt);
    duration -= dt;
  }
}

const click = (page, action) => page.locator('[data-act="' + action + '"]').click();

async function select(page, event) {
  const index = await page.evaluate(event => Cup.events.indexOf(event), event);
  assert.ok(index >= 0);
  for (let i = 0; i < index; i++) await click(page, "next");
}

async function race(page, event, end, f, j, hold = 0) {
  await select(page, event);
  if (/solo/i.test(await page.locator('[data-act="mode"]').innerText())) await click(page, "mode");
  await click(page, "play");
  await page.mouse.move(0, 0);

  // Let the game run its own physics and scorekeeping. Replay two key rhythms
  // against the browser clock, including the time each runner holds a cup.
  const keys = [];
  for (const [key, beat] of [["f", f], ["j", j]]) {
    for (let t = 0; t < end; t += beat) {
      const duration = typeof hold === "function" ? hold(t) : hold;
      keys.push({ t, key, action: "down" }, { t: t + duration, key, action: "up" });
    }
  }
  let elapsed = 0;
  for (const { t, key, action } of keys.sort((a, b) => a.t - b.t)) {
    if (t > end) break;
    await step(page, t - elapsed);
    await page.keyboard[action](key);
    elapsed = t;
  }
  await step(page, end - elapsed);
  if (!await page.locator("#print canvas").count()) await page.locator("#hud time").waitFor();
}

async function sketch(page) {
  const star = [[238, 37], [269, 112], [361, 108], [293, 173], [319, 263],
    [240, 221], [163, 268], [179, 176], [115, 113], [208, 111], [238, 37]];
  await click(page, "draw");
  await page.locator('[data-action="clear"]').click();
  await page.locator('[data-tool="5"]').click();
  const { x, y, width, height } = await page.locator(".wd-ink").boundingBox();
  const screen = ([u, v]) => [x + u * width / 480, y + v * height / 320];
  await page.mouse.move(...screen(star[0]));
  await page.mouse.down();
  for (const point of star.slice(1)) await page.mouse.move(...screen(point), { steps: 4 });
  await page.mouse.up();
  await page.locator('[data-action="complete"]').click();
  await page.locator(".wd-name input").fill("Peach");
  await page.locator("#wd-legs").click();
  await page.locator('[data-action="original"]').waitFor();
  await step(page, 334);
}

async function paper(page) {
  await race(page, "cake", 21600, 600, 400);
  await step(page, 1450);
  await page.locator("#print canvas").waitFor();
  await click(page, "names");
}

const scenes = [
  {
    name: "cover",
    alt: "Bean and Bun tilt a tray of strawberry cake as Bun steps onto a green gym mat.",
    play: page => race(page, "cake", 3560, 425, 425),
  }, {
    name: "club",
    alt: "The Wobble Club title screen with Cake Carry selected and a strawberry tumbling off the tray.",
    caption: "Pick an event and play solo or share a keyboard.",
    play: page => page.locator(".lobby").waitFor(),
  }, {
    name: "draw",
    alt: "A pink star named Peach on the sketchpad, with a running preview and a slider for leg length.",
    caption: "Draw a body, add a face and try a new stride.",
    play: sketch,
  }, {
    name: "hotpot",
    alt: "Peach, the hand-drawn star, and Bun leap between blue-rimmed plates in a bubbling hotpot.",
    caption: "Release on green to land on the next plate.",
    async play(page) {
      await sketch(page);
      await page.locator(".wd-ready").click();
      await race(page, "hotpot", 12635, 750, 817, 267);
    },
  }, {
    name: "sofa",
    alt: "Bean and Bun carry a tilted pink sofa and a sleeping cat toward a low doorway.",
    caption: "Duck together to move the sofa without a scratch.",
    play: page => select(page, "sofa"),
  }, {
    name: "metro",
    alt: "Bean and Bun carry their tickets past a subway train as Bun vaults over a turnstile.",
    caption: "Vault the turnstiles before the last train leaves.",
    play: page => race(page, "metro", 6340, 450, 517, 250),
  }, {
    name: "runway",
    alt: "Bean and Bun strut in red and gold heels down two glittering pink catwalks.",
    caption: "Step on the beat as your heels grow taller.",
    play: page => race(page, "runway", 11245, 550, 583),
  }, {
    name: "jump",
    alt: "Bean and Bun jump over striped bars in a stadium full of cheering animals.",
    caption: "Build momentum, charge at the bar and jump for height.",
    play: page => race(page, "jump", 12580, 400, 433, t => t > 10000 ? 267 : 0),
  }, {
    name: "cup",
    alt: "The Wobble Cup entry card lists Bean, Bun, Peach and Mochi for three events.",
    caption: "Take on three rivals in a three-event cup.",
    viewport: { width: 1024, height: 720 },
    async play(page) {
      await page.evaluate(() => {
        const create = Cup.create;
        Cup.create = settings => create(settings, 4);
      });
      await click(page, "cup");
      await page.locator(".cupStage").waitFor();
    },
  }, {
    name: "tumble",
    alt: "The cake flips toward Bean as the cherry sails through the air.",
    caption: "Hold the high end to level the tray before the cake takes flight.",
    play: page => race(page, "cake", 5040, 600, 400),
  }, {
    name: "paper",
    alt: "The Wobble Post shows a victorious cherry, a frosting-covered Bean and two moments from the race.",
    caption: "Choose the photos, add your names and save your own front page.",
    viewport: { width: 1440, height: 1080 },
    play: paper,
  }, {
    name: "reel",
    alt: "A vertical highlight reel replays the cake race beside a timeline and an animated PNG export button.",
    caption: "Watch your funniest moments again in a vertical highlight reel.",
    viewport: { width: 1200, height: 840 },
    async play(page) {
      await paper(page);
      // Use the installed Cove export capability, as in the reel regression test.
      await page.evaluate(() => {
        Records.host = { media: { export: async () => ({ downloaded: false }) } };
        Records.supports = method => method === "media.export";
      });
      await click(page, "reel");
      await step(page, 6260);
      await page.locator(".wr-stage canvas").waitFor();
      assert.match(await page.locator(".wr-note").innerText(), /Animated PNG/i);
    },
  },
];

async function capture(browser, { name, alt, caption, play, viewport: size = viewport }) {
  const errors = [];
  const page = await open(browser, size, errors);
  try {
    await play(page);
    await page.mouse.move(0, 0);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(document.getAnimations()
        .filter(a => Number.isFinite(a.effect.getTiming().iterations)).map(a => a.finished));
    });
    const session = await page.context().newCDPSession(page);
    const { data } = await session.send("Page.captureScreenshot", {
      format: "webp", quality: 94, captureBeyondViewport: true,
      clip: { x: 0, y: 0, ...size, scale: 1 },
    });
    const bytes = Buffer.from(data, "base64");
    assert.deepEqual(await webpDimensions(bytes), size);
    assert.deepEqual(errors, []);
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    const path = name + ".webp";
    const record = { name, path, sha256, bytes: bytes.length, ...size, alt, ...(caption ? { caption } : {}) };
    return { record, bytes };
  } finally {
    await page.close();
  }
}

const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "chrome",
  args: ["--disable-accelerated-2d-canvas", "--disable-gpu-rasterization", "--force-color-profile=srgb"],
});
try {
  const images = [];
  for (let i = 0; i < scenes.length; i += 3) {
    const batch = scenes.slice(i, i + 3);
    images.push(...await Promise.all(batch.map(scene => capture(browser, scene))));
  }
  await mkdir(out, { recursive: true });
  for (const { record, bytes } of images) await writeFile(join(out, record.path), bytes);
  const [cover, ...shots] = images.map(image => image.record);
  const descriptor = { publisher, app, version, cover, shots };
  // A local gameplay clip is optional. Re-capturing the stills should keep it.
  const video = await readFile(join(out, "game-preview.mp4")).catch(error => {
    if (error.code !== "ENOENT") throw error;
  });
  if (video) {
    assert.equal(video.toString("ascii", 4, 8), "ftyp");
    assert.ok(video.length <= 20 * 1024 * 1024);
    descriptor.video = {
      name: "game-preview", path: "game-preview.mp4",
      alt: "Wobble Club gameplay, starring the hand-drawn athletes.",
      caption: "Watch the athletes in motion and catch the replay.",
      bytes: video.length, sha256: createHash("sha256").update(video).digest("hex"),
    };
  }
  await writeFile(join(out, "captures.json"), JSON.stringify(descriptor, null, 2) + "\n");
  console.log("Captured cover and %d screenshots in %s", shots.length, out);
} finally {
  await browser.close();
}
