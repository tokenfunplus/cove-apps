(() => {
  "use strict";
  const positions = ["现状", "启示", "行动"];
  const deck = window.TAROT_DECK;
  function cardsFrom(raw) {
    const items = JSON.parse(raw);
    if (!Array.isArray(items) || items.length !== 3 || new Set(items.map(c => c.id)).size !== 3)
      throw new Error("牌面数据不完整。");
    return items.map(c => {
      const card = deck.find(item => item.id === c.id);
      if (!card) throw new Error("不认识这张牌。");
      return { ...card, revealed: Boolean(c.revealed) };
    });
  }
  function describe(reading) {
    const date = new Date(reading.createdAt).toLocaleDateString("zh-CN");
    const cards = reading.cards.map((card, i) => positions[i] + " · " + card.name);
    return ["星图塔罗 · " + date, ...cards, "问题\n" + (reading.question || "无题牌阵"),
      reading.interpretation && "解读\n" + reading.interpretation,
      reading.reflection && "手记\n" + reading.reflection].filter(Boolean).join("\n\n");
  }
  function excerpt(text) {
    return text.length > 1100 ? text.slice(0, 1080) + "\n（以下内容已节选）" : text;
  }
  async function current() {
    const [row] = await cove.sql.query("SELECT body FROM workspace_draft WHERE slot=1");
    const reading = row && JSON.parse(row.body)?.reading;
    if (!reading) throw new Error("请先在牌桌抽牌。");
    const cards = cardsFrom(JSON.stringify(reading.cards));
    if (!cards.every(card => card.revealed)) throw new Error("请先在牌桌翻开三张牌。");
    return {text: excerpt(describe({ ...reading, cards }))};
  }
  async function recent() {
    const rows = await cove.sql.query("SELECT created_at, question, cards, substr(interpretation,1,1101) AS interpretation, substr(reflection,1,1101) AS reflection FROM journal ORDER BY created_at DESC, id DESC LIMIT 12");
    return {items: rows.map(row => {
      const cards = cardsFrom(row.cards);
      const body = describe({ ...row, createdAt: row.created_at, cards });
      return { label: (row.question || "无题牌阵").slice(0,80), detail: cards.map(c => c.name).join(" · "), content: excerpt(body) };
    })};
  }
  // Coalesce rapid edits while preserving acknowledgement order across frame lifetimes.
  let revision = 0, next = null, writing = false, conflict = false;
  async function restoreDraft() {
    const [row] = await cove.sql.query("SELECT revision, body FROM workspace_draft WHERE slot=1");
    if (!row) return null;
    revision = row.revision;
    return JSON.parse(row.body);
  }
  async function storeDraft(body, report) {
    if (conflict) return;
    next = JSON.stringify(body);
    if (writing) return;
    writing = true;
    try {
      while (next !== null) {
        const value = next;
        next = null;
        const result = await cove.sql.execute(
          "UPDATE workspace_draft SET body=?, revision=revision+1 WHERE slot=1 AND revision=?",
          [value, revision]);
        if (result.changes !== 1) {
          conflict = true;
          throw new Error("其他窗口已更新牌桌。可先手动保存到日记，再重新打开。");
        }
        revision++;
      }
      report("");
    } catch (error) {
      // An acknowledgement can be lost after a commit. No automatic replay.
      conflict = true;
      report("草稿未获确认。" + error.message);
    } finally { writing = false; }
  }
  window.ArcanaJournal = { cardsFrom, describe, recent, current, restoreDraft, storeDraft };
})();
