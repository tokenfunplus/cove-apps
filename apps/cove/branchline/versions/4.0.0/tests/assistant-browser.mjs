import assert from "node:assert/strict";

export async function exerciseCompanion({ page, open, inspect, resize, db }) {
  const $ = (s) => page.locator(s);
  const click = (s) => $(s).first().click();
  const esc = () => page.keyboard.press("Escape");
  async function preview(mode, question) {
    await click("#assistant");
    await click("[data-mode=" + mode + "]");
    if (question) await $("#assistantInput").fill(question);
    await click("#assistantLocal");
  }
  db.exec("DELETE FROM prefs");
  await resize(1280, 840);
  await open({ surface: "page" });
  await preview("expand");
  await $(".ai-ghost").first().waitFor();
  await inspect("ai-ghosts");
  const count = await $(".ai-ghost").count();
  assert.ok(count >= 2);
  await click(".ai-skip");
  assert.equal(await $(".ai-ghost").count(), count - 1);
  await $(".ai-ghost input").first().fill("Review the venue");
  await click(".ai-ghost .assistant-accept");
  await esc();
  await $("#aiSuggestions").waitFor({ state: "hidden" });
  assert.match(await $(".bl-world").innerText(), /Review the venue/);
  await click("#undo");
  assert.doesNotMatch(await $(".bl-world").innerText(), /Review the venue/);
  await page.evaluate(() => {
    cove.ai.generateLocal = async () => "IDEA | Test registration | Verify the site | S0";
  });
  await click("#assistant");
  await click("#assistantRun");
  await click(".ai-ghost .assistant-accept");
  assert.match(await $(".bl-world").innerText(), /Test registration/);
  await click("#citationLinks button");
  assert.doesNotMatch(await $("#quote").innerText(), /Test registration/);
  await click("#undo");
  await preview("audit");
  await inspect("ai-check");
  await click("[data-result=omission] .assistant-accept");
  assert.match(await $("#coverage").innerText(), /9 \/ 12/);
  await esc();
  await preview("ask", "west");
  await $(".ai-evidence").first().waitFor();
  await inspect("ai-ask");
  await click(".assistant-refs button");
  await $(".excerpt[aria-current]").waitFor();
  await preview("style");
  await inspect("ai-style");
  await click("#applyLook");
  await esc();
  await preview("learn");
  await click("[data-study=exercise]");
  await click(".ai-answers button");
  await inspect("ai-learn");
  await click("[data-study=plan]");
  await click("#scheduleReview");
  assert.ok(await $("#scheduleReview").isDisabled());
  await esc();
  await resize(300, 610);
  await open({ surface: "page", theme: "dark", unavailable: ["ai.generateLocal"] });
  await click("#assistant");
  assert.ok(await $("#assistantRun").isHidden());
  await inspect("ai-300");
  await click("#assistantLocal");
  await $(".ai-ghost").first().waitFor();
  await inspect("ai-ghost-300");
  if (await $(".ai-step").last().isVisible()) {
    const first = await $(".ai-ghost:visible input").first().inputValue();
    await $(".ai-step").last().click();
    assert.notEqual(await $(".ai-ghost:visible input").first().inputValue(), first);
  }
  await click(".ai-dismiss");
  await preview("learn");
  await click("[data-study=exercise]");
  await inspect("ai-exercise-300");
  await esc();
  await preview("style");
  await $("#applyLook").scrollIntoViewIfNeeded();
  await inspect("ai-design-300");
  await esc();
}
