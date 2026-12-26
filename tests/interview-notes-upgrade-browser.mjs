// Run with node tests/interview-notes-upgrade-browser.mjs. The host is a
// deterministic fixture. SQLite runs locally and all interviews are invented.
import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { chromium } from "playwright-core";

const pkg = new URL("../apps/cove/interview-notes/versions/0.4.0/package/", import.meta.url);
const out = ".artifacts/upgrade/";
mkdirSync(out, {recursive: true});
const db = new DatabaseSync(":memory:");
const errors = [];
const demo = {
  title: "Night shift",
  transcript: "Alex: What time do you arrive?\nMira: I arrive at 9.\nAlex: Is that enough time?",
  notes: "Discuss the overnight shift.",
};
function fixture() {
  if (location.pathname === "/inline.html") {
    const snapshot = {
      items: [
        {label:"Morning", content:"# Morning\n\nLook at the pickup queue."},
        {label:"Evening", content:"Review <script>Tuesday</script> details."},
      ],
    };
    window.cove = {
      ready: Promise.resolve(),
      supports: method => method === "ui.setInlineHeight",
      ui: {getContext: () => ({surface:"inline",snapshot}), setInlineHeight: async h => window.requested = h},
    };
    return;
  }
  const panel = location.search === "?panel";
  const ctx = panel
    ? { surface: "panel", suggestedText: { origin: "answer", text: "<b>Interview from Chat</b>" } }
    : { surface: "page" };
  window.events = [];
  window.actions = {};
  window.allow = true;
  window.cove = {
    ready: Promise.resolve(),
    supports: method => !panel || !["ai.generateLocal", "local.segments", "chat.addToDraft"].includes(method),
    ui: { onContextChange(fn) { window.context = fn; fn(ctx); }, confirm: async () => ({confirmed: allow}) },
    actions: { register: (name, fn) => actions[name] = fn },
    local: {
      segments: async options => {
        events.push(options);
        return { segments: [{start: 75.5, end: 80, text: "New passage."}] };
      },
    },
    ai: {
      generateLocal: async () => { events.push("local"); return JSON.stringify({ids:[1]}); },
      generate: async () => { events.push("model"); return "Remote."; },
    },
    files: {
      open: async () => null,
      save: async ({text}) => { events.push(text); return {downloaded: true}; },
    },
    speech: { transcribe: async () => null },
    chat: { addToDraft: async text => events.push(text) },
    sql: {
      migrate: steps => rpc({steps}),
      query: (sql, args) => rpc({sql, args}),
      execute: (sql, args) => rpc({sql, args, write: true}),
    },
  };
}
const host = "(" + fixture.toString() + ")()";
const browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL || "chrome"});
try {
  const page = await browser.newPage({ viewport: { width: 1240, height: 890 }, deviceScaleFactor: 1.5 });
  page.setDefaultTimeout(3500);
  page.on("pageerror", error => errors.push(error.message));
  await page.exposeFunction("rpc", ({ steps, sql, args = [], write }) => {
    if (steps) {
      if (db.prepare("SELECT name FROM sqlite_master WHERE name = 'entries'").get()) return 1;
      for (const step of steps.flat()) db.exec(step.sql);
      // Existing body format has no quote ranges.
      db.prepare("INSERT INTO entries VALUES (?, ?, ?, ?, ?, ?)").run("old", demo.title, JSON.stringify(demo), "Review", "2026-03-18T14:00:00Z", 1);
      return 1;
    }
    const statement = db.prepare(sql);
    return write ? statement.run(...args) : statement.all(...args);
  });
  await page.route("**/*", async route => {
    const file = new URL(route.request().url()).pathname.slice(1);
    if (file === "favicon.ico") return route.abort();
    const contentType = file.endsWith(".js") ? "text/javascript" : file.endsWith(".css") ? "text/css" : "text/html";
    await route.fulfill({contentType, body: file === "cove-sdk.js" ? host : readFileSync(new URL(file, pkg))});
  });
  await page.goto("https://interview.test/index.html");
  const click = selector => page.locator(selector).click();
  const ready = () => page.waitForSelector("#save:enabled");
  const size = async (width, theme = "light") => {
    await page.setViewportSize({width, height: 890});
    await page.evaluate(({width,theme}) => {
      document.documentElement.dataset.coveTheme = theme;
      context({surface: width <= 480 ? "panel" : "page"});
    }, {width, theme});
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, width + "px");
  };
  await ready();
  await page.screenshot({path: out + "interview-empty.png"});
  await click("#example");
  await page.mouse.move(1, 1);
  await page.screenshot({path: out + "interview.png"});
  for (const width of [850, 700, 600, 480, 360, 320]) await size(width);
  await size(380, "dark");
  await page.screenshot({path: out + "interview-panel.png", fullPage: true});
  assert.equal(await page.textContent("#state"), "Example interview");
  assert.equal(db.prepare("SELECT count(*) AS n FROM entries").get().n, 1);
  await click("#library");
  await click(".entry");
  await ready();
  assert.equal(await page.textContent("#reader"), demo.transcript);
  const excerpt = "I arrive at 9.";
  await page.evaluate(excerpt => {
    const reader = document.querySelector("#reader");
    const text = [...reader.childNodes].find(item => item.textContent.includes(excerpt));
    const start = text.textContent.indexOf(excerpt);
    getSelection().setBaseAndExtent(text, start, text, start + excerpt.length);
  }, excerpt);
  await click("#pick-quote");
  assert.equal(await page.textContent("blockquote"), excerpt);
  await click("#save");
  await ready();
  const saved = db.prepare("SELECT * FROM entries WHERE id = ?").get("old");
  assert.equal(saved.revision, 2);
  assert.equal(JSON.parse(saved.body).quotes[0].start, demo.transcript.indexOf(excerpt));
  assert.deepEqual(await page.evaluate(() => events), []);
  await click("#new");
  await click("#library");
  await page.fill("#filter", "No matching title");
  await page.locator("#filter").dispatchEvent("keydown", {key: "Enter", isComposing: true});
  assert.equal(await page.locator("#search-library").isDisabled(), false);
  assert.equal(await page.locator(".entry").count(), 1);
  await click("#search-library");
  await page.waitForSelector("#saved p");
  assert.equal(await page.locator(".entry").count(), 0);
  await page.fill("#filter", "NIGHT");
  await page.press("#filter", "Enter");
  await click(".entry");
  assert.equal(await page.textContent("blockquote"), excerpt);
  await page.fill("#query", "time");
  assert.equal(await page.textContent("#match"), "1/2");
  await click("#next");
  assert.equal(await page.textContent("#match"), "2/2");
  await click("#edit");
  assert.equal(await page.evaluate(() => {
    const field = document.querySelector("#transcript");
    return field.value.slice(field.selectionStart, field.selectionEnd);
  }), "time");
  await click("#quotes button:first-child");
  assert.equal(await page.textContent("#reader .hit"), excerpt);
  await click("#quotes button:nth-child(2)");
  assert.equal(await page.evaluate(() => events[0]), "# " + demo.title + "\n\nTranscript excerpt:\n" + excerpt);
  await click("#share");
  assert.equal(await page.isChecked("#include-notes"), true);
  assert.equal(await page.isChecked("#include-transcript"), false);
  assert.equal(await page.isChecked("#include-quotes"), false);
  assert.ok(!(await page.textContent("#preview")).includes(demo.transcript));
  await page.uncheck("#include-notes");
  assert.ok(await page.isHidden("#send"));
  await page.check("#include-quotes");
  assert.match(await page.innerText("#preview"), /> I arrive at 9[.]/);
  const reference = await page.textContent("#preview");
  await click("#send");
  assert.equal(await page.evaluate(() => events.at(-1)), reference);
  await click("#export");
  assert.ok((await page.evaluate(() => events.at(-1))).includes("> " + excerpt));
  await click("#summarize");
  assert.equal(await page.inputValue("#notes"), "Key points\n- Mira: I arrive at 9.");
  assert.equal(await page.evaluate(() => events.at(-1)), "local");
  await page.evaluate(() => window.allow = false);
  await click("#new");
  await click("#timed");
  await click("#transcribe");
  assert.equal(await page.inputValue("#notes"), "Key points\n- Mira: I arrive at 9.");
  assert.equal(await page.inputValue("#transcript"), demo.transcript);
  await click("#edit");
  await page.fill("#transcript", "Another transcript");
  await click("#save");
  await ready();
  assert.match(await page.textContent("#status"), /clipped quote changed/);
  await page.evaluate(() => window.allow = true);
  await click("#timed");
  assert.equal(await page.inputValue("#transcript"), "[01:15.500–01:20.000] New passage.");
  assert.equal(await page.inputValue("#notes"), "");
  assert.deepEqual(await page.evaluate(() => events.at(-1)), {transcribe:true});
  db.exec("UPDATE entries SET revision = revision + 1");
  await click("#save");
  await ready();
  assert.match(await page.textContent("#status"), /another window/);
  await page.evaluate(() => context({phone:true,connected:false}));
  assert.ok(await page.isDisabled("#save"));
  await page.goto("https://interview.test/index.html?panel");
  await ready();
  assert.ok(await page.isHidden("#timed"));
  assert.ok(await page.isHidden("#local"));
  assert.equal(await page.inputValue("#transcript"), "");
  assert.equal(await page.textContent("#origin"), "Answer from Chat");
  assert.equal(await page.textContent("#excerpt"), "<b>Interview from Chat</b>");
  assert.equal(await page.locator("#excerpt b").count(), 0);
  await click("#use");
  assert.equal(await page.textContent("#reader"), "<b>Interview from Chat</b>");
  await size(320);
  assert.ok(await page.isHidden("#incoming"));
  await click("#edit");
  await page.locator("#transcript").evaluate(field => field.setSelectionRange(3, 12));
  await click("#pick-quote");
  assert.equal(await page.textContent("blockquote"), "Interview");
  assert.ok(await page.isHidden("#quotes button:nth-child(2)"));
  assert.deepEqual(await page.evaluate(() => events), []);
  assert.equal(db.prepare("SELECT count(*) AS n FROM entries").get().n, 1);
  // A saved action remains separate from the model's tentative plan.
  await page.goto("https://interview.test/index.html");
  await ready();
  await size(1240);
  const source = "Sam: What happens next?\nPat: We work remotely. I will visit on Friday.";
  await page.fill("#title", "Field visit");
  await page.fill("#transcript", source);
  // The action section must be laid out before pointerdown on Draft notes.
  await click("#summarize");
  await ready();
  assert.equal(await page.locator("#actions .proposal").count(), 1);
  await click("#actions .task-source");
  assert.equal(await page.innerText("#reader .hit"), "I will visit on Friday.");
  await click("#actions .review-action");
  assert.equal(await page.innerText("#source-origin"), "Pat · Turn 2");
  assert.equal(await page.inputValue("#action-owner"), "");
  assert.equal(await page.inputValue("#action-due"), "");
  await page.fill("#action-title", "Visit the branch");
  await page.fill("#action-owner", "Pat");
  await page.fill("#action-due", "Friday");
  await click("#apply-action");
  assert.equal(await page.locator("#actions .proposal").count(), 0);
  await click("#save");
  await ready();
  const record = () => db.prepare("SELECT * FROM entries WHERE title = ?").get("Field visit");
  assert.equal(JSON.parse(record().body).actions[0].owner, "Pat");
  assert.ok(!record().excerpt.includes("Visit the branch"));
  await click("#new");
  await click("#recent button:first-child");
  await ready();
  assert.match(await page.innerText("#actions"), /Visit the branch/);
  await click("#actions .toggle-action");
  await ready();
  assert.equal(await page.getAttribute("#actions .toggle-action", "aria-pressed"), "true");
  await click("#share");
  assert.doesNotMatch(await page.innerText("#preview"), /Visit the branch/);
  await page.check("#include-actions");
  assert.match(await page.innerText("#preview"), /\[x\] Visit the branch · Owner: Pat · Due: Friday/);
  await click("#share-dialog [data-close]");
  await click("#export");
  assert.match(await page.evaluate(() => events.at(-1)), /\[x\] Visit the branch/);
  await click("#turn-track button:nth-child(2)");
  assert.equal(await page.innerText("#reader .hit"), "Pat:");
  await click("#focus-reader");
  assert.ok(await page.isHidden(".sidebar"));
  assert.ok(await page.isHidden(".rail"));
  assert.equal(await page.textContent("#reader"), source);
  await page.keyboard.press("Escape");
  assert.ok(await page.isVisible(".sidebar"));
  await click("#turn-key button:first-child");
  await page.fill("#speaker-name", "Samuel");
  await click("#rename-speaker");
  assert.equal(await page.textContent("#reader"), source.replace("Sam:", "Samuel:"));
  await click("#actions .task-source");
  assert.equal(await page.innerText("#reader .hit"), "I will visit on Friday.");
  await click("#edit");
  await page.fill("#transcript", "Pat: I have cancelled the visit.");
  await click("#save");
  await ready();
  assert.match(await page.innerText("#status"), /action source changed/);
  await click(".change-action");
  await click("#unlink");
  await click("#apply-action");
  await click("#save");
  await ready();
  assert.equal(JSON.parse(record().body).actions[0].source, undefined);
  assert.equal(JSON.parse(record().body).actions[0].done, true);
  await size(320, "dark");
  await click(".change-action");
  await click("#delete-action");
  assert.equal(await page.locator("#actions > div").count(), 0);
  await click("#edit");
  await page.locator("#transcript").evaluate(field => field.setSelectionRange(5, 32));
  await click("#pick-action");
  assert.equal(await page.innerText("#source-words"), "I have cancelled the visit.");
  await click("#apply-action");
  await size(320, "light");
  await click("#focus-reader");
  await size(320);
  await click("#focus-reader");
  await page.evaluate(() => {
    cove.local.segments = async () => null;
    cove.ai.generateLocal = () => new Promise(resolve => window.finishDraft = resolve);
    cove.ai.cancel = async () => finishDraft('{"ids":[1]}');
  });
  await click("#timed");
  await ready();
  assert.match(await page.innerText("#status"), /No timecodes shared/);
  const previous = await page.inputValue("#notes");
  await click("#summarize");
  await click("#cancel-ai");
  await ready();
  assert.match(await page.innerText("#status"), /Draft cancelled/);
  assert.equal(await page.inputValue("#notes"), previous);
  await page.evaluate(() => {
    cove.local.segments = async () => ({segments: [{start:1.298333, end:4.453721, text:"The visit is off."}]});
  });
  await click("#timed");
  await click("#save");
  await ready();
  const timed = JSON.parse(record().body);
  assert.deepEqual(timed.intervals, [{start:1.298333, end:4.453721}]);
  assert.deepEqual(timed.actions, []);
  await click("#edit");
  await page.fill("#transcript", "Revised.");
  await click("#save");
  await ready();
  assert.equal(JSON.parse(record().body).intervals, undefined);
  await page.goto("https://interview.test/inline.html");
  await page.waitForSelector("#find-excerpt:enabled");
  assert.equal(await page.innerText("#content"), "Look at the pickup queue.");
  await click("#forward");
  assert.equal(await page.innerText("#label"), "Evening");
  assert.equal(await page.locator("#content script").count(), 0);
  await page.fill("#find-excerpt", "tuesday");
  assert.equal(await page.innerText("#position"), "1 / 1");
  assert.equal(await page.innerText("#content mark"), "Tuesday");
  assert.ok(await page.isDisabled("#forward"));
  await page.fill("#find-excerpt", "No match");
  assert.equal(await page.innerText("#label"), "No matches");
  await page.fill("#find-excerpt", "");
  await page.waitForFunction(() => window.requested >= 120 && window.requested <= 600);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(errors, []);
  console.log("Interview Notes browser checks passed");
} finally {
  db.close();
  await browser.close();
}
