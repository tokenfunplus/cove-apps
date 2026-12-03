(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const deck = window.TAROT_DECK;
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
    byId("speak").textContent = playing ? "停止朗读" : "朗读牌阵";
    byId("expand").hidden = !ready || cove.ui.getContext().surface !== "panel" || !cove.supports("ui.requestExpand");
    byId("expand").disabled = Boolean(busy);
  }
  function selectedPhysical() {
    const ids = Array.from(byId("photo-picks").querySelectorAll("select"), select => select.value);
    if (ids.some(id => id === "") || new Set(ids).size !== 3) throw new Error("请选择三张不同的大阿卡纳。");
    return ids.map(id => ({ ...deck.find(card => String(card.id) === id), revealed: true }));
  }
  async function recognize() {
    const result = await cove.images.recognize({prompt:"按照片中从左至右的顺序辨认三张大阿卡纳。只返回包含三项的 JSON 数组，每项为其 0 到 21 的标准编号；不明确、小阿卡纳或缺失时用 null。只辨认牌名，不解读。"});
    if (!result) return;
    let ids = [];
    try {
      const parsed = JSON.parse(result.text.match(/\[[^\]]*\]/)?.[0] || "[]");
      if (Array.isArray(parsed) && parsed.length === 3) ids = parsed;
    } catch { /* Ambiguous answers leave the three choices open for review. */ }
    byId("photo-picks").replaceChildren();
    ["现状","启示","行动"].forEach((position, i) => {
      const label = document.createElement("label"), select = document.createElement("select");
      label.textContent = position;
      select.add(new Option("请选择", ""));
      for (const card of deck) select.add(new Option(card.name, String(card.id)));
      if (Number.isInteger(ids[i]) && deck.some(card => card.id === ids[i])) select.value = String(ids[i]);
      label.append(select); byId("photo-picks").append(label);
    });
    byId("photo-review").hidden = false;
  }
  async function illustration(cards) {
    const subject = cards.map(c => c.en + " (" + c.keyword + ")").join(", ");
    const result = await cove.images.generate({prompt:"A quiet hand-colored antique engraving for a personal tarot journal. One coherent landscape combining these three symbols: " + subject + ". Oxblood ink, warm ochre, paper grain. No lettering or border."});
    if (!result) return null;
    if (!result.dataUrl?.startsWith("data:image/png;base64,")) throw new Error("图像格式无法读取。");
    const img = new Image(); img.src = result.dataUrl; await img.decode();
    const canvas = document.createElement("canvas");
    for (const size of [320, 240, 160]) {
      canvas.width = canvas.height = size;
      canvas.getContext("2d").drawImage(img, 0, 0, size, size);
      const thumb = canvas.toDataURL("image/jpeg", .68);
      if (thumb.startsWith("data:image/jpeg;base64,") && thumb.length < 28 * 1024) return thumb;
    }
    throw new Error("插画超过日记缩略图限制，请换一张。");
  }
  function bind(api) {
    const run = (id, action) => byId(id).addEventListener("click", () => api.run(action));
    run("import-question", async () => {
      const file = await cove.files.open(); if (!file) return;
      const text = file.text.replace(/^\uFEFF/, "").trim();
      if (!text || text.length > 500) throw new Error("请选择包含 1 至 500 个字符的问题文本。");
      byId("question").value = text; api.persist(); api.notify("已填入问题，可先修改再抽牌。");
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
      if (new TextEncoder().encode(text).length > 16 * 1024) throw new Error("这条记录较长，请在 Chat 的应用上下文中选取节选。");
      await cove.chat.addToDraft(text);
      api.notify("牌阵已加入 Chat 草稿，可检查后发送。");
    });
    run("speak", async () => {
      if (playing) { await cove.speech.stop(); return; }
      const text = ArcanaJournal.describe(api.reading());
      if (new TextEncoder().encode(text).length > 16 * 1024) throw new Error("正文太长，请缩短解读后再朗读。");
      const options = {text, language:"zh-CN"};
      if (cove.ui.getContext().speechPlayback) options.controls = "app";
      await cove.speech.speak(options);
    });
    run("export", async () => {
      const reading = api.reading();
      const result = await cove.files.save({name:"arcana-" + reading.createdAt.slice(0,10) + ".md", text:"# " + ArcanaJournal.describe(reading) + "\n"});
      if (result?.downloaded) api.notify("已开始下载本次牌阵的 Markdown。");
    });
    run("illustrate", async () => {
      const image = await illustration(api.reading().cards);
      if (!image) return;
      api.reading().illustration = image; api.persist();
      api.notify("已采用插画。点击「保存到日记」可与本次牌阵一起收藏。");
    });
    cove.ui.onContextChange(context => {
      playing = context.speechPlayback === "playing";
      api.render();
    });
  }
  window.ArcanaTools = { update, bind };
})();
