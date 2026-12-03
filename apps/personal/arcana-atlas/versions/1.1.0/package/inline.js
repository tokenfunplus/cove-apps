(() => {
  "use strict";
  const el = id => document.getElementById(id);
  let records = [], index = 0;
  function render() {
    const item = records[index];
    el("record-title").textContent = item?.label || "已选的牌阵";
    el("record-text").textContent = item?.content || "没有随这条消息保存的牌阵。";
    const grid = el("mini-spread"); grid.replaceChildren();
    const matches = item?.content?.match(/^星图塔罗[^\n]*\n\n现状 · ([^\n]+)\n\n启示 · ([^\n]+)\n\n行动 · ([^\n]+)/);
    for (const name of matches?.slice(1) || []) {
      const card = window.TAROT_DECK.find(c => c.name === name);
      if (!card) continue;
      const slot = document.createElement("div"), art = document.createElement("span");
      art.className = "tarot-art"; art.setAttribute("aria-hidden","true");
      art.style.setProperty("--art-x", (card.id % 4) * 100 / 3 + "%");
      art.style.setProperty("--art-y", Math.floor(card.id / 4) * 20 + "%");
      slot.append(art, document.createTextNode(name)); grid.append(slot);
    }
    el("pager").hidden = records.length < 2;
    el("page-number").textContent = (index + 1) + " / " + records.length;
    el("prev").disabled = index < 1; el("next").disabled = index >= records.length - 1;
  }
  el("prev").onclick = () => { if (index > 0) index--; render(); };
  el("next").onclick = () => { if (index < records.length-1) index++; render(); };
  el("open-live").onclick = async () => {
    try { await cove.ui.openPanel(); } catch (error) { el("inline-status").textContent = error.message; }
  };
  cove.ready.then(() => cove.ui.onContextChange(ctx => {
    const snapshot = ctx.snapshot;
    records = snapshot?.items || (snapshot?.text ? [{content:snapshot.text}] : []);
    index = Math.min(index, Math.max(0, records.length-1));
    el("open-live").hidden = !cove.supports("ui.openPanel"); render();
  })).catch(error => { el("inline-status").textContent = error.message; });
})();
