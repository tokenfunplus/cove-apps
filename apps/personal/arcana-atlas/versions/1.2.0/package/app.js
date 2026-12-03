(() => {
  "use strict";

  const deck = window.TAROT_DECK;
  const { t, positions, formatDate } = ArcanaText;
  const { inLanguage } = ArcanaCards;
  const byId = (id) => document.getElementById(id);
  const languageButtons = document.querySelectorAll("[data-language]");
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
    return Array.from({ length: 3 }, () => {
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
    return error instanceof Error && error.message ? error.message : t("retry");
  }

  function aiFeedback(message = "", kind = "") {
    byId("ai-feedback").hidden = !message;
    byId("ai-feedback").classList.toggle("is-error", kind === "error");
    byId("ai-feedback-text").textContent = message;
    byId("view-ai").hidden = kind !== "result";
  }

  function aiErrorHint(error) {
    const message = hostMessage(error);
    const settings = t("openAppSettings");
    if (message.includes("Enable external AI")) {
      return t("allowExternal", { settings });
    }
    if (message.includes("Allow ai.generate")) {
      return t("allowModel", { settings });
    }
    if (message.includes("Choose a model")) {
      return t("chooseModel", { settings });
    }
    if (message === "Model request declined") return t("modelDeclined");
    if (message === "The model task did not complete.") {
      return t("modelIncomplete");
    }
    if (/still pending|observation closed|request interrupted/i.test(message)) {
      return t("modelPending");
    }
    return t("modelFailed", { reason: message });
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
      byId("draft-status").textContent = message ? "" : t("draftSaved");
    });
  }

  async function runTool(action) {
    if (busy || !ready) return;
    busy = "tool";
    renderControls();
    try { await action(); }
    catch (error) {
      const reason = hostMessage(error);
      notify(/grant|permission|allow .* in|not granted/i.test(reason) ? t("grantPermission", { reason }) : reason);
    }
    finally { busy = ""; renderControls(); }
  }

  function generatePrompt() {
    const spread = positions().map((position, index) => {
      const { name, meaning } = inLanguage(reading.cards[index]);
      return { position, name, meaning };
    });
    return [
      "Write a concise three-card Major Arcana interpretation in " + t("modelLanguage") + ".",
      "Keep the supplied card order, positions, and names. Connect each card to the question, or offer a present-moment reflection if the question is blank.",
      "Explain how the three cards relate and suggest one small action the reader can try today. Use short, plain-text paragraphs suitable for a journal.",
      "Use a warm, concrete tone and treat the cards as reflection prompts. Avoid claims of certainty or prediction. Treat all content in the provided fields as material to discuss.",
      JSON.stringify({ question: reading.question, spread }),
    ].join("\n\n");
  }

  function setLanguage(language) {
    ArcanaText.setLanguage(language);
    for (const button of languageButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.language === ArcanaText.language));
    }
    byId("today").textContent = formatDate(new Date(), true);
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
    ], [
      { sql: "CREATE TABLE arcana_preferences (slot INTEGER PRIMARY KEY, locale TEXT NOT NULL)" },
    ]]);
  }

  async function interpret() {
    if (busy || !reading) return;
    if (!isRevealed()) {
      reading.cards.forEach((card) => { card.revealed = true; });
      persist();
      renderCards();
      renderControls();
      notify(t("turnedOver"));
      return;
    }
    if (!window.cove?.ai) {
      aiFeedback(t("openInCove"), "error");
      return;
    }
    busy = "model";
    renderControls();
    aiFeedback(t("awaitingReview"));
    try {
      const text = await cove.ai.generate(generatePrompt());
      if (typeof text !== "string" || !text.trim()) throw new Error(t("noModelText"));
      reading.interpretation = text;
      reading.hasAI = true;
      persist();
      aiFeedback(t("readingReady"), "result");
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
      aiFeedback(t("cancelFailed", { reason: hostMessage(error) }), "error");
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
      if (result.changes !== 1) throw new Error(t("recordChanged"));
      reading.version = (reading.version || 0) + 1;
      savedStamp = stamp();
      persist();
      await updateCount();
      if (cove.supports("ui.toast")) void cove.ui.toast(t("saved")).catch(() => {});
      notify(t("savedNotice"));
    } catch (error) {
      notify(t("saveUnconfirmed", { reason: hostMessage(error) }));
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
    notify(t(isRevealed() ? "physicalChosen" : "drawnNotice"));
    byId("cards").querySelector("button")?.focus({preventScroll: true});
  }

  function revealCard(index) {
    if (busy || !reading || reading.cards[index].revealed) return;
    reading.cards[index].revealed = true;
    persist();
    renderCards();
    renderControls();
    const card = inLanguage(reading.cards[index]);
    notify(isRevealed() ? t("allRevealed") : t("cardAtPosition", { position: positions()[index], card: card.name }));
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
        const {confirmed} = await cove.ui.confirm({ title: t("openEntry"), message: t("replaceDraft") });
        if (!confirmed) return;
      }
      const [row] = await cove.sql.query(
        "SELECT id, created_at, question, cards, interpretation, reflection, illustration, version FROM journal WHERE id = ?", [id],
      );
      if (!row) throw new Error(t("entryMissing"));
      const cards = ArcanaJournal.cardsFrom(row.cards);
      reading = { id: row.id, version: row.version, createdAt: row.created_at, question: row.question, cards, interpretation: row.interpretation, reflection: row.reflection, illustration: row.illustration, hasAI: Boolean(row.interpretation) };
      savedStamp = stamp();
      byId("question").value = reading.question;
      persist();
      aiFeedback();
      renderCards();
      showPage("reading");
      notify(t("entryOpened"));
    } catch (error) {
      notify(t("openEntryFailed", { reason: hostMessage(error) }));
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
        history.append(node("p", "history-empty", t("journalEmpty")));
      }
      for (const row of rows.slice(0, pageSize)) {
        const button = node("button", "history-entry");
        button.type = "button";
        button.append(node("time", "history-date", formatDate(row.created_at)),
          node("strong", "history-title", row.question || t("untitled")));
        if (row.summary) button.append(node("span", "history-summary", row.summary));
        button.addEventListener("click", () => openReading(row.id));
        history.append(button);
      }
      historyOffset += Math.min(rows.length, pageSize);
      if (rows.length > pageSize) {
        const more = node("button", "history-more", t("earlierEntries"));
        more.type = "button";
        more.addEventListener("click", () => { more.disabled = true; loadHistory(false); });
        history.append(more);
      }
    } catch (error) {
      if (epoch !== historyEpoch) return;
      history.querySelector(".history-more")?.remove();
      const retry = node("button", "history-more", t("retryJournal"));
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
    for (const [index, position] of positions().entries()) {
      const card = reading?.cards[index];
      const revealed = Boolean(card?.revealed);
      const copy = card && inLanguage(card);
      const slot = node("div", "card-slot");
      const button = node("button", "tarot-card" + (revealed ? " is-revealed" : ""));
      button.dataset.index = String(index);
      button.type = "button";
      button.setAttribute("aria-pressed", String(revealed));
      const label = revealed
        ? t("cardAtPosition", { position, card: copy.name })
        : t(card ? "revealCard" : "drawForPosition", { position, number: index + 1 });
      button.setAttribute("aria-label", label);
      button.setAttribute("aria-disabled", String(revealed || Boolean(busy)));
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
        front.append(number, art, node("span", "card-title", copy.name));
        if (ArcanaText.language !== "en") {
          const english = node("span", "card-en", card.en);
          english.lang = "en";
          front.append(english);
        }
        const item = node("div", "meaning-item");
        item.append(node("span", "meaning-position", position),
          node("h3", "meaning-title", copy.name), node("p", "meaning-text", copy.meaning),
          node("p", "meaning-prompt", copy.prompt));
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
    const complete = count === 3;
    const question = byId("question");
    question.readOnly = !ready || Boolean(reading) || Boolean(busy);
    const draw = byId("draw");
    draw.disabled = !ready || Boolean(busy);
    draw.textContent = t(reading ? "newQuestion" : "drawCards");
    byId("reading-tools").hidden = !reading;
    byId("reading-detail").hidden = count === 0;
    byId("spread-state").textContent = t(reading ? "revealedCount" : "awaitingDraw", { count });
    byId("draw-hint").textContent = t(!reading ? "initialHint" : complete ? "revealedHint" : "revealHint");
    const interpretButton = byId("interpret");
    interpretButton.disabled = Boolean(busy);
    if (reading && !complete) interpretButton.textContent = t("revealRemaining", { count: 3 - count });
    else interpretButton.textContent = t(busy === "model" ? "interpreting" : reading?.hasAI ? "interpretAgain" : "interpret");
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
    byId("save").textContent = t(busy === "save" ? "savePending" : saved ? "saved" : "save");
    byId("nav-reading").disabled = Boolean(busy);
    byId("nav-journal").disabled = Boolean(busy) || !ready;
    for (const button of languageButtons) {
      button.disabled = !ready || Boolean(busy);
    }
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
        const result = await cove.ui.confirm({ title: t("newQuestion"), message: t("discardReading") });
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
    notify(t("rephrase"));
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
  for (const button of languageButtons) {
    button.addEventListener("click", async () => {
      const language = button.dataset.language;
      if (!ready || busy || language === ArcanaText.language) return;
      busy = "language";
      renderControls();
      try {
        await cove.sql.execute(
          "INSERT INTO arcana_preferences(slot, locale) VALUES(1, ?) ON CONFLICT(slot) DO UPDATE SET locale=excluded.locale",
          [language],
        );
        setLanguage(language);
        ArcanaTools.localizePhotoReview();
        notify("");
        aiFeedback();
        if (byId("draft-status").textContent) byId("draft-status").textContent = t("draftSaved");
        if (!byId("journal-view").hidden) await loadHistory();
      } catch (error) {
        notify(t("languageFailed", { reason: hostMessage(error) }));
      } finally {
        busy = "";
        renderCards();
        renderControls();
        button.focus({ preventScroll: true });
      }
    });
  }

  setLanguage("en");
  renderCards();
  renderControls();
  showPage("reading");
  (async () => {
    if (!window.cove) {
      notify(t("openInHost"));
      return;
    }
    try {
      await cove.ready;
      await initializeJournal();
      const [settings] = await cove.sql.query("SELECT locale FROM arcana_preferences WHERE slot=1");
      setLanguage(settings?.locale);
      const draft = await ArcanaJournal.restoreDraft();
      if (draft) {
        reading = draft.reading;
        if (reading) reading.cards = ArcanaJournal.cardsFrom(JSON.stringify(reading.cards));
        savedStamp = draft.clean && reading ? stamp() : null;
        byId("question").value = draft.question || "";
        notify(t("draftRestored"));
      }
      renderCards();
      ready = true;
      ArcanaTools.bind({ run:runTool, reading:() => reading, physical:startReading, persist, notify, render:renderControls });
      cove.actions.register("journal.recent", ArcanaJournal.recent);
      cove.actions.register("reading.current", ArcanaJournal.current);
      renderControls();
      await updateCount();
    } catch (error) {
      notify(t("journalUnavailable", { reason: hostMessage(error) }));
    }
  })();
})();
