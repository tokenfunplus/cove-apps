"use strict";
const stats = (d) =>
  get("day-" + d) || { id: "day-" + d, kind: "daily", day: d };
const measurements = {
  steps: ["Steps", 0, 250000],
  kg: ["Weight (kg)", 0.1, 1000],
  active: ["Active energy (kcal)", 0, 30000],
  km: ["Distance (km)", 0, 500],
  minutes: ["Exercise (min)", 0, 1440],
  sleep: ["Sleep (h)", 0, 24],
};
function validatedValues(input) {
  const out = {};
  for (const [k, [label, min, max]] of Object.entries(measurements)) {
    if (input[k] == null || input[k] === "") continue;
    const v = num(input[k], min, max);
    if (k === "steps" && !Number.isInteger(v)) throw Error("Use whole steps.");
    out[k] = v;
  }
  return out;
}
let transfer;
function reviewTransfer(t) {
  const values = validatedValues(t.values || t);
  if (
    !validDay(t.day) ||
    t.day > date() ||
    (!Object.keys(values).length && !t.photo)
  )
    throw Error("Check the date and include a measurement or meal picture.");
  transfer = { day: t.day, values, photo: t.photo };
  const prior = stats(t.day);
  modal(
    "Review transfer",
    reminder(
      t.review
        ? "The phone date could not be read. Confirm the date before saving."
        : "Compare totals with Apple Health. Overlapping Watch and phone samples may inflate sums. Values replace the same day’s totals, never add to them.",
    ) +
      input("importDay", "Confirm day", t.day, "date", 'max="' + date() + '"') +
      Object.keys(values)
        .map((k) =>
          number(
            "sync" + k,
            measurements[k][0] +
              (prior[k] == null ? "" : " · previous " + fmt(prior[k])),
            values[k],
          ),
        )
        .join("") +
      (t.photo
        ? imageTag(t.photo) +
          reminder("The picture opens as an unsaved meal after confirmation.")
        : ""),
    btn("saveTransfer", "Confirm transfer", "primary"),
  );
}
act.saveTransfer = async () => {
  const d = asDay(val("importDay")),
    measure = validatedValues(
      Object.fromEntries(
        Object.keys(transfer.values).map((k) => [k, val("sync" + k)]),
      ),
    );
  if (!Object.keys(measure).length && !transfer.photo)
    throw Error("Include at least one value.");
  if (Object.keys(measure).length)
    await commit([
      { ...stats(d), ...measure, received: new Date().toISOString() },
    ]);
  day = d;
  tab = "Today";
  close();
  if (!transfer.photo) note((measure.steps == null ? "Saved measurements" :
    "Saved " + fmt(measure.steps) + " steps") + " · " + pretty(d));
  if (transfer.photo) {
    editMeal();
    savedPhoto = transfer.photo;
    showMeal();
  }
  transfer = null;
};
act.sync = () => {
  const received = stats(date()).received;
  const available = supports("health.receive");
  modal(
    "Apple Health",
    (received ? reminder("Last sync today · " + esc(new Date(received).toLocaleTimeString("en-US"))) : "") +
    (available
      ? reminder(phone()
        ? "Tap Sync from iPhone first. Follow the prompts to run Morsel Sync Steps, then return here to review."
        : "Use the same Wi-Fi. Run a Morsel shortcut on your iPhone and enter the code from this Mac.") +
        btn("receive", phone() ? "Sync from iPhone" : "Receive from iPhone", "primary syncReady")
      : reminder(phone()
        ? "Pair again in the latest Cove Morsel on your Mac. Allow Wi-Fi transfers from Shortcuts and keep external AI off."
        : "Open the included Cove build with external AI off to receive a transfer.")) +
    (phone() ? '<details><summary>Set up Shortcuts</summary>' +
      reminder("In the Mac pairing window, choose Show Shortcuts. AirDrop Morsel Sync Steps to your iPhone, add it and allow access to Steps when prompted. Other shortcuts work the same way.") + "</details>" : "") +
    btn("totals", "Enter totals manually") +
    (phone() ? '<details><summary>Import a daily summary</summary>' : heading("Daily summary")) +
    reminder("Paste JSON below. Omitted values stay unchanged.") +
    '<textarea id="healthJSON" aria-label="Daily summary" placeholder="Paste daily summary here"></textarea>' +
    btn("reviewJSON", "Review summary") +
    (phone() ? "</details>" : "") +
    reminder("Only the totals you confirm are saved. No background access."),
  );
};
act.reviewJSON = () => {
  let t;
  try { t = JSON.parse(val("healthJSON")); }
  catch { throw Error("Paste a valid daily summary."); }
  if (!t || typeof t !== "object") throw Error("Include a day and a measurement.");
  if (t.photo) throw Error("Attach photos from the meal editor.");
  reviewTransfer(t);
};
act.phoneHealth = () => supports("health.receive") ? act.receive(true) : act.sync();
act.receive = async (direct) => {
  if (phone() && !connected()) throw Error("Wait for your Mac to reconnect.");
  const target = direct === true ? $("bar").firstChild : $("healthJSON"),
    t = await cove.health.receive();
  const current = () => target && target === (direct === true ? $("bar").firstChild : $("healthJSON"));
  if (!t || !current()) return;
  if (t.photo) {
    const raw = Uint8Array.from(atob(t.photo), (c) => c.charCodeAt(0));
    t.photo = await compress(new Blob([raw], { type: "image/jpeg" }));
  }
  if (current()) reviewTransfer(t);
};
act.totals = () => {
  const r = stats(day);
  modal(
    "Daily measurements",
    reminder(pretty(day) + " · Leave values blank to clear them.") +
      '<div class="grid">' +
      Object.keys(measurements)
        .map((k) =>
          number(
            "daily" + k,
            k === "kg" ? "Weight (" + massUnit() + ")" : measurements[k][0],
            k === "kg" ? massOut(r.kg) : (r[k] ?? ""),
          ),
        )
        .join("") +
      "</div>" +
      photoPicker(),
    btn("saveDay", "Save measurements", "primary") +
      (r.rev ? btn("delete", "Delete day totals", "danger", r.id) : ""),
  );
  resetPhoto();
  loadPhoto(r).catch(fail);
};
act.saveDay = async () => {
  const r = { ...stats(day) };
  const entries = Object.fromEntries(
    Object.keys(measurements).map((k) => [k, val("daily" + k)]),
  );
  if (entries.kg && !metric()) entries.kg = +entries.kg / 2.20462262;
  for (const k in measurements) delete r[k];
  Object.assign(r, validatedValues(entries));
  await commit([r], await beforeSave(r));
  close();
};
const healthButtons = () =>
  '<div class="actions">' +
  (phone() ? "" : btn("sync", "Apple Health", "soft")) +
  btn("totals", "Measurements") +
  "</div>";
diaryTools = healthButtons;
