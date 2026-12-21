"use strict";

// Both views read the same diary. Never cache measurements or pictures in
// browser storage, and never retry a write after a missing acknowledgement.
const phone = () => cove.ui.getContext().phone === true;
const connected = () => cove.ui.getContext().connected !== false;
let lastDay = date(), refreshing = false, edits = 0;
const canRefresh = () =>
  !document.hidden && connected() && !busy && !$("sheet").open &&
  !document.activeElement?.matches("input,textarea,select,[contenteditable]") &&
  !$("query")?.value && !$("search")?.value;
async function refreshDiary() {
  if (refreshing || !canRefresh()) return;
  refreshing = true;
  const epoch = edits;
  const current = () => canRefresh() && epoch === edits;
  try {
    const version = await diaryVersion();
    if (!current()) return;
    const changed = version !== loadedVersion;
    const now = date();
    if (!changed && now === lastDay) return;
    if (changed) await load(current, version);
    if (!current()) return;
    if (day === lastDay) day = now;
    lastDay = now;
    render();
  } catch {
    if (phone() && current()) note("Cannot refresh. Check Wi-Fi and your Mac.");
  } finally {
    refreshing = false;
  }
}
function watchDiary() {
  setInterval(refreshDiary, 5000);
  document.addEventListener("visibilitychange", refreshDiary);
  window.addEventListener("focus", refreshDiary);
  $("sheet").addEventListener("close", refreshDiary);
  let online = connected(), noticeTimer, announced = !online;
  function announceLoss() {
    if (online) return;
    announced=true;
    if ($("linkState")) $("linkState").textContent="Reconnecting";
    if ($("connectionNotice") && $("sheet").open) $("connectionNotice").hidden=false;
    else note("Wi-Fi interrupted. Keep this draft open.");
  }
  cove.ui.onContextChange((ctx) => {
    if (!ctx.phone || online === connected()) return;
    online = connected();
    clearTimeout(noticeTimer);
    // A foreground probe can finish in milliseconds. Freeze writes immediately
    // without shifting the focused field or replacing an earlier save receipt.
    if (!online) noticeTimer=setTimeout(announceLoss,900);
    updateSavePreview();
    if ($("quickSlot")) {
      for (const b of $("sheet").querySelectorAll('[data-a="saveFood"],[data-a="keepMeal"]'))
        b.disabled = !online || !$("n0").value || !$("n0").validity.valid;
    }
    for (const b of $("sheet").querySelectorAll('[data-a="saveMeal"],[data-a="saveTransfer"]')) {
      if (!online && !b.disabled) {
        b.dataset.offline="true";
        b.disabled=true;
      } else if (online && b.dataset.offline) {
        b.disabled=false;
        delete b.dataset.offline;
      }
    }
    if (online) {
      if ($("linkState")) $("linkState").textContent="Mac connected";
      if ($("connectionNotice")) $("connectionNotice").hidden=true;
      if ($("issue")?.textContent.startsWith(translate("Wi-Fi interrupted.")))
        $("issue").textContent = "Reconnected. Review this draft and save when ready.";
      if (announced) note("Reconnected. Check saved entries before retrying.");
      announced=false;
      watchThumbnails();
      refreshDiary();
    }
  });
}
function phoneCard() {
  const inbox = types("inbox");
  if (!inbox.length) return "";
  return '<section class="card phoneCard"><b>Photos to review</b>' +
    inbox.map((r) => '<div class="row"><span>' + esc(pretty(r.day)) +
      " · " + esc(r.time) + "</span>" + btn("reviewPhoto", "Review photo", "soft", r.id) + "</div>").join("") +
    (inbox.length ? reminder("Photos do not count toward totals until you save a meal.") : "") +
    "</section>";
}
act.otherLog = () => modal("More ways to log",
  '<div class="menuList">' +
  btn("log","Enter food manually") +
  btn("scanLabel","Nutrition label") + btn("quickBarcode","Barcode") +
  (supports("speech.transcribe") ? btn("voiceMeal","Voice note") : "") +
  btn("laterPhoto","Save photo for later") +
  "</div>" +
  reminder("Enable additional tools under Choose permissions on your Mac when pairing."));
function openPhoto(automatic) {
  resetPhoto();
  modal(automatic ? "Photo AI" : "Meal photo",
    '<div class="photoCapture" id="photoCapture">' +
    reminder(automatic ? "Choose a photo to analyze on your Mac. Review it before saving." :
      "Send a picture to your Mac to review later.") +
    photoPicker() + '<div id="photoState" role="status"></div></div>',
    (automatic ? btn("scanMeal", "Retry analysis", "primary") : "") +
    btn("sendPhoto", automatic ? "Save for later" : "Send to Mac", automatic ? "" : "primary"));
  if (automatic) {
    $("photoCapture").dataset.analyze = "true";
    $("sheet").querySelector('[data-a="scanMeal"]').hidden = true;
  }
  // Keep the tap's user activation for Safari. The sheet also handles cancellation.
  $("picture").click();
}
act.snap = () => openPhoto(supports("images.recognize"));
act.laterPhoto = () => openPhoto(false);
act.scanLabel = () => { editMeal(); act.label(); };
act.typeMeal = () => {
  resetPhoto();
  draft = newMealDraft();
  draft.quick = true;
  act.describe();
  $("words").value = $("quickName")?.value || "";
  $("words").focus();
};
act.voiceMeal = async () => {
  act.typeMeal();
  const target = $("words");
  const old = target.value;
  $("suggest").textContent = "Listening on your Mac…";
  try {
    const text = await reviewed("speech.transcribe", () => cove.speech.transcribe());
    if ($("words")!==target || !$("sheet").open) return;
    $("suggest").textContent = "";
    if (text && target.value===old) {
      target.value = text;
      act.parse();
    }
  } catch(e) {
    if ($("words")===target) $("suggest").textContent = "";
    throw e;
  }
};
act.scanMeal = async () => {
  checkPhoto();
  if (!savedPhoto) throw Error("Take or choose a photo first.");
  const capture = $("photoCapture");
  const retry = $("sheet").querySelector('[data-a="scanMeal"]');
  $("issue").textContent = "";
  $("photoState").textContent = "Analyzing on your Mac…";
  capture.setAttribute("aria-busy", "true");
  try {
    if (!connected()) throw Error("Wait for your Mac to reconnect, then retry.");
    const answer = await recognizePhoto(savedPhoto);
    if (!capture.isConnected || !$("sheet").open) return;
    if (!answer) throw Error("No description returned. Try again or choose another photo.");
    draft = newMealDraft();
    draft.quick = true;
    reviewRecognition(answer);
  } catch (error) {
    if (capture.isConnected && $("sheet").open) {
      capture.removeAttribute("aria-busy");
      $("photoState").textContent = "";
      retry.hidden = false;
      fail(error);
    }
  }
};
act.sendPhoto = async () => {
  checkPhoto();
  if (!savedPhoto) throw Error("Choose a picture first.");
  const record = {
    id: id(), kind: "inbox", photo: true, day,
    time: new Date().toTimeString().slice(0, 5),
  };
  await commit([record], [pictureSQL(record.id, savedPhoto)]);
  savedPhoto = null;
  close();
  note("Photo saved on Mac. Review it on either device.");
};
act.reviewPhoto = async (key) => {
  const pending = get(key);
  if (pending?.kind !== "inbox") throw Error("Already reviewed. Refresh the diary.");
  const photo = await pictureData(key);
  if (!photo) throw Error("Photo unavailable. Refresh the diary.");
  editMeal();
  // Reuse the inbox row and its revision. Two open views cannot both
  // convert the same picture into a meal.
  const hour = Number(pending.time.slice(0, 2));
  Object.assign(draft, pending, {
    kind: "meal", slot: hour < 11 ? "Breakfast" : hour < 16 ? "Lunch" : "Dinner",
  });
  savedPhoto = photo;
  showMeal();
};
function recognitionInput(url) {
  if (phone()) {
    if (!url) throw Error("Take or choose a photo first.");
    return {image: url === savedPhoto && analysisPhoto ? analysisPhoto : url};
  }
  if (!url || !cove.ui.getContext().imageInput) return {};
  const image = $("photoPreview").querySelector("img");
  if (!image?.complete || !image.naturalWidth || image.src !== url)
    throw Error("Wait for the picture preview and try again.");
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 768 / Math.max(image.naturalWidth, image.naturalHeight));
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  return { image: canvas.toDataURL("image/png") };
}
