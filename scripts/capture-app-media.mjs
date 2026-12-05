// Capture a real App preview with isolated data and a disposable browser profile.
// The launch descriptor contains a private token and must never be logged.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { once } from "node:events";
import { access, mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const project = fileURLToPath(new URL("../", import.meta.url));
const usage = "Usage: node scripts/capture-app-media.mjs PUBLISHER/APP@VERSION SCENES.json";
const identity = /^([a-z][a-z0-9-]{0,63})\/([a-z][a-z0-9-]{0,63})@(0|[1-9][0-9]{0,5})\.(0|[1-9][0-9]{0,5})\.(0|[1-9][0-9]{0,5})$/;
const shotName = /^[a-z][a-z0-9-]{0,63}$/;
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
let privateLaunchURL;

async function until(run, label, timeout = 20000) {
  const deadline = Date.now() + timeout;
  let last;
  while (Date.now() < deadline) {
    try {
      const value = await run();
      if (value) return value;
    } catch (error) {
      last = error;
    }
    await pause(100);
  }
  throw new Error(`${label}: ${last?.message ?? "timed out"}`);
}

function verifyScenes(value) {
  if (!value || typeof value !== "object" || !Array.isArray(value.shots) ||
      value.shots.length > 12 || (value.shots.length === 0 && !value.cover))
    throw new Error("Scenes must contain a cover or 1 to 12 shots.");
  const names = new Set();
  for (const shot of [...(value.cover ? [value.cover] : []), ...value.shots]) {
    const isCover = shot === value.cover;
    if (!shot || typeof shot !== "object" || !shotName.test(shot.name) || names.has(shot.name) ||
        !Number.isInteger(shot.width) || shot.width < 320 || shot.width > 2560 ||
        !Number.isInteger(shot.height) || shot.height < 320 || shot.height > 2000 ||
        typeof shot.ready !== "string" || !shot.ready.trim() ||
        typeof shot.alt !== "string" || !shot.alt.trim() ||
        (!isCover && (typeof shot.caption !== "string" || !shot.caption.trim())) ||
        (isCover && shot.caption !== undefined &&
          (typeof shot.caption !== "string" || !shot.caption.trim())) ||
        (shot.theme !== undefined && !["light", "dark"].includes(shot.theme)) ||
        (shot.steps !== undefined && (!Array.isArray(shot.steps) || shot.steps.length > 50)))
      throw new Error(`Invalid capture scene: ${shot?.name ?? "unnamed"}`);
    names.add(shot.name);
    for (const step of shot.steps ?? []) {
      const keys = step && typeof step === "object" ? Object.keys(step) : [];
      if (keys.length !== 1 || !["click", "fill", "waitFor", "waitText"].includes(keys[0]))
        throw new Error(`Invalid step in ${shot.name}.`);
      const action = step[keys[0]];
      if (keys[0] === "fill" || keys[0] === "waitText") {
        if (!action || typeof action.selector !== "string" || !action.selector.trim() ||
            typeof action[keys[0] === "fill" ? "value" : "text"] !== "string" ||
            (keys[0] === "waitText" && !action.text.trim()))
          throw new Error(`Invalid ${keys[0]} step in ${shot.name}.`);
      } else if (typeof action !== "string" || !action.trim()) {
        throw new Error(`Invalid ${keys[0]} step in ${shot.name}.`);
      }
    }
  }
  return value;
}

function debugPort(raw) {
  const text = String(raw).split("\n")[0];
  if (!/^[1-9][0-9]{0,4}$/.test(text) || Number(text) > 65535)
    throw new Error("Invalid Chrome debugging port.");
  return Number(text);
}

function debuggerSocket(raw, port) {
  const url = new URL(raw);
  if (url.protocol !== "ws:" || url.hostname !== "127.0.0.1" ||
      url.port !== String(port) || url.username || url.password || url.search || url.hash ||
      !/^\/devtools\/(page|browser)\/[a-zA-Z0-9-]+$/.test(url.pathname))
    throw new Error("Unexpected Chrome debugger endpoint.");
  return `ws://127.0.0.1:${port}${url.pathname}`;
}

async function connectCDP(raw, port) {
  const socket = new WebSocket(debuggerSocket(raw, port));
  await once(socket, "open", { signal: AbortSignal.timeout(5000) });
  let sequence = 0;
  const pending = new Map();
  const closed = () => {
    for (const item of pending.values()) {
      clearTimeout(item.timer);
      item.reject(new Error("Chrome debugger connection closed."));
    }
    pending.clear();
  };
  socket.addEventListener("close", closed);
  socket.addEventListener("error", closed);
  socket.addEventListener("message", ({ data }) => {
    const result = JSON.parse(data);
    const item = pending.get(result.id);
    if (!item) return;
    pending.delete(result.id);
    clearTimeout(item.timer);
    result.error ? item.reject(new Error(result.error.message)) : item.resolve(result.result);
  });
  return {
    call(method, params = {}) {
      return new Promise((resolve, reject) => {
        if (socket.readyState !== 1) return reject(new Error("Chrome debugger is not open."));
        const id = ++sequence;
        const timer = setTimeout(() => {
          pending.delete(id);
          reject(new Error(`Chrome command timed out: ${method}`));
        }, 12000);
        pending.set(id, { resolve, reject, timer });
        socket.send(JSON.stringify({ id, method, params }));
      });
    },
    close() { socket.close(); },
  };
}

async function browserCall(cdp, fn, args = []) {
  const scope = await cdp.call("Runtime.evaluate", { expression: "window" });
  if (!scope.result?.objectId) throw new Error("Browser context unavailable.");
  try {
    const result = await cdp.call("Runtime.callFunctionOn", {
      objectId: scope.result.objectId,
      functionDeclaration: fn.toString(),
      arguments: args.map((value) => ({ value })),
      returnByValue: true,
      awaitPromise: true,
      userGesture: true,
    });
    if (result.exceptionDetails)
      throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  } finally {
    await cdp.call("Runtime.releaseObject", { objectId: scope.result.objectId });
  }
}

async function stopProcess(child) {
  if (!child || child.exitCode !== null || child.signalCode !== null) return;
  child.kill("SIGTERM");
  const exited = await Promise.race([once(child, "exit").then(() => true), pause(5000).then(() => false)]);
  if (!exited && child.exitCode === null) {
    child.kill("SIGKILL");
    await Promise.race([once(child, "exit"), pause(1000)]);
  }
}

async function chooseCLI(release) {
  if (process.env.COVEAPP_CLI) return resolve(process.env.COVEAPP_CLI);
  const hostClis = process.env.COVEAPP_HOST_CLIS ? JSON.parse(process.env.COVEAPP_HOST_CLIS) : {};
  if (release.host_version && hostClis[release.host_version])
    return resolve(hostClis[release.host_version]);
  if (release.channel === "preview" && process.env.COVEAPP_PREVIEW_CLI)
    return resolve(process.env.COVEAPP_PREVIEW_CLI);
  throw new Error("Set COVEAPP_CLI or provide the release host in COVEAPP_HOST_CLIS.");
}

async function main() {
  const [appId, sceneFile, ...extra] = process.argv.slice(2);
  if (appId === "--help" && !sceneFile) { console.log(usage); return; }
  const match = identity.exec(appId ?? "");
  if (!match || !sceneFile || extra.length) throw new Error(usage);
  const [, publisher, app, major, minor, patch] = match;
  const version = `${major}.${minor}.${patch}`;
  const scenes = verifyScenes(JSON.parse(await readFile(resolve(sceneFile), "utf8")));
  const releaseRoot = join(project, "apps", publisher, app, "versions", version);
  const source = join(releaseRoot, "package");
  const release = JSON.parse(await readFile(join(releaseRoot, "release.json"), "utf8"));
  const cli = await chooseCLI(release);
  await access(cli);
  const chromeBinary = process.env.COVE_BROWSER_BIN ??
    (process.platform === "darwin"
      ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
      : "/usr/bin/google-chrome");
  await access(chromeBinary);

  const temporary = await mkdtemp(join(tmpdir(), "cove-app-media-"));
  const output = join(project, ".artifacts", "app-media", publisher, app, version);
  const staged = join(temporary, "captures");
  await mkdir(staged);
  let preview, chrome, parent, child;
  try {
    const descriptor = join(temporary, "launch.json");
    preview = spawn(cli, ["dev", source, "--no-open", "--launch-file", descriptor,
      "--data-dir", join(temporary, "data")], {
      env: { ...process.env, COVE_DATA_DIR: join(temporary, "data") },
      stdio: ["ignore", "pipe", "pipe"],
    });
    preview.stdout.resume();
    preview.stderr.resume();
    let previewError;
    preview.on("error", (error) => { previewError = error; });
    const launch = await until(async () => {
      if (previewError) throw new Error(`Cove App preview could not start: ${previewError.code}`);
      if (preview.exitCode !== null) throw new Error("Cove App preview exited before launch.");
      return JSON.parse(await readFile(descriptor, "utf8"));
    }, "Cove App preview startup");
    privateLaunchURL = launch.url;
    const launchURL = new URL(launch.url);
    if (launchURL.protocol !== "http:" || launchURL.hostname !== "127.0.0.1" ||
        launchURL.username || launchURL.password)
      throw new Error("Unexpected Cove App preview address.");

    const profile = join(temporary, "chrome");
    await mkdir(profile);
    chrome = spawn(chromeBinary, [
      "--headless=new", "--no-first-run", "--no-default-browser-check",
      "--disable-sync", "--disable-background-networking", "--remote-debugging-port=0",
      `--user-data-dir=${profile}`, "about:blank",
    ], { stdio: "ignore" });
    let chromeError;
    chrome.on("error", (error) => { chromeError = error; });
    const port = await until(async () => {
      if (chromeError) throw new Error(`Chrome could not start: ${chromeError.code}`);
      if (chrome.exitCode !== null) throw new Error("Chrome exited before startup.");
      return debugPort(await readFile(join(profile, "DevToolsActivePort"), "utf8"));
    }, "Chrome startup");
    const chromeOrigin = `http://127.0.0.1:${port}`;
    const targets = await (await fetch(chromeOrigin + "/json/list")).json();
    const page = targets.find((target) => target.type === "page");
    if (!page) throw new Error("Chrome page target unavailable.");
    parent = await connectCDP(page.webSocketDebuggerUrl, port);
    await parent.call("Runtime.enable");
    await parent.call("Page.enable");
    await parent.call("Page.navigate", { url: launch.url });
    await until(() => browserCall(parent, () => !!document.querySelector("#app[src]")), "App frame");
    const frameTarget = await until(async () => {
      const list = await (await fetch(chromeOrigin + "/json/list")).json();
      return list.find((target) => target.type === "iframe" &&
        target.url.startsWith(launchURL.origin + "/app-assets/"));
    }, "App frame target");
    child = await connectCDP(frameTarget.webSocketDebuggerUrl, port);
    await child.call("Runtime.enable");

    const records = [];
    let coverRecord;
    for (const shot of [...(scenes.cover ? [scenes.cover] : []), ...scenes.shots]) {
      await parent.call("Emulation.setDeviceMetricsOverride", {
        width: Math.max(shot.width + 100, 500), height: shot.height + 320,
        deviceScaleFactor: 1, mobile: false,
      });
      await parent.call("Emulation.setEmulatedMedia", {
        features: [{ name: "prefers-reduced-motion", value: "reduce" }],
      });
      await browserCall(parent, (width, height, theme) => {
        document.querySelector("main").style.maxWidth = "none";
        const viewport = document.querySelector("#viewport");
        viewport.style.maxWidth = "none";
        viewport.style.width = `${width}px`;
        const frame = document.querySelector("#app");
        frame.style.width = `${width}px`;
        frame.style.height = `${height}px`;
        frame.style.border = "0";
        frame.style.borderRadius = "0";
        const select = document.querySelector("#theme");
        select.value = theme;
        select.dispatchEvent(new Event("change", { bubbles: true }));
      }, [shot.width, shot.height, shot.theme ?? "light"]);
      await until(() => browserCall(child, (selector) => {
        const element = document.querySelector(selector);
        return !!element && element.getClientRects().length > 0;
      }, [shot.ready]), `Ready state for ${shot.name}`);
      for (const step of shot.steps ?? []) {
        if (step.waitFor) {
          await until(() => browserCall(child, (selector) => {
            const element = document.querySelector(selector);
            return !!element && element.getClientRects().length > 0;
          }, [step.waitFor]), `Step in ${shot.name}`);
        } else if (step.waitText) {
          await until(() => browserCall(child, (selector, text) =>
            document.querySelector(selector)?.textContent.includes(text) ?? false,
          [step.waitText.selector, step.waitText.text]), `Text in ${shot.name}`);
        } else if (step.click) {
          await until(() => browserCall(child, (selector) => {
            const element = document.querySelector(selector);
            if (!element || !element.getClientRects().length) return false;
            element.click();
            return true;
          }, [step.click]), `Click in ${shot.name}`);
        } else if (step.fill) {
          await until(() => browserCall(child, (selector, value) => {
            const element = document.querySelector(selector);
            if (!element || !element.getClientRects().length || !("value" in element)) return false;
            element.value = value;
            element.dispatchEvent(new Event("input", { bubbles: true }));
            element.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          }, [step.fill.selector, step.fill.value]), `Fill in ${shot.name}`);
        }
      }
      await browserCall(child, async () => {
        await document.fonts.ready;
        const images = [...document.images];
        // Offscreen lazy images can wait indefinitely when the preview viewport is fixed.
        for (const image of images) image.loading = "eager";
        await Promise.all(images.map((image) => image.decode().catch(() => {})));
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      });
      const clip = await browserCall(parent, () => {
        const rect = document.querySelector("#app").getBoundingClientRect();
        return { x: Math.round(rect.x), y: Math.round(rect.y),
          width: Math.round(rect.width), height: Math.round(rect.height), scale: 1 };
      });
      if (clip.width !== shot.width || clip.height !== shot.height)
        throw new Error(`App frame size differs from ${shot.name} scene.`);
      const image = await parent.call("Page.captureScreenshot", {
        format: "webp", captureBeyondViewport: true, clip,
      });
      const bytes = Buffer.from(image.data, "base64");
      if (bytes.toString("ascii", 0, 4) !== "RIFF" ||
          bytes.toString("ascii", 8, 12) !== "WEBP")
        throw new Error(`Chrome did not return WebP for ${shot.name}.`);
      const path = `${shot.name}.webp`;
      await writeFile(join(staged, path), bytes);
      const record = { name: shot.name, path, sha256: createHash("sha256").update(bytes).digest("hex"),
        bytes: bytes.length, width: clip.width, height: clip.height,
        alt: shot.alt, ...(shot.caption ? { caption: shot.caption } : {}) };
      if (shot === scenes.cover) coverRecord = record;
      else records.push(record);
    }
    await mkdir(output, { recursive: true });
    for (const record of [...(coverRecord ? [coverRecord] : []), ...records])
      await rename(join(staged, record.path), join(output, record.path));
    let previous;
    try {
      previous = JSON.parse(await readFile(join(output, "captures.json"), "utf8"));
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    const cover = coverRecord ?? (previous?.publisher === publisher && previous?.app === app && previous?.version === version
      ? previous.cover : undefined);
    await writeFile(join(output, "captures.json"), JSON.stringify({ publisher, app, version,
      ...(cover ? { cover } : {}), shots: records }, null, 2) + "\n");
    console.log(`Captured ${records.length} App screenshots${coverRecord ? " and a cover" : ""} in ${output}`);
  } finally {
    child?.close();
    parent?.close();
    await stopProcess(preview);
    await stopProcess(chrome);
    await rm(temporary, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  }
}

main().catch((error) => {
  const message = String(error.message)
    .replaceAll(privateLaunchURL ?? "\0", "[private launch URL]")
    .replace(/(?:token|cove-session)=[^&#\s]+/g, "token=[redacted]");
  console.error(`Capture failed: ${message}`);
  process.exitCode = 1;
});
