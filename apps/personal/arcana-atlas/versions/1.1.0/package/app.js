(() => {
  "use strict";

  const deck = window.TAROT_DECK;
  const positions = ["现状", "启示", "行动"];
  const byId = (id) => document.getElementById(id);
  const pageSize = 18;
  let reading = null;
  let savedStamp = null;
  let busy = "";
  let ready = false;
  let historyOffset = 0;
  let historyEpoch = 0;

  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function randomBelow(limit) {
    const values = new Uint32Array(1);
    const bound = 4294967296 - 4294967296 % limit;
    do { crypto.getRandomValues(values); } while (values[0] >= bound);
    return values[0] % limit;
  }

  function chooseCards() {
    const pool = deck.slice();
    return positions.map(() => {
      const index = randomBelow(pool.length);
      const [card] = pool.splice(index, 1);
      return { ...card, revealed: false };
    });
  }

  function isRevealed() {
    return Boolean(reading && reading.cards.every((card) => card.revealed));
  }

  function notify(message) {
    byId("status").textContent = message;
  }

  function hostMessage(error) {
    return error instanceof Error && error.message ? error.message : "请重试。";
  }

  function aiFeedback(message = "", kind = "") {
    byId("ai-feedback").hidden = !message;
    byId("ai-feedback").classList.toggle("is-error", kind === "error");
    byId("ai-feedback-text").textContent = message;
    byId("view-ai").hidden = kind !== "result";
  }

  function aiErrorHint(error) {
    const message = hostMessage(error);
    const settings = "可先保存当前牌阵，再点牌桌上方的 App settings。";
    if (message.includes("Enable external AI")) {
      return "这份小应用尚未获准向所选服务发送问题。" + settings +
        "如同意逐次确认发送，勾选「Allow external/compatible AI after reviewing each prompt」，然后点 Save settings。";
    }
    if (message.includes("Allow ai.generate")) {
      return "这份小应用还没有 AI 解读权限。" + settings + "勾选 ai.generate，选择 Model provider 和 Model，然后点 Save settings。";
    }
    if (message.includes("Choose a model")) {
      return "还没有为这份小应用选模型。" + settings + "选择 Model provider 和 Model，然后点 Save settings。";
    }
    if (message === "Model request declined") return "你取消了发送，本次没有调用模型。想继续时可以再点「AI 解读」。";
    if (message === "The model task did not complete.") {
      return "Cove 已受理请求，但没有取得完整解读。这个版本未提供具体原因。可先保存牌阵，用普通 Cove Chat 的同一服务和模型测试一句简短的话，查看错误详情。";
    }
    if (/still pending|observation closed|request interrupted/i.test(message)) {
      return "Cove 暂时未返回结果。请先在 App settings → Recent AI results 查看这次任务，再决定是否重新生成。";
    }
    return "解读未完成。" + message;
  }

  function stamp() {
    return JSON.stringify([reading.interpretation, reading.reflection || "", reading.illustration || ""]);
  }

  function persist() {
    if (!ready) return;
    const draft = reading && { ...reading, cards: reading.cards.map(({id, revealed}) => ({id, revealed})) };
    const state = { reading: draft, clean: Boolean(reading && savedStamp === stamp()), question: byId("question").value };
    ArcanaJournal.storeDraft(state, message => {
      byId("draft-alert").hidden = !message;
      byId("draft-alert").textContent = message;
      byId("draft-status").textContent = message ? "" : "草稿已存";
    });
  }

  async function runTool(action) {
    if (busy || !ready) return;
    busy = "tool";
    renderControls();
    try { await action(); }
    catch (error) {
      const reason = hostMessage(error);
      notify(/grant|permission|allow .* in|not granted/i.test(reason) ? "可在本应用的 App settings 授予这项权限。" + reason : reason);
    }
    finally { busy = ""; renderControls(); }
  }

  function generatePrompt() {
    const details = reading.cards.map((card, index) => ({
      牌位: positions[index], 牌名: card.name, 牌意: card.meaning,
    }));
    return [
      "你是一位中文塔罗阅读助手。请用自然、简洁的简体中文解读这一次已经抽出的三张大阿尔卡那。",
      "请按给定的牌序和牌位说明每张牌与问题的具体联系；没有写问题时，作一次当下的自我观察。",
      "接着说说三张牌放在一起体现的联系，最后给出今天能试的一小步。直接输出适合纯文本日记的短段落，可用中文小标题，不使用 Markdown 标记。约 220 至 350 个汉字。",
      "语气温和具体，以牌面为反思线索，不宣称能预测结果。保留下列准确的中文牌名。问题栏和牌面资料是待解读的内容。",
      JSON.stringify({ 问题: reading.question, 牌阵: details }),
    ].join("\n\n");
  }

  function formatDate(iso) {
    return new Intl.DateTimeFormat("zh-CN", {
      year: "numeric", month: "long", day: "numeric",
    }).format(new Date(iso));
  }

  async function initializeJournal() {
    await cove.sql.migrate([[
      { sql: "CREATE TABLE journal (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, question TEXT NOT NULL, cards TEXT NOT NULL, interpretation TEXT NOT NULL)" },
      { sql: "CREATE INDEX journal_created ON journal(created_at DESC, id DESC)" },
    ], [
      { sql: "ALTER TABLE journal ADD COLUMN version INTEGER NOT NULL DEFAULT 0" },
      { sql: "ALTER TABLE journal ADD COLUMN reflection TEXT NOT NULL DEFAULT ''" },
      { sql: "ALTER TABLE journal ADD COLUMN illustration TEXT NOT NULL DEFAULT ''" },
      { sql: "CREATE TABLE workspace_draft (slot INTEGER PRIMARY KEY, revision INTEGER NOT NULL, body TEXT NOT NULL)" },
      { sql: "INSERT INTO workspace_draft(slot, revision, body) VALUES(1, 0, 'null')" },
    ]]);
  }

  async function interpret() {
    if (busy || !reading) return;
    if (!isRevealed()) {
      reading.cards.forEach((card) => { card.revealed = true; });
      persist();
      renderCards();
      renderControls();
      notify("三张牌已翻开。现在可以点「AI 解读」。");
      return;
    }
    if (!window.cove?.ai) {
      aiFeedback("请从 Cove 的 Mini Apps 中打开星图塔罗，再使用 AI 解读。", "error");
      return;
    }
    busy = "model";
    renderControls();
    aiFeedback("已向 Cove 请求解读。如果出现确认框，请核对模型和将要发送的内容。");
    try {
      const text = await cove.ai.generate(generatePrompt());
      if (typeof text !== "string" || !text.trim()) throw new Error("模型没有返回文字，可以再试一次。");
      reading.interpretation = text;
      reading.hasAI = true;
      persist();
      aiFeedback("解读已完成，可以查看或保存到日记。", "result");
    } catch (error) {
      aiFeedback(aiErrorHint(error), "error");
    } finally {
      busy = "";
      renderControls();
    }
  }

  async function cancelGeneration() {
    if (busy !== "model") return;
    byId("cancel").disabled = true;
    try {
      await cove.ai.cancel();
    } catch (error) {
      aiFeedback("取消未完成。" + hostMessage(error), "error");
      byId("cancel").disabled = false;
    }
  }

  async function saveReading() {
    if (busy || !ready || !isRevealed()) return;
    busy = "save";
    renderControls();
    try {
      const fields = [reading.interpretation, reading.reflection || "", reading.illustration || ""];
      const result = reading.version == null
        ? await cove.sql.execute("INSERT INTO journal(id,created_at,question,cards,interpretation,reflection,illustration,version) VALUES(?,?,?,?,?,?,?,1) ON CONFLICT(id) DO NOTHING",
          [reading.id, reading.createdAt, reading.question, JSON.stringify(reading.cards), ...fields])
        : await cove.sql.execute("UPDATE journal SET interpretation=?,reflection=?,illustration=?,version=version+1 WHERE id=? AND version=?",
          [...fields, reading.id, reading.version]);
      if (result.changes !== 1) throw new Error("这条记录已发生变化。请先导出当前版本，再从日记重新打开。");
      reading.version = (reading.version || 0) + 1;
      savedStamp = stamp();
      persist();
      await updateCount();
      if (cove.supports("ui.toast")) void cove.ui.toast("已保存到星图日记").catch(() => {});
      notify("这次的提问、三张牌和解读已保存到本机日记。");
    } catch (error) {
      notify("保存未获确认，请到日记查看后再试。" + hostMessage(error));
    } finally {
      busy = "";
      renderControls();
    }
  }

  function startReading(cards = chooseCards()) {
    if (busy || !ready) return;
    byId("photo-review").hidden = true;
    aiFeedback();
    reading = {
      id: crypto.randomUUID(), createdAt: new Date().toISOString(),
      question: byId("question").value.trim(), cards, interpretation: "", reflection: "", illustration: "", hasAI: false,
    };
    savedStamp = null;
    persist();
    renderCards();
    renderControls();
    notify(isRevealed() ? "已采用核对过的实体牌阵。" : "已抽出三张牌。点击一张牌，查看它的牌面和含义。");
    byId("cards").querySelector("button")?.focus({preventScroll: true});
  }

  function revealCard(index) {
    if (busy || !reading || reading.cards[index].revealed) return;
    reading.cards[index].revealed = true;
    persist();
    renderCards();
    renderControls();
    const card = reading.cards[index];
    notify(isRevealed() ? "牌阵已揭晓。可以请求 AI 解读，也可以直接保存。"
      : positions[index] + "：" + card.name + "。");
    const buttons = byId("cards").querySelectorAll("button");
    buttons[index].classList.add("just-revealed");
    const next = reading.cards.findIndex((item) => !item.revealed);
    (next >= 0 ? buttons[next] : byId("interpret")).focus({preventScroll: true});
  }

  async function openReading(id) {
    if (busy || !ready) return;
    busy = "load";
    renderControls();
    try {
      if (reading && savedStamp !== stamp()) {
        const {confirmed} = await cove.ui.confirm({title:"打开日记",message:"打开这条日记会替换未保存的牌桌。继续打开吗？"});
        if (!confirmed) return;
      }
      const [row] = await cove.sql.query(
        "SELECT id, created_at, question, cards, interpretation, reflection, illustration, version FROM journal WHERE id = ?", [id],
      );
      if (!row) throw new Error("这条记录已不存在。");
      const cards = ArcanaJournal.cardsFrom(row.cards);
      reading = { id: row.id, version: row.version, createdAt: row.created_at, question: row.question, cards, interpretation: row.interpretation, reflection: row.reflection, illustration: row.illustration, hasAI: Boolean(row.interpretation) };
      savedStamp = stamp();
      byId("question").value = reading.question;
      persist();
      aiFeedback();
      renderCards();
      showPage("reading");
      notify("已打开日记。");
    } catch (error) {
      notify("打开日记失败。" + hostMessage(error));
    } finally {
      busy = "";
      renderControls();
    }
  }

  async function loadHistory(reset = true) {
    if (!ready) return;
    const history = byId("history");
    const epoch = ++historyEpoch;
    if (reset) { historyOffset = 0; history.replaceChildren(); }
    try {
      const rows = await cove.sql.query(
        "SELECT id, created_at, question, substr(interpretation,1,90) AS summary FROM journal ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?",
        [pageSize + 1, historyOffset],
      );
      if (epoch !== historyEpoch) return;
      history.querySelector(".history-more")?.remove();
      if (historyOffset === 0 && rows.length === 0) {
        history.append(node("p", "history-empty", "日记还是空的。翻开三张牌后，点「保存到日记」就能在这里找到它们。"));
      }
      for (const row of rows.slice(0, pageSize)) {
        const button = node("button", "history-entry");
        button.type = "button";
        button.append(node("time", "history-date", formatDate(row.created_at)),
          node("strong", "history-title", row.question || "无题牌阵"));
        if (row.summary) button.append(node("span", "history-summary", row.summary));
        button.addEventListener("click", () => openReading(row.id));
        history.append(button);
      }
      historyOffset += Math.min(rows.length, pageSize);
      if (rows.length > pageSize) {
        const more = node("button", "history-more", "查看更早的记录");
        more.type = "button";
        more.addEventListener("click", () => { more.disabled = true; loadHistory(false); });
        history.append(more);
      }
    } catch (error) {
      if (epoch !== historyEpoch) return;
      history.querySelector(".history-more")?.remove();
      const retry = node("button", "history-more", "日记读取失败，重新加载");
      retry.type = "button";
      retry.addEventListener("click", () => loadHistory(true));
      history.append(retry);
      notify(hostMessage(error));
    }
  }

  function renderCards() {
    const cards = byId("cards");
    const meanings = byId("meaning-list");
    cards.replaceChildren();
    meanings.replaceChildren();
    for (const [index, position] of positions.entries()) {
      const card = reading?.cards[index];
      const revealed = Boolean(card?.revealed);
      const slot = node("div", "card-slot");
      const button = node("button", "tarot-card" + (revealed ? " is-revealed" : ""));
      button.dataset.index = String(index);
      button.type = "button";
      button.setAttribute("aria-pressed", String(revealed));
      button.setAttribute("aria-label", revealed ? position + "，" + card.name : "翻开第" + (index + 1) + "张牌，" + position);
      button.setAttribute("aria-disabled", String(revealed || Boolean(busy)));
      if (!card) button.setAttribute("aria-label", "抽取三张牌，查看" + position);
      const back = node("span", "card-back");
      back.setAttribute("aria-hidden", "true");
      back.append(node("span", "back-emblem"));
      back.hidden = revealed;
      const front = node("span", "card-front");
      front.hidden = !revealed;
      if (revealed) {
        const number = node("span", "card-number", ["0","I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV","XVI","XVII","XVIII","XIX","XX","XXI"][card.id]);
        const art = node("span", "tarot-art");
        art.setAttribute("aria-hidden", "true");
        art.style.setProperty("--art-x", (card.id % 4) * 100 / 3 + "%");
        art.style.setProperty("--art-y", Math.floor(card.id / 4) * 20 + "%");
        front.append(number, art, node("span", "card-title", card.name), node("span", "card-en", card.en));
        const item = node("div", "meaning-item");
        item.append(node("span", "meaning-position", position),
          node("h3", "meaning-title", card.name), node("p", "meaning-text", card.meaning),
          node("p", "meaning-prompt", card.prompt));
        meanings.append(item);
      }
      button.append(back, front);
      button.addEventListener("click", () => {
        if (!reading) { startReading(); return; }
        revealCard(index);
      });
      slot.append(button, node("span", "position-label", "0" + (index + 1) + " · " + position));
      cards.append(slot);
    }
  }

  function renderControls() {
    const count = reading ? reading.cards.filter((card) => card.revealed).length : 0;
    const complete = count === positions.length;
    const question = byId("question");
    question.readOnly = !ready || Boolean(reading) || Boolean(busy);
    const draw = byId("draw");
    draw.disabled = !ready || Boolean(busy);
    (draw.querySelector("[data-label]") || draw).textContent = reading ? "重新提问" : "抽三张牌";
    byId("reading-tools").hidden = !reading;
    byId("reading-detail").hidden = count === 0;
    byId("spread-state").textContent = reading ? "已翻 " + count + " / 3" : "待抽牌";
    byId("draw-hint").textContent = !reading ? "点击牌背或「抽三张牌」开始。"
      : complete ? "三张牌均已翻开。" : "轻点一张背面朝上的牌。";
    const interpretButton = byId("interpret");
    interpretButton.disabled = Boolean(busy);
    if (reading && !complete) interpretButton.textContent = "翻开剩余 " + (positions.length - count) + " 张";
    else interpretButton.textContent = busy === "model" ? "正在解读…" : reading?.hasAI ? "重新生成解读" : "AI 解读";
    const cancel = byId("cancel");
    cancel.hidden = busy !== "model";
    cancel.disabled = busy !== "model";
    const aiOutput = byId("ai-output");
    byId("ai-result").hidden = !reading?.hasAI;
    aiOutput.readOnly = !reading?.hasAI || Boolean(busy);
    if (aiOutput.value !== (reading?.interpretation || "")) aiOutput.value = reading?.interpretation || "";
    byId("notebook").hidden = !complete;
    byId("reflection").disabled = Boolean(busy);
    if (byId("reflection").value !== (reading?.reflection || "")) byId("reflection").value = reading?.reflection || "";
    const image = reading?.illustration;
    byId("illustration").hidden = !image;
    if (image && byId("artwork").getAttribute("src") !== image) byId("artwork").src = image;
    if (!image) byId("artwork").removeAttribute("src");
    ArcanaTools.update({ready, busy, reading, revealed: complete});
    const saved = reading && savedStamp === stamp();
    byId("save").disabled = !ready || !complete || Boolean(busy) || Boolean(saved);
    byId("save").textContent = busy === "save" ? "保存中…" : saved ? "已保存到日记" : "保存到日记";
    byId("nav-reading").disabled = Boolean(busy);
    byId("nav-journal").disabled = Boolean(busy) || !ready;
  }

  function showPage(destination) {
    const readingVisible = destination === "reading";
    byId("reading-view").hidden = !readingVisible;
    byId("journal-view").hidden = readingVisible;
    for (const name of ["reading", "journal"]) {
      const tab = byId("nav-" + name);
      const active = name === destination;
      tab.classList.toggle("active", active);
      tab.classList.toggle("is-active", active);
      if (active) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    }
    if (!readingVisible) {
      loadHistory();
    }
  }

  async function updateCount() {
    const count = byId("journal-count");
    if (!count || !ready) return;
    try {
      const [row] = await cove.sql.query("SELECT COUNT(*) AS total FROM journal");
      count.textContent = String(row.total);
      count.hidden = Number(row.total) === 0;
    } catch {
      count.hidden = true;
    }
  }

  byId("draw").addEventListener("click", async () => {
    if (!reading) { startReading(); return; }
    if (busy) return;
    if (savedStamp !== stamp()) {
      let confirmed = false;
      await runTool(async () => {
        const result = await cove.ui.confirm({title:"重新提问",message:"当前牌桌尚未保存到日记。要放下这次牌阵，重新提问吗？"});
        confirmed = result.confirmed;
      });
      if (!confirmed) return;
    }
    reading = null;
    savedStamp = null;
    persist();
    aiFeedback();
    renderCards();
    renderControls();
    notify("可以改写问题，也可以保留原来的问题再抽一次。");
    byId("question").focus();
    byId("question").select();
  });
  byId("ai-output").addEventListener("input", (event) => {
    if (!reading?.hasAI || busy) return;
    reading.interpretation = event.currentTarget.value;
    persist();
    renderControls();
  });
  byId("question").addEventListener("input", persist);
  byId("reflection").addEventListener("input", event => {
    if (!reading || busy) return;
    reading.reflection = event.currentTarget.value;
    persist();
    renderControls();
  });
  byId("interpret").addEventListener("click", interpret);
  byId("view-ai").addEventListener("click", () => {
    byId("ai-output").focus({preventScroll: true});
    byId("ai-result").scrollIntoView({block: "nearest"});
  });
  byId("cancel").addEventListener("click", cancelGeneration);
  byId("save").addEventListener("click", saveReading);
  byId("nav-reading").addEventListener("click", () => { if (!busy) showPage("reading"); });
  byId("nav-journal").addEventListener("click", () => { if (!busy && ready) showPage("journal"); });

  renderCards();
  renderControls();
  showPage("reading");
  (async () => {
    if (!window.cove) {
      notify("请在 Cove 中打开，以使用 AI 和本机日记。");
      return;
    }
    try {
      await cove.ready;
      await initializeJournal();
      const draft = await ArcanaJournal.restoreDraft();
      if (draft) {
        reading = draft.reading;
        if (reading) reading.cards = ArcanaJournal.cardsFrom(JSON.stringify(reading.cards));
        savedStamp = draft.clean && reading ? stamp() : null;
        byId("question").value = draft.question || "";
        renderCards();
        notify("已恢复上次的牌桌。");
      }
      ready = true;
      ArcanaTools.bind({ run:runTool, reading:() => reading, physical:startReading, persist, notify, render:renderControls });
      cove.actions.register("journal.recent", ArcanaJournal.recent);
      cove.actions.register("reading.current", ArcanaJournal.current);
      renderControls();
      await updateCount();
    } catch (error) {
      notify("日记暂时无法打开。" + hostMessage(error));
    }
  })();
})();
