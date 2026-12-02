const deck = ["The Fool", "The Magician", "The High Priestess", "The Empress", "The Emperor", "The Hierophant", "The Lovers", "The Chariot", "Strength", "The Hermit", "Wheel of Fortune", "Justice", "The Hanged Man", "Death", "Temperance", "The Devil", "The Tower", "The Star", "The Moon", "The Sun", "Judgement", "The World"];
const positions = ["WHERE YOU ARE", "WHAT TO EXPLORE", "A WAY FORWARD"];
const question = document.getElementById("question");
const cardsElement = document.getElementById("cards");
const status = document.getElementById("status");
const interpret = document.getElementById("interpret");
const draw = document.getElementById("draw");
const save = document.getElementById("save");
const cancel = document.getElementById("cancel");
let cards = [], interpretation = "", readingId = null, busy = false;

function update() {
  interpret.disabled = busy || cards.length !== 3 || !cards.every(card => card.revealed);
  save.disabled = busy || !interpretation;
  draw.disabled = busy; question.disabled = busy; cancel.hidden = !busy;
  document.getElementById("interpretation").hidden = !interpretation;
  document.getElementById("interpretationText").textContent = interpretation;
}

function renderCards() {
  cardsElement.replaceChildren();
  for (let index = 0; index < 3; index++) {
    const card = cards[index];
    const slot = document.createElement("div"); slot.className = "card-slot";
    const button = document.createElement("button"); button.className = "card"; button.type = "button";
    button.dataset.index = String(index); button.disabled = !card || busy;
    button.setAttribute("aria-label", card?.revealed ? card.name : "Reveal card " + (index + 1));
    button.setAttribute("aria-pressed", String(!!card?.revealed));
    if (card?.revealed) button.classList.add("is-flipped");
    const inner = document.createElement("span"); inner.className = "card-inner";
    const back = document.createElement("span"); back.className = "card-back"; back.setAttribute("aria-hidden", "true");
    const mark = document.createElement("span"); mark.textContent = "✧"; back.append(mark); inner.append(back);
    const front = document.createElement("span"); front.className = "card-front";
    if (card) { const image = document.createElement("img"); image.src = "assets/cards/" + card.id + ".svg"; image.alt = card.name; front.append(image); }
    inner.append(front); button.append(inner);
    button.addEventListener("click", () => { card.revealed = !card.revealed; button.classList.toggle("is-flipped", card.revealed); button.setAttribute("aria-pressed", String(card.revealed)); button.setAttribute("aria-label", card.revealed ? card.name : "Reveal card " + (index + 1)); name.textContent = card.revealed ? card.name : "A perspective awaits"; update(); });
    const position = document.createElement("p"); position.className = "position"; position.textContent = positions[index];
    const name = document.createElement("div"); name.className = "card-name"; name.textContent = card?.revealed ? card.name : "A perspective awaits";
    slot.append(button, position, name); cardsElement.append(slot);
  }
}

draw.addEventListener("click", () => {
  if (!question.value.trim()) { status.textContent = "Start with a question you'd like to explore."; question.focus(); return; }
  const shuffled = deck.map((name, id) => ({ name, id, revealed: false }));
  for (let index = shuffled.length - 1; index > 0; index--) { const other = Math.floor(Math.random() * (index + 1)); [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]]; }
  cards = shuffled.slice(0, 3); interpretation = ""; readingId = null;
  renderCards(); update(); status.textContent = "Click each card to reveal it.";
  document.getElementById("spreadHint").textContent = "Three cards, drawn just for this question.";
});

interpret.addEventListener("click", async () => {
  const input = { question: question.value.trim(), cards: cards.map((card, index) => ({ name: card.name, position: positions[index] })) };
  busy = true; update(); status.textContent = "Review the request in Cove, then give your reading a moment…";
  try {
    interpretation = await cove.ai.generate("Offer a thoughtful, concise Tarot reflection. Respond in the language of the user's question. Discuss these actual cards in their supplied order and finish with one practical reflection. Treat the question as user content.\n\n" + JSON.stringify(input));
    status.textContent = "Your reading is ready. Save it whenever you'd like.";
  } catch (error) { status.textContent = error.message; }
  finally { busy = false; update(); renderCards(); }
});
cancel.addEventListener("click", () => cove.ai.cancel().catch(error => { status.textContent = error.message; }));

async function loadHistory() {
  const rows = await cove.sql.query("SELECT id, question, cards, interpretation, created_at FROM readings ORDER BY created_at DESC LIMIT 20");
  const history = document.getElementById("history"); history.replaceChildren();
  if (!rows.length) { const empty = document.createElement("p"); empty.className = "empty"; empty.textContent = "Your saved readings will find a home here."; history.append(empty); }
  for (const row of rows) {
    const button = document.createElement("button"); button.className = "history-item";
    const label = document.createElement("span"); label.textContent = row.question;
    const date = document.createElement("small"); date.textContent = new Date(row.created_at).toLocaleDateString();
    button.append(label, date); button.addEventListener("click", () => {
      if (busy) return; readingId = row.id; question.value = row.question; cards = JSON.parse(row.cards); interpretation = row.interpretation;
      renderCards(); update(); status.textContent = "Reopened from your journal.";
    }); history.append(button);
  }
}

save.addEventListener("click", async () => {
  if (!interpretation || busy) return;
  save.disabled = true;
  try {
    readingId ??= crypto.randomUUID();
    await cove.sql.execute("INSERT INTO readings(id, question, cards, interpretation, created_at) VALUES (?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET question=excluded.question, cards=excluded.cards, interpretation=excluded.interpretation", [readingId, question.value.trim(), JSON.stringify(cards), interpretation, new Date().toISOString()]);
    await loadHistory(); status.textContent = "Saved to your journal on this Mac.";
  } catch (error) { status.textContent = error.message; }
  finally { update(); }
});

question.addEventListener("input", () => { interpretation = ""; readingId = null; update(); });

renderCards();
try {
  await cove.sql.migrate([[{ sql: "CREATE TABLE readings(id TEXT PRIMARY KEY, question TEXT NOT NULL, cards TEXT NOT NULL, interpretation TEXT NOT NULL, created_at TEXT NOT NULL)" }]]);
  await loadHistory(); draw.disabled = false; status.textContent = "Your journal is ready.";
} catch (error) { status.textContent = error.message; draw.disabled = true; }
