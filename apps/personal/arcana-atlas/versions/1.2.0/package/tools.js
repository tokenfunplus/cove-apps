(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const deck = window.TAROT_DECK;
  const { t, positions } = ArcanaText;
  const { inLanguage } = ArcanaCards;
  const toolMethods = {
    "import-question": "files.open", photo: "images.recognize", "to-chat": "chat.addToDraft",
    speak: "speech.speak", export: "files.save", illustrate: "images.generate"
  };
  let playing = false;
  function update({ready, busy, reading, revealed}) {
    for (const [id, method] of Object.entries(toolMethods)) {
      const button = byId(id), intake = id === "photo" || id === "import-question";
      button.hidden = !ready || !cove.supports(method) || (intake && Boolean(reading));
      button.disabled = Boolean(busy) || (!intake && !revealed);
    }
    byId("speak").textContent = t(playing ? "stopSpeech" : "speak");
    byId("expand").hidden = !ready || cove.ui.getContext().surface !== "panel" || !cove.supports("ui.requestExpand");
    byId("expand").disabled = Boolean(busy);
  }
  function selectedPhysical() {
    const ids = Array.from(byId("photo-picks").querySelectorAll("select"), select => select.value);
    if (ids.some(id => id === "") || new Set(ids).size !== 3) throw new Error(t("distinctCards"));
    return ids.map(id => ({ ...deck.find(card => String(card.id) === id), revealed: true }));
  }
  async function recognize() {
    const result = await cove.images.recognize({prompt:"Identify three Major Arcana cards in the photograph from left to right. Return only a JSON array of three items, each the standard card ID from 0 to 21 or null if unclear, missing, or Minor Arcana. Identify the cards without interpreting them."});
    if (!result) return;
    let ids = [];
    try {
      const parsed = JSON.parse(result.text.match(/\[[^\]]*\]/)?.[0] || "[]");
      if (Array.isArray(parsed) && parsed.length === 3) ids = parsed;
    } catch { /* Ambiguous answers leave the three choices open for review. */ }
    renderPhotoPicks(ids.map(id => Number.isInteger(id) ? String(id) : ""));
    byId("photo-review").hidden = false;
  }
  function renderPhotoPicks(ids) {
    byId("photo-picks").replaceChildren();
    positions().forEach((position, i) => {
      const label = document.createElement("label"), select = document.createElement("select");
      label.textContent = position;
      select.add(new Option(t("chooseCard"), ""));
      for (const card of deck) select.add(new Option(inLanguage(card).name, String(card.id)));
      if (deck.some(card => String(card.id) === ids[i])) select.value = ids[i];
      label.append(select); byId("photo-picks").append(label);
    });
  }
  function localizePhotoReview() {
    if (byId("photo-review").hidden) return;
    renderPhotoPicks(Array.from(byId("photo-picks").querySelectorAll("select"), select => select.value));
  }
  async function illustration(cards) {
    const subject = cards.map(card => card.en + " (" + inLanguage(card, "en").keyword + ")").join(", ");
    const result = await cove.images.generate({prompt:"A quiet hand-colored antique engraving for a personal tarot journal. One coherent landscape combining these three symbols: " + subject + ". Oxblood ink, warm ochre, paper grain. No lettering or border."});
    if (!result) return null;
    if (!result.dataUrl?.startsWith("data:image/png;base64,")) throw new Error(t("invalidImage"));
    const img = new Image(); img.src = result.dataUrl; await img.decode();
    const canvas = document.createElement("canvas");
    for (const size of [320, 240, 160]) {
      canvas.width = canvas.height = size;
      canvas.getContext("2d").drawImage(img, 0, 0, size, size);
      const thumb = canvas.toDataURL("image/jpeg", .68);
      if (thumb.startsWith("data:image/jpeg;base64,") && thumb.length < 28 * 1024) return thumb;
    }
    throw new Error(t("imageTooLarge"));
  }
  function bind(api) {
    const run = (id, action) => byId(id).addEventListener("click", () => api.run(action));
    run("import-question", async () => {
      const file = await cove.files.open(); if (!file) return;
      const text = file.text.replace(/^\uFEFF/, "").trim();
      if (!text || text.length > 500) throw new Error(t("invalidQuestionFile"));
      byId("question").value = text; api.persist(); api.notify(t("questionImported"));
    });
    run("photo", recognize);
    byId("close-photo").onclick = () => { byId("photo-review").hidden = true; };
    byId("use-photo").onclick = () => {
      try { api.physical(selectedPhysical()); }
      catch (error) { api.notify(error.message); }
    };
    run("expand", async () => { await cove.ui.requestExpand(); });
    run("to-chat", async () => {
      const text = ArcanaJournal.describe(api.reading());
      if (new TextEncoder().encode(text).length > 16 * 1024) throw new Error(t("entryTooLong"));
      await cove.chat.addToDraft(text);
      api.notify(t("addedToChat"));
    });
    run("speak", async () => {
      if (playing) { await cove.speech.stop(); return; }
      const text = ArcanaJournal.describe(api.reading());
      if (new TextEncoder().encode(text).length > 16 * 1024) throw new Error(t("readingTooLong"));
      const options = { text, language: ArcanaText.speechLanguage };
      if (cove.ui.getContext().speechPlayback) options.controls = "app";
      await cove.speech.speak(options);
    });
    run("export", async () => {
      const reading = api.reading();
      const result = await cove.files.save({name:"arcana-" + reading.createdAt.slice(0,10) + ".md", text:"# " + ArcanaJournal.describe(reading) + "\n"});
      if (result?.downloaded) api.notify(t("exported"));
    });
    run("illustrate", async () => {
      const image = await illustration(api.reading().cards);
      if (!image) return;
      api.reading().illustration = image; api.persist();
      api.notify(t("illustrationReady"));
    });
    cove.ui.onContextChange(context => {
      playing = context.speechPlayback === "playing";
      api.render();
    });
  }
  window.ArcanaTools = { update, bind, localizePhotoReview };
})();
