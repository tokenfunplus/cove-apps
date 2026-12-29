// Exercise the actual host SDK, migration checksums and database on disposable data.
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import { mkdtemp, cp, readFile, access } from "node:fs/promises";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { setTimeout as delay } from "node:timers/promises";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const work = await mkdtemp(join(tmpdir(), "branchline-upgrade-"));
const src = join(work, "package"),
  launch = join(work, "launch.json");
const old = process.env.BRANCHLINE_OLD || fileURLToPath(new URL("../../1.9.0/package", import.meta.url));
await cp(old, src, { recursive: true });
const command = process.env.COVEAPP_CLI || "coveapp";
const service = spawn(command, ["dev", src, "--no-open", "--launch-file", launch], {
  env: { ...process.env, COVE_DATA_DIR: join(work, "data") },
  stdio: ["ignore", "ignore", "inherit"],
});
const browser = await chromium.launch({ executablePath: process.env.COVE_BROWSER_BIN });
try {
  for (let i = 0; i < 100; i++) {
    if (
      await access(launch).then(
        () => true,
        () => false,
      )
    )
      break;
    await delay(100);
  }
  const { url } = JSON.parse(await readFile(launch, "utf8"));
  const page = await browser.newPage({
    viewport: { width: 1380, height: 1020 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = page.frameLocator("#app");
  const $ = (selector) => frame.locator(selector);
  const snap = async (name) => {
    if (process.env.BRANCHLINE_SCREENSHOTS)
      await page
        .locator("#app")
        .screenshot({ path: join(process.env.BRANCHLINE_SCREENSHOTS, "upgrade-" + name + ".png") });
  };
  async function check(selector, re) {
    await $(selector).filter({ hasText: re }).first().waitFor();
  }
  try {
    await page.goto(url);
    await $("#new:enabled").click();
    await $("#inputTitle").fill("First map");
    await $("#inputText").fill(
      "## Venue\nMeet at the west hall.\nThe hours are tentative.\n## Budget\nThe deposit is due in May.",
    );
    await $("#structureMode").check();
    await $("#build").click();
    await $("#editor").waitFor({ state: "hidden" });
    await $("#keep").click();
    await check("#mapKind", /Saved map/);
    await $("#new").click();
    await $("#inputText").fill("An unsaved memo.");
    await $("#editor .close").click();
    await $("#editor").waitFor({ state: "hidden" });
    await $("#resume").waitFor();
    await cp(fileURLToPath(new URL("../package/", import.meta.url)), src, { recursive: true });
    await page.locator("#reload").click();
    await $("#assistant:enabled").waitFor({ timeout: 12000 });
    await check("#title", /First map/);
    await check("#coverage", /3 \/ 3/);
    await $("#resume").click();
    await $("#editor").waitFor();
    assert.equal(await $("#inputText").inputValue(), "An unsaved memo.");
    await $("#editor .close").click();
    await $("#editIdea").click();
    await $("#nodeName").fill("Before merge");
    await $("#applyEdit").click();
    await $("#append").click();
    await $("#inputText").fill("## Venue\nAdd two chairs.\n## Staff\nCheck badges.");
    await $("#inputTitle").fill("Venue updates");
    await $("#structureMode").check();
    await $("#build").click();
    await $("#mergeDialog").waitFor();
    await snap("merge");
    await $("#mergeApply").click();
    await check("#count", /3 branches.*5 ideas/);
    await check("#stoplist", /Before merge/);
    await $("#keep").click();
    await check("#mapKind", /Saved map/);
    await $("#library").click();
    await $(".lib-open").click();
    await check("#count", /5 ideas/);
    await $("#library").click();
    await $(".lib-star").click();
    await $('.lib-star[aria-pressed="true"]').waitFor();
    await $(".lib-actions button:not(.lib-star)").click();
    await $(".lib-version button").waitFor();
    await $("#shelfTags").fill("Test, Local");
    await $("#confirmRename").click();
    await check(".lib-chips", /Local/);
    await $("#shelfSearch").fill("chairs");
    await check(".lib-snippet", /chairs/);
    await snap("library");
    await $(".lib-open").click();
    await check("#quote", /chairs/);
    await $("#draft").click();
    await page.waitForFunction(() => document.querySelector("#draft").value.includes("chairs"));
    await page.locator("#runAction").click();
    await page.locator("#actionResult").filter({ hasText: /Venue/ }).waitFor();
    await page.reload();
    await check("#title", /First map/);
    await check("#count", /3 branches.*5 ideas/);
    await snap("reopen");
    await $("#new").click();
    await $("#blank").click();
    await $("#inlineName").fill("Fresh idea");
    await $("#inlineName").press("Enter");
    await $("#keep").click();
    await check("#mapKind", /Saved map/);
    await page.reload();
    await check("#quote", /Fresh idea/);
    await $("#whiteboard").click();
    await $(".space-empty button").click();
    await $("#spaceText").fill("Persistent note");
    await $("#spaceSave").click();
    await check(".space-text", /Persistent note/);
    await $("#spaceFile").setInputFiles(join(src, "icon.png"));
    await $(".space-item img").waitFor();
    await page.reload();
    await $("#whiteboard:enabled").click();
    await check(".space-text", /Persistent note/);
    await $(".space-item img").waitFor();
    assert.ok(
      await $(".space-item img").evaluate(async (img) => {
        await img.decode();
        return img.naturalWidth > 0;
      }),
    );
    await $(".space-head .close").click();
    await page.locator("#runAction").click();
    await page.waitForFunction(
      () => !document.querySelector("#actionResult").textContent.includes("Fresh idea"),
    );
    assert.deepEqual(errors, []);
    console.log(
      "Cove preview passed previous-version upgrade, draft recovery, append, edit, versioning, tags, search, action, draft and reopen.",
    );
  } catch (e) {
    await snap("failure").catch(() => {});
    for (const sel of ["#status", "#editStatus", "#mergeNote", ".lib-status"]) {
      if (await $(sel).count()) console.error(sel, await $(sel).first().textContent());
    }
    console.error("Page errors:", errors);
    throw Error(e.message.replace(/https?:[^\s]+/g, "[local URL]"));
  }
} finally {
  service.kill("SIGINT");
  await browser.close();
}
