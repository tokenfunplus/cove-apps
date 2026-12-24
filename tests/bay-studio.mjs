import assert from "node:assert/strict";

// Run with bay-installed in a separate profile. Drive only visible controls,
// then reopen the same copy and check the draft through its controls again.
export default async function studio(w, options) {
  if (options.denied) return;
  const { click, fill, resize, shot } = w;
  const loc = (s) => w.f.locator(s);
  const shown = (s) => loc(s).first().waitFor({ state: "visible" });
  const gone = (s) => loc(s).first().waitFor({ state: "hidden" });
  const pressed = (s) => shown(s + '[aria-pressed="true"]');
  const chooseSofa = async () => {
    await click("#list");
    await click('#sheet [data-select="3"]');
    await gone("#sheet");
  };
  const walk = async () => {
    await click("#walk");
    await shown("#tour[open]");
    await gone("#tourLoad");
    await shown("#pov[transform]");
  };
  const position = () => loc("#pov").getAttribute("transform");
  const fixture = '[data-fixture]:has([data-bulb="2"])';
  const city = '[data-exterior="city"]';

  w.page.setDefaultTimeout(20000);
  await resize(1280);
  await click("#samples");
  await click('[data-home="0"]');
  await click("#sampleApply");
  await gone("#samplesPanel");

  // The bookcase screens the bed, leaving 46 cm. Changing the minimum
  // should update both the numbered list and its matching plan annotation.
  await click("#showGaps");
  const narrow = '[data-gap]:has-text("46 cm")';
  await click(narrow);
  await shown('#gapMarks text:has-text("46 cm")');
  await shot("studio-clearance");
  await loc("#gapWidth").selectOption("45");
  await gone(narrow);
  await loc("#gapWidth").selectOption("60");
  await shown(narrow);
  await click("#showGaps");
  await gone("#gapMarks");

  await chooseSofa();
  await click("#bayMaterials");
  await click('[data-material="leather"]');
  await loc("#bayGloss").press("ArrowRight");
  const gloss = await loc("#bayGloss").inputValue();
  await click('[data-surface="1"]');
  await click('[data-material="marble"]');
  await loc("#bayScale").press("ArrowRight");
  const size = await loc("#bayScale").inputValue();
  await shot("studio-materials");
  await click("#sheet [data-save]");
  await gone("#sheet");
  await click("#pinItem");
  await pressed("#pinItem");
  assert.ok(await loc("#rotate").isDisabled());

  await walk();
  const initial = await position();
  await click("#studioButton");
  assert.ok((await loc("[data-jump]").count()) >= 3);
  await click('[data-jump="0"]');
  await gone("#lightPanel");
  await w.f.waitForFunction(
    (before) =>
      document.querySelector("#pov").getAttribute("transform") !== before,
    initial,
  );
  await click("#byWindow");
  await click("#lightButton");
  await click(city);
  await pressed(city);
  await click('[data-sky="Sunset"]');
  await loc("#light-fov").press("ArrowRight");
  const lens = await loc("#light-fov").inputValue();
  const savedPosition = await position();

  await click('[data-studio="objects"]');
  const curtain = '[data-prop-action="0"]';
  await click(curtain);
  await pressed(curtain);
  await click(fixture);
  await pressed(fixture);
  await click("#power");
  await shown('#power[aria-pressed="false"]');
  await click("#power");
  await pressed("#power");
  await loc('[data-adjust="level"]').press("ArrowRight");
  await loc('[data-adjust="kelvin"]').press("ArrowRight");
  const level = await loc('[data-adjust="level"]').inputValue();
  const kelvin = await loc('[data-adjust="kelvin"]').inputValue();
  await click(curtain);
  await shown(curtain + '[aria-pressed="false"]');
  await click("#keepLight");
  await gone("#lightPanel");
  await click("#studioButton");
  await fill("#shotName", "Reading corner");
  await click("#saveShot");
  await shown('[data-visit="0"]:has-text("Reading corner")');
  await shot("studio-views");
  await click("#closeLight");
  await click("#exitTour");
  await gone("#tour");
  await shown('#savedState:has-text("Draft saved")');

  await w.rerun();
  w.page.setDefaultTimeout(20000);
  await chooseSofa();
  await pressed("#pinItem");
  assert.ok(await loc("#remove").isDisabled());
  await click("#bayMaterials");
  await pressed('[data-material="leather"]');
  assert.equal(await loc("#bayGloss").inputValue(), gloss);
  await click('[data-surface="1"]');
  await pressed('[data-material="marble"]');
  assert.equal(await loc("#bayScale").inputValue(), size);
  await click("#dismiss");

  await walk();
  await click("#lightButton");
  await pressed(city);
  await pressed('[data-sky="Sunset"]');
  await click('[data-studio="objects"]');
  await click(fixture);
  assert.equal(await loc('[data-adjust="level"]').inputValue(), level);
  assert.equal(await loc('[data-adjust="kelvin"]').inputValue(), kelvin);

  // Disturb the pose and scene before recalling the local camera bookmark.
  await click('[data-studio="light"]');
  await click('[data-sky="Night"]');
  await click('[data-exterior="bay"]');
  await pressed('[data-exterior="bay"]');
  await click('[data-studio="views"]');
  await click('[data-visit="0"]');
  await gone("#lightPanel");
  await w.f.waitForFunction(
    (expected) =>
      document.querySelector("#pov").getAttribute("transform") === expected,
    savedPosition,
  );
  await click("#lightButton");
  await pressed(city);
  await pressed('[data-sky="Sunset"]');
  assert.equal(await loc("#light-fov").inputValue(), lens);
  await click("#closeLight");
  await shot("studio-recall");
  await click("#exitTour");
  await gone("#tour");
  console.log(
    "Clearance, finishes, locks, room jump, fixture controls, curtains and saved views passed.",
  );
}
