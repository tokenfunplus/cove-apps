// Run with the isolated local Cove harness, Qwen2.5 1.5B and local device voices.
import assert from "node:assert/strict";
import {runLocal} from "./workflow-local.mjs";

const fixtures = [
  {
    label:"oats", servings:"2", voice:"en-US", expected:["100 g","400 ml","1 cup","as needed"],
    source:"Blueberry oats\nServes 2\nIngredients:\n1/2 cup rolled oats\n200 ml milk\n50 g blueberries\nSalt to taste\nSteps:\n1. Combine oats, milk and salt.\n2. Simmer for 5 minutes.\n3. Top with blueberries.",
  },
  {
    label:"tomatoes", servings:"3", voice:"zh-CN", expected:["600 \u514b","6 \u4e2a","30 \u6beb\u5347","as needed"],
    source:"\u756a\u8304\u7092\u86cb\n3\u4eba\u4efd\n\u98df\u6750\uff1a\n\u756a\u8304 300\u514b\n\u9e21\u86cb 3\u4e2a\n\u98df\u7528\u6cb9 15\u6beb\u5347\n\u76d0 \u9002\u91cf\n\u505a\u6cd5\uff1a\n1. \u756a\u8304\u5207\u5757\uff0c\u9e21\u86cb\u6253\u6563\u3002\n2. \u70ed\u6cb9\u7092\u719f\u9e21\u86cb\uff0c\u76db\u51fa\u3002\n3. \u7092\u8f6f\u756a\u8304\uff0c\u52a0\u5165\u9e21\u86cb\u548c\u76d0\uff0c\u7ffb\u7092\u5747\u5300\u3002",
  },
  {
    label:"toast", servings:"", expected:["4 slices","3 tsp"],
    source:"Honey toast\nIngredients:\n2 slices bread\n1 1/2 tsp honey\nMethod:\nToast the bread.\nDrizzle with honey.",
  },
  {
    label:"lime", servings:"4", expected:["800 ml","80 ml"],
    source:"Lime cooler\nServes 4. Mix 400 ml sparkling water with 40 ml lime juice. Stir gently and serve cold.",
  },
];

await runLocal("recipe-prep", async ({page, frame, shot, download}) => {
  // Keep native speech events and local voice selection. Mute only this page's test utterances.
  await page.evaluate(() => {
    const speak = speechSynthesis.speak.bind(speechSynthesis);
    window.speechEvents = [];
    speechSynthesis.speak = utterance => {
      utterance.volume = 0;
      if (!utterance.voice?.localService || utterance.volume !== 0) throw new Error("A muted local device voice is required.");
      for (const event of ["start","end","error"]) {
        utterance.addEventListener(event, () => window.speechEvents.push([utterance.lang,event]));
      }
      return speak(utterance);
    };
  });
  let last;
  page.on("response", async response => {
    if (!response.url().includes("/tasks/")) return;
    const task = await response.json().catch(()=>null);
    if (task?.result) last = task.result;
  });
  for (const {label, source, servings, voice, expected} of fixtures) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(label)) continue;
    await frame.click("#new");
    await frame.fill("#source",source);
    last = undefined;
    const started = Date.now();
    await frame.click("#extract");
    await frame.waitForSelector("#extract:enabled",{timeout:160000});
    const fields = await frame.evaluate(() => Object.fromEntries(["title","servings","ingredients","steps"].map(key=>[key,document.getElementById(key).value])));
    console.log(label, Date.now() - started, "ms", await frame.innerText("#status"));
    if (process.env.RECIPE_INSPECT) console.log("Editor",fields);
    assert.ok(last, "Expected a completed model result");
    assert.ok(fields.title && fields.ingredients && fields.steps, "Recipe editor was not populated");
    assert.equal(fields.servings,servings);
    assert.doesNotMatch(fields.steps, /^\d+\.\s+/m);
    if (voice) assert.equal(fields.steps.split("\n").length,3);
    if (!fields.servings) await frame.fill("#servings","2");
    await frame.click("#save");
    await frame.waitForSelector("#cook:enabled");
    await frame.fill("#target-servings",String(2 * (Number(servings)||2)));
    await frame.press("#target-servings","Tab");
    const scaled = await frame.innerText("#scaled");
    for (const amount of expected) assert.ok(scaled.includes(amount),label + " missing scaled " + amount);
    await shot("recipe-local-"+label);
    const exported = (await download(page,"#export")).toString();
    assert.ok(exported.includes(fields.title));
    assert.ok(expected.every(amount => exported.includes(amount)));
    await frame.click("#cook");
    if (voice) {
      assert.equal(await frame.locator('#voice [aria-pressed="true"]').getAttribute("data-voice"), voice);
      const previous = await page.evaluate(()=>window.speechEvents.length);
      await frame.click("#speak-step");
      await page.getByRole("button",{name:"Start reading"}).click();
      await page.waitForFunction(previous=>window.speechEvents.length>=previous+2,previous,{timeout:20000});
      const events = await page.evaluate(index=>window.speechEvents.slice(index),previous);
      assert.deepEqual(events, [[voice,"start"],[voice,"end"]]);
      console.log(label, voice, "started and completed with utterance volume set to zero");
    }
    if (fields.steps.includes("\n")) await frame.click("#next");
    await frame.click("#recipe-nav");
    await frame.click("#basket");
    await frame.locator("#shopping button").first().click();
    await frame.waitForSelector('#shopping button[aria-checked="true"]');
    const list = await download(page,"#export-shopping");
    assert.ok(list.includes("[x]"));
    assert.ok(expected.every(amount => list.includes(amount)));
    await frame.click("#reset");
  }
});
