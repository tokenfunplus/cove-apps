// macOS integration check with synthetic speech, real installed models and a disposable library.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { runLocal } from "./workflow-local.mjs";

const speech = "Our team opens the bakery at six every morning. Orders change twice a day. We still use paper tickets because the tablet is hard to read. Emma will test a larger screen on Friday. We have not decided how much to spend.";
const noPlans = "Interviewer: Which part of the visit was useful?\nGuest: I liked the quiet reading room. It had three desks and two chairs. I left at noon.";
const library = [
  "Sam: Good morning. Thank you for making the time today. How do you reserve a library book?",
  "Dana: I go to the desk because I cannot change my pickup location on my phone.",
  "Sam: When did this last happen?",
  "Dana: On Monday. I had to walk to another branch. My daughter could not collect it for me.",
  "Sam: Which part worked well?",
  "Dana: The text alert was helpful. It arrived fifteen minutes after I placed my hold.",
  "Dana: I received a second alert at noon. It had exactly the same text. I did not know which branch it meant.",
  "Sam: What else did you try?",
  "Dana: I rang the desk and reached a recorded message. The map on the website was useful. I kept the barcode on my phone.",
  "Sam: What are the next steps?",
  "Dana: I will bring a screenshot to the help desk on Tuesday. We have not confirmed the new pickup location.",
].join("\n");
const chinese = "\u8bbf\u8c08\u5458\uff1a\u4f60\u4eec\u5e73\u65f6\u600e\u4e48\u6838\u5bf9\u8ba2\u5355\uff1f\n\u5c0f\u6797\uff1a\u6211\u4eec\u6bcf\u5929\u65e9\u4e0a\u4e5d\u70b9\u624b\u52a8\u6838\u5bf9\u8ba2\u5355\uff0c\u4e00\u5171\u9700\u8981\u4e8c\u5341\u5206\u949f\u3002\u6211\u4f1a\u5728\u5468\u4e94\u6d4b\u8bd5\u65b0\u7684\u626b\u7801\u5668\u3002\u8fd8\u6ca1\u6709\u786e\u5b9a\u9884\u7b97\u3002";

await runLocal("interview-notes", async ({ page, frame, home, shot, download, ready: models }) => {
  const audio = join(home, "bakery.wav");
  execFileSync("/usr/bin/say", ["-v", "Samantha", "-r", "158", "-o", audio, "--file-format=WAVE", "--data-format=LEI16@16000", speech]);
  const button = name => page.getByRole("button", {name, exact:true});
  const ready = () => frame.locator("#save:enabled").waitFor({timeout:180_000});
  const confirm = () => button("Confirm").click();
  const waitResult = async locator => {
    await locator.or(page.getByRole("alert").first()).first().waitFor({timeout:120_000});
    if (!await locator.isVisible()) throw Error(await page.getByRole("alert").first().innerText());
  };
  const draft = async label => {
    assert.ok(await frame.isChecked("#local"));
    const start = performance.now();
    await frame.click("#summarize");
    await ready();
    const text = await frame.inputValue("#notes");
    assert.ok(text.trim(), await frame.innerText("#status"));
    console.log(label, Math.round(performance.now() - start) + "ms", text.split("\n").filter(line => line.startsWith("- ")).length + " passages");
    return text;
  };
  const newInterview = async (title, transcript) => {
    const dirty = await frame.innerText("#state") === "Unsaved changes";
    await frame.click("#new");
    if (dirty) await confirm();
    await ready();
    await frame.fill("#title", title);
    if (transcript) {
      await frame.fill("#transcript", transcript);
      assert.equal(await frame.inputValue("#transcript"), transcript);
    }
  };

  await ready();
  await frame.fill("#title", "Bakery shift");
  await frame.click("#transcribe");
  const audioFile = page.getByLabel("Choose an audio file");
  await audioFile.waitFor({state: "attached"});
  assert.equal(await page.getByLabel("Transcription model").getAttribute("data-value"), "whisper-tiny");
  await audioFile.setInputFiles(audio);
  const start = performance.now();
  await button("Transcribe audio").click();
  await waitResult(button("Share with Interview Notes"));
  const asr = await page.locator("textarea[placeholder='No text was recognized.']").inputValue();
  console.log("Whisper Tiny", Math.round(performance.now() - start) + "ms", asr.length + " characters");
  for (const word of ["bakery", "paper", "tablet", "Emma", "Friday"]) assert.ok(asr.includes(word));
  assert.equal(await frame.inputValue("#transcript"), "");
  await button("Share with Interview Notes").click();
  await ready();
  assert.equal(await frame.inputValue("#transcript"), asr);
  const notes = await draft("Qwen / spoken");
  assert.match(notes, /Plans\n- Emma will test a larger screen on Friday/);
  assert.match(notes, /Open issues\n- We have not decided/);
  assert.doesNotMatch(notes, /share the results|high-order volumes|unspecified/i);
  await frame.click("#actions .task-source");
  assert.match(await frame.innerText("#reader .hit"), /Emma will test a larger screen on Friday/);
  await frame.click("#actions .review-action");
  assert.equal(await frame.inputValue("#action-owner"), "");
  await frame.fill("#action-title", "Test a larger screen");
  await frame.fill("#action-owner", "Emma");
  await frame.fill("#action-due", "Friday");
  await frame.click("#apply-action");
  await frame.click("#edit");
  const quote = asr.split(/[.?!]/).find(sentence => sentence.includes("paper"))?.trim() || asr.slice(0, 25);
  await frame.locator("#transcript").evaluate((field, quote) => {
    const offset = field.value.indexOf(quote);
    field.setSelectionRange(offset, offset + quote.length);
  }, quote);
  await frame.click("#pick-quote");
  await frame.click("#read");
  await frame.click("#save");
  await ready();
  assert.equal(await frame.innerText("#state"), "Saved");
  assert.equal(await frame.textContent("blockquote"), quote);
  await shot("interview-real");
  const data = (await download(page, "#export")).toString();
  assert.ok(data.includes(quote) && data.includes(notes) && data.includes(asr));
  assert.match(data, /Test a larger screen · Owner: Emma · Due: Friday/);
  await frame.click("#focus-reader");
  assert.ok(await frame.isHidden(".rail"));
  await frame.click("#focus-reader");
  await frame.click("#share");
  assert.ok((await frame.textContent("#preview")).includes(notes));
  await frame.locator("#share-dialog [data-close]").click();
  await frame.click("#new");
  await ready();
  await frame.click("#library");
  await frame.locator("#saved button").filter({hasText: "Bakery shift"}).click();
  await ready();
  assert.match(await frame.innerText("#actions"), /Emma · Friday/);
  await newInterview("Reading room", noPlans);
  const visit = await draft("Qwen / no commitments");
  assert.doesNotMatch(visit, /Plans|Interviewer:|[{}]/);
  await newInterview("Orders", chinese);
  const translated = await draft("Qwen / Chinese");
  assert.match(translated, /Plans\n- .*\u5468\u4e94/);
  assert.match(translated, /Open issues\n(?:- .*\n)*- .*\u9884\u7b97/);
  await newInterview("Library pickup", library);
  const longer = await draft("Qwen / longer conversation");
  assert.match(longer, /Plans\n- Dana: .*Tuesday/);
  assert.doesNotMatch(longer, /Sam:|Good morning/);
  assert.ok(longer.split("\n").filter(row => row.startsWith("- ")).length <= 8);
  await newInterview("Bakery / timed");
  await frame.click("#timed");
  const picker = page.getByLabel("Local input");
  if (!models.includes("silero-vad")) {
    await page.getByRole("button", {name:/Download and install|Retry or resume/}).first().waitFor();
    console.log("Silero VAD unavailable. Host offered installation. No download started.");
    await page.getByRole("dialog").getByRole("button", {name:"Close", exact:true}).click();
    await ready();
    assert.equal(await frame.inputValue("#transcript"), "");
    assert.match(await frame.innerText("#status"), /Transcribe audio/);
    return;
  }
  await picker.setInputFiles(audio);
  await button("Run locally").click();
  await waitResult(button("Share result with Interview Notes"));
  await button("Share result with Interview Notes").click();
  await ready();
  const timed = await frame.inputValue("#transcript");
  assert.match(timed, /^\[\d+:\d+\.\d{3}–\d+:\d+\.\d{3}\]/);
  assert.match(timed, /bakery|paper tickets|tablet|Friday/i);
  await frame.click("#save");
  await ready();
  assert.equal(await frame.innerText("#state"), "Saved");
  assert.ok((await download(page, "#export")).toString().includes(timed));
  console.log("Silero VAD / Whisper Tiny", timed.split("\n\n").length, "intervals saved and exported.");
  await shot("interview-real-timed");
}, ["silero-vad"]);
