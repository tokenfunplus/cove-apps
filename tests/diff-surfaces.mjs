// Run with node tests/diff-surfaces.mjs using the installed Chrome channel.
import { DatabaseSync } from "node:sqlite";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_CORE ?? "playwright-core",
);
const pkg = new URL(
  "../apps/cove/diff/versions/0.3.7/package/",
  import.meta.url,
);
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "chrome",
});
const errors = [];
try {
  const p = await browser.newPage({ reducedMotion: "reduce" });
  p.setDefaultTimeout(2800);
  p.on("pageerror", (e) => errors.push(e.message));
  let useDatabase = false;
  const db = new DatabaseSync(":memory:");
  const execute = ({ sql, params = [] }) => db.prepare(sql).run(...params);
  await p.exposeFunction("sqlTest", (method, ...args) => {
    if (method === "migrate") {
      if (!db.prepare("PRAGMA user_version").get().user_version) {
        for (const migration of args[0]) migration.forEach(execute);
        db.exec("PRAGMA user_version=1");
      }
    } else if (method === "query")
      return db.prepare(args[0]).all(...(args[1] || []));
    else if (method === "transaction") args[0].forEach(execute);
    else return execute({ sql: args[0], params: args[1] });
  });
  let surface = "panel",
    snapshot;
  const act = (a) => p.locator('[data-act="' + a + '"]:visible').first();
  const click = (a) => act(a).click();
  const size = async (width, height = 580) => {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(44);
  };
  const check = async (name) => {
    const overflow = await p.evaluate(() =>
      [
        ...document.querySelectorAll(
          "button:not(dialog *),.tools,.step,.actions,.top,footer,.field",
        ),
      ]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return (
            r.width > 0 &&
            (r.left < -1 ||
              r.right > innerWidth + 1 ||
              (!el.closest(".jumpList") && r.bottom > innerHeight + 1))
          );
        })
        .map((el) => el.dataset.act || el.className),
    );
    assert.deepEqual(
      overflow,
      [],
      name + " at " + p.viewportSize().width + "px " + overflow,
    );
  };
  await p.route("https://diff.invalid/**", (route) => {
    const file = new URL(route.request().url()).pathname.slice(1);
    assert.match(file, /^[a-z.-]+$/);
    const sdk =
      "let context=" +
      JSON.stringify({ surface, snapshot }) +
      ";" +
      "document.documentElement.dataset.coveSurface=context.surface;window.cove={ready:Promise.resolve(),supports:()=>true,ui:{confirm:async()=>({confirmed:true}),getContext:()=>context,onContextChange:f=>f(context)}," +
      (surface === "inline"
        ? ""
        : "sql:{migrate:async()=>{},query:async()=>[],transaction:async()=>{},execute:async()=>{}},actions:{register:(name,f)=>window.capture=f},files:{open:async()=>null,save:async file=>{window.downloaded=file;return {downloaded:true}}},") +
      "};";
    const setup =
      useDatabase && surface !== "inline"
        ? sdk +
          'for(const key of ["query","execute","transaction","migrate"])cove.sql[key]=(...args)=>window.sqlTest(key,...args);'
        : sdk;
    return route.fulfill({
      contentType: {
        png: "image/png",
        html: "text/html",
        css: "text/css",
        js: "text/javascript",
      }[file.split(".").pop()],
      body: file === "cove-sdk.js" ? setup : readFileSync(new URL(file, pkg)),
    });
  });
  await size(320);
  await p.goto("https://diff.invalid/index.html");
  await act("next").waitFor();
  const nav = await act("next").boundingBox();
  for (let i = 0; i < 8; i++) await click("next");
  assert.deepEqual(await act("next").boundingBox(), nav);
  await p.keyboard.press("k");
  assert.equal(
    await p.evaluate(() => document.activeElement.dataset.act),
    "prev",
  );
  for (const theme of ["dark", "light"]) {
    await p.evaluate(
      (v) => (document.documentElement.dataset.coveTheme = v),
      theme,
    );
    for (let lang = 0; lang < 2; lang++) {
      for (const width of [
        318, 320, 375, 410, 480, 719, 720, 980, 1010, 1440,
      ]) {
        await size(width);
        await check("review " + theme);
      }
      await click("language");
    }
  }
  await size(320);
  await click("new");
  const text = Array.from(
    { length: 750 },
    (_, i) => "A repeated line " + i,
  ).join("\n");
  await p.locator("#input0").fill(text);
  await p
    .locator("#input1")
    .fill(
      text.replace("line 5", "item 5") + "\n" + "<img src=bad>".repeat(400),
    );
  await click("file0");
  for (const w of [480, 320, 1440, 320]) {
    await size(w, 460);
    await check("input");
  }
  assert.equal(await p.locator("#input0").inputValue(), text);
  await click("compare");
  await click("next");
  await p.locator(".lines").evaluate((e) => (e.scrollTop = e.scrollHeight));
  await check("long block");
  assert.equal(await p.locator("img[src=bad]").count(), 0);
  await click("prev");
  snapshot = await p.evaluate(() => window.capture());
  assert.equal(snapshot.items.length, 2);
  await click("view");
  await click("next");
  await check("bottom");
  await click("language");
  await check("translated");
  await size(1024);
  await click("unified");
  await click("only");
  await check("filtered");
  await click("one");
  await size(320, 540);
  await click("keep0");
  await click("flag");
  await click("more");
  await click("note");
  await p.locator("#entry").fill("local note");
  await click("note-save");
  await click("filter");
  await click("show-flagged");
  assert.match(await p.locator(".focusPaper").innerText(), /local note/);
  assert(
    !JSON.stringify(await p.evaluate(() => window.capture())).includes(
      "local note",
    ),
  );
  await click("filter");
  await click("show-all");
  await click("merge");
  await check("merge");
  await p.locator("#merged").fill("free text");
  await click("undo");
  assert.notEqual(await p.locator("#merged").inputValue(), "free text");
  await click("redo");
  assert.equal(await p.locator("#merged").inputValue(), "free text");
  await click("undo");
  await click("view");
  await click("new");
  await click("purpose");
  await click("purpose-prompt");
  await p.locator("#input0").fill("Role: Editor\nRules: 10 words");
  await p.locator("#input1").fill("Role: Reviewer\nRules: 50 words");
  await click("compare");
  await click("format");
  assert.equal(await p.locator("tbody tr").count(), 2);
  await click("dismiss");
  await click("keep0");
  await click("merge");
  assert.equal(
    await p.locator("#merged").inputValue(),
    "Role: Editor\nRules: 50 words",
  );
  await click("more");
  await click("custom");
  await p.locator("#entry").fill("Rules: 25 words");
  await click("custom-save");
  assert.equal(
    await p.locator("#merged").inputValue(),
    "Role: Editor\nRules: 25 words",
  );
  await click("edit");
  await p.locator("#input0").fill("Start\nRole: Editor\nRules: 10 words");
  await p.locator("#input1").fill("Start\nRole: Reviewer\nRules: 50 words");
  await click("compare");
  await click("merge");
  assert.equal(
    await p.locator("#merged").inputValue(),
    "Start\nRole: Editor\nRules: 25 words",
  );
  await click("more");
  await click("all-new");
  assert.equal(
    await p.locator("#merged").inputValue(),
    "Start\nRole: Reviewer\nRules: 50 words",
  );
  await click("undo");
  await click("redo");
  for (const width of [318, 320, 375, 410, 480, 719, 720, 980, 1010, 1440]) {
    await size(width);
    await check("merge with preview");
  }
  await click("view");
  await click("to-0");
  await p.keyboard.press("ArrowDown");
  assert.equal(
    await p.evaluate(() => document.activeElement.dataset.act),
    "to-1",
  );
  await click("merge");
  await p.locator("#merged").fill("A hand-edited draft");
  await p.keyboard.press("Control+z");
  assert.equal(await p.evaluate(() => document.activeElement.id), "merged");
  await click("more");
  await click("both");
  await click("view");
  assert.equal(
    await p
      .locator(".change.active .minus")
      .evaluate((el) => getComputedStyle(el).textDecorationLine),
    "none",
  );
  await click("new");
  const lines = Array.from({ length: 400 }, (_, i) => "line " + i);
  await p.locator("#input0").fill(lines.join("\n"));
  await p
    .locator("#input1")
    .fill(
      lines.map((s, i) => (i === 0 || i === 399 ? "revised" : s)).join("\n"),
    );
  await click("compare");
  if ((await act("only").getAttribute("aria-pressed")) === "true")
    await click("only");
  await click("morePage");
  assert.equal(await act("keep0").count(), 0);
  await click("next");
  await click("merge");
  assert(await p.locator("#merged").evaluate((el) => el.scrollTop > 0));
  await p.keyboard.press("Control+f");
  await click("scope-line");
  await p.locator("#findText").fill("202");
  await p.keyboard.press("Enter");
  assert.match(await p.locator(".located").innerText(), /line 201/);
  await click("one");
  await click("prev");
  await click("more");
  await click("custom");
  await p.locator("#entry").fill("custom here");
  await click("custom-save");
  await click("flag");
  await click("filter");
  await click("show-flagged");
  assert.equal((await p.evaluate(() => window.capture())).items.length, 1);
  await click("more");
  await click("all-new");
  await click("merge");
  assert.match(await p.locator("#merged").inputValue(), /^custom here/);
  await click("new");
  await p.locator("#input0").fill("abc\nold");
  await p.locator("#input1").fill("ABC\nnew");
  await click("compare");
  await click("more");
  await click("custom");
  await p.locator("#entry").fill("important");
  await click("custom-save");
  for (const flag of [true, false]) {
    await click("options");
    await p.locator("#fold").setChecked(flag);
    await click("apply");
  }
  await click("merge");
  assert.equal(await p.locator("#merged").inputValue(), "important\nnew");
  const checkModal = async () => {
    const over = await p.locator("dialog").evaluate((el) =>
      Array.from(el.querySelectorAll("button,input,.body"))
        .filter(
          (x) =>
            x.getBoundingClientRect().right > innerWidth + 1 ||
            x.getBoundingClientRect().left < -1,
        )
        .map((x) => x.dataset.act || x.tagName),
    );
    assert.deepEqual(over, []);
  };
  await size(320, 510);
  for (let lang = 0; lang < 2; lang++) {
    await click("export");
    await checkModal();
    await click("verify-0");
    await checkModal();
    await click("dismiss");
    await click("history");
    await p.locator('dialog [data-act="versions"]').click();
    await checkModal();
    await click("dismiss");
    await click("find");
    await checkModal();
    await click("scope-changes");
    await p.locator("#findText").fill("ABC");
    await p.keyboard.press("Enter");
    await click("language");
  }
  // Use an in-memory database for reloads between distinct host views.
  useDatabase = true;
  surface = "page";
  const reloadApp = async () => {
    await p.goto("https://diff.invalid/index.html");
    await act("new").waitFor();
  };
  const saved = async () => p.locator("#saveState.saved").waitFor();
  const create = async (name, a, b, temporary = false) => {
    await click("new");
    await p.locator("#title").fill(name);
    await p.locator("#input0").fill(a);
    await p.locator("#input1").fill(b);
    if (temporary) await p.locator("#remember").uncheck();
    await click("compare");
    await p
      .locator(temporary ? "#saveState.temp" : "#saveState.saved")
      .waitFor();
  };
  await size(1120, 720);
  await reloadApp();
  await create("First", "Launch", "Release");
  await click("merge");
  const editor = p.locator("#merged");
  await editor.fill("Ship");
  // The fast path must reach SQLite before the typing undo group closes.
  await p.locator("#saveState.saved").waitFor({ timeout: 450 });
  assert.equal(
    db.prepare("SELECT draft FROM comparisons").get().draft,
    '[0,0,"Ship"]',
  );
  await editor.pressSequentially(" today");
  await saved();
  await reloadApp();
  await click("merge");
  assert.equal(await editor.inputValue(), "Ship today");
  await editor.fill("Ship");
  await saved();
  await click("undo");
  await saved();
  assert.equal(await editor.inputValue(), "Ship today");
  await click("redo");
  await saved();
  assert.equal(await editor.inputValue(), "Ship");
  await click("export");
  await p.locator(".draftSummary").waitFor();
  await click("dismiss");
  await click("edit");
  await click("options");
  await p.locator("#fold").check();
  await click("apply");
  await click("compare");
  await saved();
  await click("options");
  await p.locator("#fold").uncheck();
  await click("apply");
  await saved();
  assert.equal(await p.locator("#merged").inputValue(), "Ship");
  assert.equal(db.prepare("SELECT count(*) n FROM comparisons").get().n, 1);
  await create("Second", "id,value\n1,ALPHA", "id,value\n1,alpha");
  await size(320, 510);
  for (let i = 0; i < 2; i++) {
    await click("options");
    await checkModal();
    const radio = p.locator('input[value="lines"]');
    await radio.check();
    await p.keyboard.press("ArrowRight");
    assert(await p.locator('input[value="keyed"]').isChecked());
    await p.locator("#fold").check();
    await click("apply");
    await saved();
    assert.equal(await act("keep0").count(), 0);
    await click("language");
  }
  await click("history");
  await p
    .locator(".entry button:first-child")
    .filter({ hasText: "First" })
    .click();
  await p.locator("dialog[open]").waitFor({ state: "hidden" });
  // A different frame made a later selection. Re-activating this one
  // must hand off its own document even when no text is changed.
  const other = db
    .prepare("SELECT id FROM comparisons WHERE title='Second'")
    .get();
  db.prepare("UPDATE prefs SET value=? WHERE key='selection'").run(other.id);
  await p.evaluate(() => window.dispatchEvent(new Event("focus")));
  await p.evaluate(() => window.sqlTest("query", "SELECT 1"));
  surface = "panel";
  await reloadApp();
  assert.equal(await p.locator(".docTitle").innerText(), "First");
  assert.match(
    (await p.evaluate(() => window.capture())).items[0].content,
    /Launch/,
  );
  const longline =
    '{"list":[' +
    Array.from({ length: 760 }, (_, i) => '"item-' + (1000 + i) + '"').join(
      ",",
    ) +
    '],"status":"';
  await create("Search", longline + 'draft"}', longline + 'approved"}');
  await click("find");
  await p.locator("#findText").fill("approved");
  await p.keyboard.press("Enter");
  assert(
    await p.evaluate(() => {
      const hit = Array.from(CSS.highlights.get("diff-hit"))[0];
      const box = document.querySelector(".lines").getBoundingClientRect(),
        rect = hit.getBoundingClientRect();
      return (
        hit.toString() === "approved" &&
        rect.top >= box.top &&
        rect.bottom <= box.bottom
      );
    }),
  );
  await click("find");
  await p.locator("#findText").fill("item-");
  await p.keyboard.press("ArrowUp");
  assert.match(await p.locator("#hits").innerText(), /1520 \/ 1520/);
  await p.keyboard.press("Enter");
  assert(
    await p.evaluate(() => {
      const match = Array.from(CSS.highlights.get("diff-hit"))[0];
      const range = match.cloneRange();
      range.setStart(match.startContainer.parentElement.closest("code"), 0);
      return range.toString().endsWith('item-1758","item-');
    }),
  );
  const handoff = async () => {
    // Wait only for SDK calls already sent by this frame.
    await p.evaluate(() => window.sqlTest("query", "SELECT 1"));
    await reloadApp();
    return (await p.evaluate(() => window.capture())).items;
  };
  const input = (label) =>
    Array.from(
      { length: 101 },
      (_, n) => "item-" + (n + 1) + " = " + label,
    ).join("\n");
  await size(1120, 720);
  await create("Long list", input("draft"), input("final"));
  await click("prev");
  const page = await handoff();
  assert.equal(page.length, 100);
  assert.match(page[0].content, /item-101 = final/);
  await create("Scope", "alpha\nbravo\ncharlie", "ALPHA\nBRAVO\nCHARLIE");
  await click("keep1");
  await saved();
  await click("to-1");
  await click("flag");
  await saved();
  for (const [scope, n] of [
    ["flagged", 1],
    ["pending", 2],
    ["all", 3],
  ]) {
    await click("filter");
    await click("show-" + scope);
    const result = await handoff();
    assert.equal(result.length, n);
    assert.match(result[0].content, /bravo/);
    if (scope !== "all")
      assert(result.every((item) => !item.content.includes("alpha")));
  }
  const original = "id,stage\n1,Draft\n2,Review\n3,Publish";
  for (const stage of ["Publish", "Release"]) {
    await create(
      "Order " + stage,
      original,
      "id,stage\n1,Draft\n3," + stage + "\n2,Review",
    );
    await click("export");
    await click("report");
    const report = await p.evaluate(() => window.downloaded);
    assert.equal(report.name, "changes.txt");
    assert.match(report.text, /2.*3 → 4/);
    assert.match(report.text, /3.*4 → 3/);
    if (stage === "Release") assert.match(report.text, /\+ 3,Release/);
  }
  const span = "x".repeat(99000);
  await create("Distant edits", span + "old", span + "new");
  await click("merge");
  await editor.fill("HEAD " + span + "new");
  await saved();
  await editor.fill("HEAD " + span + "new!");
  await saved();
  const stored = db
    .prepare("SELECT draft FROM comparisons WHERE title=?")
    .get("Distant edits").draft;
  assert(JSON.parse(stored).parts && stored.length < 100);
  await reloadApp();
  await click("merge");
  assert.equal((await editor.inputValue()) === "HEAD " + span + "new!", true);
  await click("versions");
  await click("pin");
  await click("dismiss");
  const total = () => db.prepare("SELECT count(*) n FROM comparisons").get().n;
  for (let i = total(); i < 12; i++)
    await create("Document " + i, "Left", "Right");
  db.prepare(
    "UPDATE comparisons SET updated=1 WHERE title='Distant edits'",
  ).run();
  await size(320, 510);
  await click("new");
  await p.locator("#title").fill("Thirteenth");
  await p.locator("#input0").fill("First");
  await p.locator("#input1").fill("Second");
  for (let i = 0; i < 2; i++) {
    await click("compare");
    await act("session").waitFor();
    await checkModal();
    assert.match(await p.locator("dialog").innerText(), /Distant edits/);
    assert.equal(
      await p.evaluate(() => document.activeElement.dataset.act),
      "session",
    );
    await p.keyboard.press("Escape");
    await click("language");
  }
  await click("compare");
  await click("session");
  await p.locator("#saveState.temp").waitFor();
  assert.equal(total(), 12);
  await click("history");
  await p
    .locator(".entry button:first-child")
    .filter({ hasText: "Distant edits" })
    .click();
  await click("merge");
  assert.equal((await editor.inputValue()) === "HEAD " + span + "new!", true);
  await click("versions");
  await act("restore-0").waitFor();
  await click("duplicate");
  await act("replace-oldest").waitFor();
  await checkModal();
  // Another window edited the oldest record while confirmation was open.
  db.prepare(
    "UPDATE comparisons SET updated=updated+1 WHERE title='Distant edits'",
  ).run();
  await click("replace-oldest");
  await p.waitForFunction(() =>
    document.querySelector("#notice").textContent.includes("History is full"),
  );
  assert.equal(total(), 12);
  assert.equal(
    db
      .prepare("SELECT count(*) n FROM comparisons WHERE title='Distant edits'")
      .get().n,
    1,
  );
  await click("new");
  assert(await p.locator("#remember").isChecked());
  await p.locator("#title").fill("Approved");
  await p.locator("#input0").fill("First");
  await p.locator("#input1").fill("Second");
  await click("compare");
  await click("replace-oldest");
  await saved();
  assert.equal(total(), 12);
  assert.equal(
    db
      .prepare("SELECT count(*) n FROM comparisons WHERE title='Distant edits'")
      .get().n,
    0,
  );
  assert.equal(
    db
      .prepare("SELECT count(*) n FROM comparisons WHERE title='Approved'")
      .get().n,
    1,
  );
  await create("Temporary", "private old", "private new", true);
  await p.waitForFunction(() =>
    document.querySelector("#notice")?.textContent.includes("change"),
  );
  await reloadApp();
  await p.locator(".selection").waitFor();
  await check("session-only");
  assert.equal(total(), 12);
  await assert.rejects(
    p.evaluate(() => window.capture()),
    /Choose a saved comparison/,
  );
  // Fresh data in the test-only SQLite database for the cross-window cases.
  db.exec("DELETE FROM comparisons; DELETE FROM prefs; DELETE FROM fragments");
  await size(1150, 720);
  await reloadApp();
  await create("Conflicting changes", "Before", "After");
  await click("merge");
  const changeRevision = db.prepare(
    "UPDATE comparisons SET updated=updated+1 WHERE title=?",
  );
  changeRevision.run("Conflicting changes");
  // Hold the new row insertion until a second input has arrived.
  await p.evaluate(() => {
    const execute = window.cove.sql.execute;
    window.cove.sql.execute = async (sql, ...args) => {
      if (sql.startsWith("INSERT INTO comparisons"))
        await new Promise((resolve) => {
          window.finishCopy = resolve;
        });
      return execute(sql, ...args);
    };
  });
  await editor.fill("AfterS");
  await p.waitForFunction(() => !!window.finishCopy);
  await editor.fill("AfterSHIP");
  await p.evaluate(() => window.finishCopy());
  await saved();
  await reloadApp();
  await click("merge");
  assert.equal(await editor.inputValue(), "AfterSHIP");
  assert.equal(total(), 2);
  await click("history");
  const rowId = db
    .prepare("SELECT id FROM comparisons WHERE title=?")
    .get("Conflicting changes").id;
  changeRevision.run("Conflicting changes");
  await click("forget-" + rowId);
  await p.locator("dialog .warn").waitFor();
  assert.equal(total(), 2);
  await click("dismiss");
  await p.evaluate(() => {
    window.cove.ui.confirm = async () => {
      await window.sqlTest(
        "execute",
        "UPDATE comparisons SET updated=updated+1 WHERE title=?",
        ["Conflicting changes"],
      );
      return { confirmed: true };
    };
  });
  await click("history");
  await click("forget-" + rowId);
  await p.locator("dialog .warn").waitFor();
  assert.equal(total(), 2);
  await click("dismiss");

  await click("new");
  await p.locator("#input0").fill("Uncompared");
  await p.waitForFunction(
    async () =>
      (
        await window.cove.sql.query(
          "SELECT value FROM prefs WHERE key='selection'",
        )
      )[0].value === "editing",
  );
  await reloadApp();
  await p.locator(".selection").waitFor();
  await assert.rejects(
    p.evaluate(() => window.capture()),
    /Choose a saved comparison/,
  );
  await create("Navigation", input("draft"), input("final"));
  await click("prev");
  await click("flag");
  await saved();
  await click("next");
  changeRevision.run("Navigation");
  await click("filter");
  await click("show-flagged");
  const onlyFlagged = await handoff();
  assert.equal(onlyFlagged.length, 1);
  assert.match(onlyFlagged[0].content, /item-101 = final/);
  // A jump within the current scope must not broaden bulk edits or Chat.
  const findText = async (text) => {
    await click("find");
    await p.locator("#findText").fill(text);
    await p.keyboard.press("Enter");
  };
  await findText("item-101");
  assert.equal(await p.locator(".jump").count(), 1);
  await click("more");
  assert.equal(await act("all-new").innerText(), "Accept filtered (1)");
  await click("all-new");
  await saved();
  await click("export");
  assert.equal(await act("check-pending").locator("b").innerText(), "100");
  await click("dismiss");
  assert.equal((await handoff()).length, 1);
  await click("merge");
  await click("view");
  await findText("item-1 ");
  await act("reveal-change").waitFor();
  await click("dismiss");
  assert.equal((await handoff()).length, 1);
  await findText("item-1 ");
  await click("reveal-change");
  assert.equal((await handoff()).length, 100);
  // A long hit switches Review to Compare. Pages with no eligible change
  // must not promote an unfiltered row to the active change.
  const records = Array.from({ length: 320 }, (_, n) =>
    "Row" + n + "=" + "context ".repeat(18) + "original",
  );
  await create(
    "Filtered pages",
    records.join("\n"),
    records.join("\n").replaceAll("original", "updated"),
  );
  await click("flag");
  await saved();
  await click("filter");
  await click("show-flagged");
  await click("one");
  await size(320, 500);
  await findText("Row0=");
  await check("filtered comparison");
  await click("morePage");
  await click("morePage");
  assert.equal(await act("keep0").count(), 0);
  await findText("Row290=");
  await checkModal();
  assert.equal(
    await p.evaluate(() => document.activeElement.innerText),
    "Keep filter",
  );
  await p.keyboard.press("Escape");
  await click("next");
  assert.equal((await handoff()).length, 1);
  await size(1120, 720);
  const base = "id,stage\n1,Draft\n2,Review\n3,Publish";
  await create("Order only", base, "id,stage\n1,Draft\n3,Publish\n2,Review");
  const positions = await p.evaluate(() => window.capture());
  assert.equal(positions.items.length, 2);
  assert.match(positions.items[0].content, /Row 3\n\+ .*Row 4/);
  await click("format");
  assert.match(await p.locator("dialog").innerText(), /Row number/);
  await click("dismiss");
  for (const [a, b, expected] of [
    [base, base + "\n", /Final newline added/],
    [base + "\n", base, /Final newline removed/],
    [
      base,
      "id,stage\n0,Start\n2,Review\n1,Draft\n3,Publish",
      /Row 3 unchanged.*2 → 1/,
    ],
  ]) {
    await create("File details", a, b);
    await click("export");
    await click("report");
    const text = await p.evaluate(() => window.downloaded.text);
    assert.match(text, expected);
    assert(!text.includes("3 → 3"));
  }
  // Re-comparing one new end of a move must invalidate both old picks.
  const left = "PORT=3000\nHOST=localhost\nTIMEOUT=30";
  const right = "HOST=localhost\nPORT=4000\nTIMEOUT=30";
  await create("Moved setting", left, right);
  await click("keep0");
  await click("more");
  await click("note");
  await p.locator("#entry").fill("Only 4000");
  await click("note-save");
  await saved();
  await click("edit");
  await p.locator("#input1").fill(right.replace("4000", "5000"));
  await click("compare");
  await saved();
  await click("merge");
  assert.equal(await editor.inputValue(), right.replace("4000", "5000"));
  assert.doesNotMatch(await p.locator(".focusPaper").innerText(), /Only 4000/);
  await click("export");
  assert.equal(await act("check-pending").locator("b").innerText(), "2");
  await click("dismiss");

  const common = "heading ".repeat(1450) + "UNIQUE_END";
  await create("Hidden source", "old\n" + common, "new\n" + common);
  await click("history");
  await p.locator("#historyFind").fill("Moved setting");
  await p.keyboard.press("ArrowDown");
  assert.match(
    await p.evaluate(() => document.activeElement.innerText),
    /^Moved setting/,
  );
  await p.keyboard.press("ArrowUp");
  assert.equal(
    await p.evaluate(() => document.activeElement.id),
    "historyFind",
  );
  await click("dismiss");
  if ((await act("unified").getAttribute("aria-pressed")) === "false")
    await click("unified");
  for (const width of [1150, 320]) {
    await size(width, 510);
    await click("find");
    await click("scope-all");
    await p.locator("#findText").fill("UNIQUE_END");
    await p.keyboard.press("Enter");
    assert(
      await p.evaluate(() => {
        const range = Array.from(CSS.highlights.get("diff-hit") || [])[0];
        const hit = range?.getBoundingClientRect(),
          box = document.querySelector(".lines").getBoundingClientRect();
        return (
          range?.toString() === "UNIQUE_END" &&
          hit.top >= box.top &&
          hit.bottom <= box.bottom
        );
      }),
    );
  }
  // Give the sharing checks a fresh history, independent of the 12-slot cap.
  db.exec("DELETE FROM comparisons; DELETE FROM prefs; DELETE FROM fragments");
  await reloadApp();
  const table = Array.from({ length: 110 }, (_, i) => i + 1 + ",Yes");
  await create(
    "Order range",
    "id,value\n" + table.join("\n"),
    "id,value\n" + table.toReversed().join("\n") + "\n",
  );
  const chooseRange = async (value) => {
    const index = await p.locator("#chatRange option").evaluateAll(
      (options, value) => options.findIndex(option => option.value === value), value,
    );
    assert(index >= 0);
    await p.locator('.cv-choice[data-for="chatRange"]').click();
    await p.locator('.cv-popup [role="option"]').nth(index).click();
  };
  const selectRange = async (value) => {
    await click("format");
    await chooseRange(value);
    await checkModal();
  };
  await selectRange("100-110");
  assert.equal(await p.locator(".cells .inRange").count(), 10);
  assert.equal(await p.locator(".inRange td").first().innerText(), "101");
  await click("dismiss");
  const last = await handoff();
  assert.equal(last.length, 10);
  assert.match(last[9].label, /110\/110/);
  assert.match(last[9].content, /Row 111\n\+ .*Row 2/);
  await selectRange("110-111");
  assert.match(await p.locator(".inRange").innerText(), /Final newline/);
  assert(
    await p.locator(".inRange").evaluate((el) => {
      const hit = el.getBoundingClientRect(),
        cells = el.closest(".cells");
      return (
        hit.bottom <= cells.getBoundingClientRect().bottom + 1 &&
        hit.top >= cells.querySelector("th").getBoundingClientRect().bottom - 1
      );
    }),
  );
  await click("dismiss");
  const newline = await handoff();
  assert.equal(newline.length, 1);
  assert.match(newline[0].label, /Final newline added/);
  await selectRange("");
  await click("dismiss");
  const auto = await handoff();
  assert.equal(auto.length, 100);
  assert.match(auto[0].label, / 1\/110/);
  const bigKey = table.map(
    (x, i) => "&".repeat(160) + i + "," + x.split(",")[1],
  );
  await create(
    "Byte budget",
    "id,value\n" + bigKey.join("\n"),
    "id,value\n" + bigKey.toReversed().join("\n"),
  );
  await click("format");
  const options = await p
    .locator("#chatRange option")
    .evaluateAll((list) => list.map((e) => e.value).filter(Boolean));
  assert(options.length > 2);
  let seen = 0;
  for (const value of options) {
    await chooseRange(value);
    const chunk = await p.evaluate(() => window.capture());
    assert(
      Buffer.byteLength(JSON.stringify(chunk).replace(/[<>&]/g, "\\u0000")) <=
        65536,
    );
    for (const item of chunk.items)
      assert(item.label.endsWith(" " + ++seen + "/110"));
  }
  assert.equal(seen, 110);
  await click("dismiss");
  // Reopening in another language must keep an entire byte-limited batch.
  const identifiers = table.map((row) =>
    row.replace(",", "x".repeat(132) + ","),
  );
  await create(
    "Text comparison",
    "id,value\n" + identifiers.join("\n"),
    "id,value\n" + identifiers.toReversed().join("\n"),
  );
  await click("format");
  const batches = () =>
    p
      .locator("#chatRange option")
      .evaluateAll((list) => list.map((e) => e.value));
  const english = await batches();
  const first = english[1];
  await chooseRange(first);
  await click("dismiss");
  await click("language");
  const translated = await handoff();
  assert.equal(translated.length, Number(first.split("-")[1]));
  await click("format");
  assert.deepEqual(await batches(), english);
  assert.equal(await p.locator("#chatRange").inputValue(), first);
  await click("dismiss");
  await click("language");
  // A longer title repeats in every label. Never offer a stale range or
  // silently fall back to automatic selection after a rename.
  const rename = async (name) => {
    await click("history");
    await click("rename");
    await p.locator("#rename").fill(name);
    await click("rename-save");
    await saved();
  };
  const longTitle = "Customer migration / Warehouse allocation 2026 / Sign-off v2";
  await rename(longTitle);
  await assert.rejects(handoff(), /new range/i);
  await click("format");
  assert.equal(await p.locator("#chatRange").inputValue(), "choose");
  assert(!(await batches()).includes(first));
  assert.equal(await p.locator(".inRange").count(), 0);
  await checkModal();
  const smaller = (await batches()).find((s) => s.startsWith("0-"));
  assert(Number(smaller.split("-")[1]) < translated.length);
  await chooseRange(smaller);
  assert(!(await batches()).includes("choose"));
  await click("dismiss");
  const afterRename = await handoff();
  assert.equal(afterRename.length, Number(smaller.split("-")[1]));
  assert(afterRename.every((item) => item.label.startsWith(longTitle)));
  await rename("Text comparison");
  assert.equal((await handoff()).length, afterRename.length);
  await selectRange(first);
  await click("dismiss");
  await click("edit");
  await p.locator("#title").fill("&".repeat(64));
  await click("compare");
  await saved();
  await assert.rejects(handoff(), /new range/i);
  await selectRange("");
  await click("dismiss");
  assert((await handoff()).length > 0);
  await create("Session", "Previous", "Next", true);
  await click("more");
  await click("note");
  await p.locator("#entry").fill("Unsaved review note");
  await click("note-save");
  await click("edit");
  await p.locator("#input1").fill("Different section");
  await p.evaluate(() => {
    window.cove.ui.confirm = async ({ message }) => {
      window.promptText = message;
      return { confirmed: false };
    };
  });
  await click("compare");
  assert.match(await p.evaluate(() => window.promptText), /unsaved edits/);
  assert.equal(await p.locator("#input1").inputValue(), "Different section");
  await p.evaluate(() => {
    window.cove.ui.confirm = async () => ({ confirmed: true });
  });
  await click("cancel");
  await click("one");
  assert.match(
    await p.locator(".focusPaper").innerText(),
    /Unsaved review note/,
  );
  await click("merge");
  await editor.fill("Unsaved text");
  await click("versions");
  await click("pin");
  await click("dismiss");
  await size(320, 460);
  for (let i = 0; i < 2; i++) {
    await click("history");
    await p.locator(".entry button").first().click();
    await act("stay").waitFor();
    await checkModal();
    assert.equal(
      await p.evaluate(() => document.activeElement.dataset.act),
      "stay",
    );
    await click("stay");
    assert.equal(await editor.inputValue(), "Unsaved text");
    await click("language");
  }
  await click("new");
  await click("leave-export");
  await click("download");
  assert.equal(await p.evaluate(() => window.downloaded.text), "Unsaved text");
  await click("new");
  await click("leave-discard");
  await p.locator("#input0").waitFor();
  assert.equal(
    db.prepare("SELECT count(*) n FROM comparisons WHERE title='Session'").get()
      .n,
    0,
  );
  db.close();
  surface = "inline";
  await size(320, 360);
  await p.goto("https://diff.invalid/inline.html");
  await click("next");
  await p.locator("#excerpt").evaluate((e) => (e.scrollTop = e.scrollHeight));
  await check("card");
  for (const key of [
    "before",
    "after",
    "both",
    "summary",
    "item-0",
    "language",
    "prev",
  ]) {
    await click(key);
    await check("card " + key);
  }
  assert.equal(await p.locator("img").count(), 0);
  assert.deepEqual(errors, []);
  console.log("Diff surface checks passed.");
} finally {
  await browser.close();
}
