import assert from "node:assert/strict";

async function split(w) {
  const { click, fill, shot, resize, theme, rerun } = w;
  const total = () => w.f.locator(".big").innerText();
  const shares = () =>
    w.f.locator(".ledger > :nth-child(3n+6)").allTextContents();
  const dismiss = () => click("#dismiss");
  await click("#create");
  await fill("[name=title]", "Dinner by the river");
  await fill("[name=people]", "Ada, Alex");
  await click("[data-save]");
  await click("#scan");
  const raw = "[name=raw]";
  const oneItem = "Pasta 10.00\nTotal: 10.00";
  await fill(raw, oneItem);
  await click("[data-save]");
  assert.equal(await total(), "$10.00");
  assert.deepEqual(await shares(), ["$5.00", "$5.00"]);
  await click("#scan");
  await fill(raw, "Coffee \u20ac12.50");
  await click("[data-save]");
  await w.f
    .locator("dialog [role=alert]")
    .filter({ hasText: /correct|currency/i })
    .waitFor();
  assert.equal(await total(), "$10.00");
  await fill(raw, "Pasta 100.00\nSubtotal: 110.00\nTotal: 100.00");
  await click("[data-save]");
  await w.f
    .locator("dialog [role=alert]")
    .filter({ hasText: /subtotal/i })
    .waitFor();
  await fill(raw, "Pasta 100.00\nSubtotal: 100.00\nTotal: 100.00");
  await click("[data-save]");
  await click("[data-item='0']");
  await fill("[name=w0]", "70");
  await fill("[name=w1]", "30");
  await click("[data-save]");
  const expected = ["$70.00", "$30.00"];
  assert.deepEqual(await shares(), expected);
  const toggle = "[data-i='0'][data-j='0']";
  await click(toggle);
  assert.deepEqual(await shares(), ["$0.00", "$100.00"]);
  await click(toggle);
  assert.deepEqual(await shares(), expected);
  await click(toggle);
  await click("#undo");
  assert.deepEqual(await shares(), expected);
  await click("[data-person='1']");
  const slip = await w.f.locator(".miniSlip").innerText();
  assert.match(slip, /Alex.*USD/);
  assert.match(slip, /Pasta.*30\/100.*\$30\.00/);
  assert.match(slip, /To Ada.*\$30\.00/);
  assert.doesNotMatch(slip, /\$70\.00/);
  await shot("personal");
  await dismiss();
  await rerun();
  assert.equal(await w.f.locator("h1").innerText(), "Dinner by the river");
  assert.deepEqual(await shares(), expected);
  // Leave one unsaved group, start another, then reopen the first group
  // without promoting either one to a saved Chat selection.
  await click("#create");
  await w.f
    .locator("[data-save]")
    .filter({ hasText: /Keep draft/i })
    .click();
  await fill("[name=title]", "Breakfast before the ferry");
  await fill("[name=people]", "Ada, Bea, Cora");
  await click("[data-save]");
  await w.f
    .locator("h1")
    .filter({ hasText: "Breakfast before the ferry" })
    .waitFor();
  await click("#library");
  await w.f
    .locator("[data-parked]")
    .filter({ hasText: "Dinner by the river" })
    .click();
  await click("[data-save]");
  await w.f.locator("dialog").waitFor({ state: "hidden" });
  assert.equal(await w.f.locator("h1").innerText(), "Dinner by the river");
  assert.equal(await total(), "$100.00");
  assert.deepEqual(await shares(), expected);
  const saved = await w.f.evaluate(() => recent(items));
  assert.ok(
    !saved.items?.some(
      (item) =>
        item.label === "Dinner by the river" ||
        item.label === "Breakfast before the ferry",
    ),
  );
  await click("#save");
  await w.f.locator("#save").filter({ hasText: /Saved/ }).waitFor();
  await rerun();
  assert.deepEqual(await shares(), expected);
  await theme("dark");
  await resize(320);
  await w.f.locator("#settle").press("Enter");
  await w.f
    .locator("dialog .moves")
    .filter({ hasText: /30\.00/ })
    .waitFor();
  await shot("settlement");
  await dismiss();
  await resize(480);
  await theme("light");
  await shot("tablet");
  console.log(
    "Split colon total, currency, subtotal, 70/30 toggle, undo, personal slip, switching drafts and saved recovery passed",
  );
}
async function secondTake(w) {
  const { click, fill, rerun, shot, theme } = w;
  const cue = "Start from the last slide. Keep this cue private.";
  const first = "What is the biggest change? People need less setup.";
  const revised = "Customers save five minutes.";
  const save = async () => {
    await click("[data-save]");
    await w.f.locator("dialog").waitFor({ state: "hidden" });
  };
  await click("#script");
  await fill("[name=script]", cue);
  await save();
  for (const i of [0, 1, 0]) await click("[data-day='" + i + "']");
  await click("#script");
  assert.equal(await w.f.locator("[name=script]").inputValue(), cue);
  await click("#dismiss");
  await click("#newProject");
  await fill("[name=project]", "Product launch");
  await fill("[name=target]", "78");
  await fill("[name=script]", "A private opening line.");
  await save();
  assert.equal(await w.f.locator("#analysis").count(), 0);
  await click("#manual");
  await fill("[name=duration]", "88");
  await fill("[name=words]", first);
  await w.f.locator("[name=words]").press("Escape");
  await w.f.locator("#resumeTake").waitFor();
  await rerun();
  await click("#resumeTake");
  assert.equal(await w.f.locator("[name=words]").inputValue(), first);
  assert.equal(await w.f.locator("[name=duration]").inputValue(), "88");
  await save();
  assert.equal(await w.f.locator("#resumeTake").count(), 0);
  await rerun();
  assert.match(await w.f.innerText("h1"), /Product launch/);
  assert.match(await w.f.innerText("#analysis"), /People need less setup/);
  assert.equal(await w.f.locator("#compare").count(), 0);
  await click("#script");
  assert.equal(await w.f.locator("[name=target]").inputValue(), "78");
  assert.equal(
    await w.f.locator("[name=script]").inputValue(),
    "A private opening line.",
  );
  await click("#dismiss");
  await click("#oneLine summary");
  await click("[data-phrase='1']");
  await fill("[name=line]", revised);
  await click("[data-save]");
  assert.equal(
    await w.f.locator("[name=script]").inputValue(),
    "What is the biggest change? " + revised,
  );
  await save();
  await click("#manual");
  await fill("[name=duration]", "79");
  await fill("[name=words]", revised);
  await save();
  assert.equal(await w.f.locator(".pair > div").count(), 2);
  assert.equal(await w.f.locator("#includeOther").isChecked(), false);
  await theme("dark");
  await shot("second-attempt");
  await click("#download");
  const preview = await w.page
    .locator("pre")
    .filter({ hasText: revised })
    .innerText();
  assert.doesNotMatch(preview, /private|less setup|Comparison take/);
  await w.page
    .getByRole("button", { name: "Cancel", exact: true })
    .last()
    .click();
  await w.f.locator("#includeOther").check();
  await click("#download");
  await w.page.locator("pre").filter({ hasText: "Comparison take" }).waitFor();
  await w.page
    .getByRole("button", { name: "Cancel", exact: true })
    .last()
    .click();
  console.log(
    "Second Take cue switch, project isolation, Escape recovery, duration and target persistence, revised line and explicit comparison passed",
  );
}
async function lumi(w) {
  const { click, fill, rerun, shot } = w;
  const title = () => w.f.locator("h1").innerText();
  const save = async () => {
    await click("[data-save]");
    await w.f.locator("dialog").waitFor({ state: "hidden" });
  };
  const remove = async () => {
    await click("#options");
    await click("#delete");
    await save();
  };
  if ((await title()) === "Testing a bookmark") await remove();
  assert.equal(await title(), "The language of light");
  const sampleNote = "Find the chart before returning.";
  await click("#note");
  await fill("[name=note]", sampleNote);
  await save();
  await click("#add");
  await fill("[name=title]", "Coastal field notes");
  const paragraphs = Array.from(
    { length: 40 },
    (_, i) =>
      "Stop " +
      (i + 1) +
      ". The lighthouse marked the way across the bay. We drew its outline while the boats were returning to harbor.",
  );
  await fill("[name=text]", paragraphs.join("\n"));
  await save();
  await w.f.waitForTimeout(950);
  await w.f
    .locator("[data-line='24']")
    .evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await w.f.locator("#count").filter({ hasText: "25 / 40" }).waitFor();
  assert.equal(await w.f.locator("article [tabindex='0']").count(), 1);
  await click("#clip");
  await w.f.locator("#clip").filter({ hasText: "Marked" }).waitFor();
  await click("#note");
  await fill("[name=note]", "Private reminder");
  await save();
  await click("#share");
  const preview = () => w.f.locator("#previewText").innerText();
  assert.match(await preview(), /Stop 25/);
  assert.doesNotMatch(await preview(), /Private reminder|Stop 24|Stop 26/);
  await w.f.locator("#withNote").check();
  await w.f.locator("#withContext").check();
  assert.match(
    await preview(),
    /Stop 24[\s\S]*Stop 25[\s\S]*Stop 26[\s\S]*Private reminder/,
  );
  await shot("passage");
  await click("#dismiss");
  await rerun();
  assert.equal(await w.f.locator("#count").innerText(), "25 / 40");
  await click("#contents");
  await fill("#find", "Stop 33.");
  assert.equal(await w.f.locator("[data-result]").count(), 1);
  await click("[data-result='32']");
  assert.equal(await w.f.locator("#count").innerText(), "33 / 40");
  await click("#notes");
  assert.equal(await w.f.locator("[data-go='24']").count(), 2);
  await click("[data-go='24']");
  assert.equal(await w.f.locator("#count").innerText(), "25 / 40");
  await remove();
  assert.equal(await title(), "The language of light");
  await click("#forward");
  await w.f.waitForTimeout(450);
  await rerun();
  await click("#notes");
  assert.ok((await w.f.innerText("#sheet")).includes(sampleNote));
  await click("#dismiss");
  console.log(
    "Lumi scroll and restore, opt-in note and context preview, search, bookmarks and sample annotation recovery passed",
  );
}
async function marquee(w) {
  const { click, fill, rerun, theme, shot } = w;
  const title = "A winter road";
  const latest = "The bend in the river";
  const first = "The very first scene";
  const changed = "The opening shot by the bridge";
  const film = () => w.f.locator(".film").filter({ hasText: title });
  const tickets = () =>
    w.f.locator(".tickets [data-ticket]").filter({ hasText: title });
  const march = async () => {
    if (await w.f.locator("#older").isEnabled()) await click("#older");
    assert.match(
      await w.f.locator("#edition h2").first().innerText(),
      /March 2025/,
    );
  };
  const saved = () =>
    w.f.evaluate(async (title) => {
      const result = await recent(items);
      return result.items.filter((x) => x.content.includes(title));
    }, title);
  const record = async (date, episode, note, finished) => {
    await click("#log");
    await fill("[name=date]", date);
    await fill("[name=episode]", episode);
    await fill("[name=note]", note);
    await w.f.locator("[name=finished]").setChecked(finished);
    await click("[data-save]");
    await w.f.locator("dialog .stub").filter({ hasText: note }).waitFor();
    await click("#dismiss");
  };
  await click("#add");
  await fill("[name=title]", title);
  await fill("[name=minutes]", "55");
  const kind = w.f.locator("[name=kind] + .choiceButton");
  await kind.press("ArrowDown");
  await kind.press("Enter");
  assert.equal(await w.f.inputValue("[name=kind]"), "Series");
  await click("[data-save]");
  await film().click();
  await record("2025-03-12", "E8", latest, true);
  await click("[data-tab=Watched]");
  await film().click();
  await record("2025-03-01", "E1", first, false);
  await march();
  assert.equal(await tickets().count(), 2);
  const review = await saved();
  assert.ok(
    review.some(
      (x) =>
        x.content.includes("E8") &&
        x.content.includes("Watched") &&
        x.content.includes("2025-03-12"),
    ),
  );
  assert.ok(review.some((x) => x.content.includes(first)));
  await rerun();
  await click("[data-tab=Watched]");
  await film().click();
  assert.match(await w.f.innerText(".detail"), /E8/);
  await click("#dismiss");
  await click("[data-tab=Tickets]");
  await march();
  await tickets().filter({ hasText: first }).click();
  await click("#fixTicket");
  await fill("[name=note]", changed);
  await click("[data-save]");
  await w.f.locator("dialog .stub").filter({ hasText: changed }).waitFor();
  await click("#dismiss");
  assert.equal(await tickets().count(), 2);
  assert.equal(await tickets().filter({ hasText: first }).count(), 0);
  await theme("dark");
  await shot("screenings");
  await tickets().filter({ hasText: changed }).click();
  await click("#dropTicket");
  await click("[data-save]");
  await w.f.locator("dialog").waitFor({ state: "hidden" });
  assert.equal(await tickets().count(), 1);
  assert.match(await tickets().innerText(), /E8/);
  await click("#monthly");
  await w.f.locator("#shareTicket").filter({ hasText: latest }).waitFor();
  await shot("journal");
  await click("#dismiss");
  const expected = await saved();
  await click("#export");
  await click("[data-backup]");
  const [download] = await Promise.all([
    w.page.waitForEvent("download"),
    w.page.getByRole("button", { name: "Download file", exact: true }).click(),
  ]);
  const parts = [];
  for await (const part of await download.createReadStream()) parts.push(part);
  const backup = Buffer.concat(parts);
  const data = JSON.parse(backup.toString());
  const episode = data.rows.find((row) => row.title === title);
  assert.equal(episode.episode, "E8");
  assert.equal(episode.visits.length, 1);
  assert.equal(episode.visits[0].note, latest);
  await click("#dismiss");
  await click("[data-tab=Watched]");
  await film().click();
  await click("#delete");
  await click("[data-save]");
  await w.f.locator("dialog").waitFor({ state: "hidden" });
  assert.equal((await saved()).length, 0);
  await click("#import");
  const [chooser] = await Promise.all([
    w.page.waitForEvent("filechooser"),
    w.page
      .getByRole("button", { name: "Choose text file", exact: true })
      .click(),
  ]);
  await chooser.setFiles({
    name: "Marquee-1.json",
    mimeType: "application/json",
    buffer: backup,
  });
  await w.f.locator("dialog").filter({ hasText: "1 new" }).waitFor();
  await click("[data-save]");
  await w.f.locator("dialog").waitFor({ state: "hidden" });
  await rerun();
  assert.equal(await film().count(), 1);
  assert.deepEqual(await saved(), expected);
  console.log(
    "Marquee exported and reimported the actual journal, restoring only the missing title and preserving the ticket",
  );
  console.log(
    "Marquee backdated tickets, latest screening, separate notes, title retention, edit, delete and month view passed",
  );
}

export default async function verify(w) {
  await { split, lumi, marquee, "second-take": secondTake }[w.app](w);
}
