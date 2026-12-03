(() => {
  "use strict";
  const { t, setLanguage } = ArcanaText;
  const { cardsFromSnapshot, inLanguage } = ArcanaCards;
  const el = id => document.getElementById(id);
  let records = [], index = 0;
  function render() {
    const item = records[index];
    const spread = cardsFromSnapshot(item?.content);
    setLanguage(spread?.language);
    el("record-title").textContent = item?.label || t("selectedSpread");
    el("record-text").textContent = item?.content || t("noSnapshot");
    const grid = el("mini-spread"); grid.replaceChildren();
    for (const card of spread?.cards ?? []) {
      const slot = document.createElement("div"), art = document.createElement("span");
      art.className = "tarot-art"; art.setAttribute("aria-hidden","true");
      art.style.setProperty("--art-x", (card.id % 4) * 100 / 3 + "%");
      art.style.setProperty("--art-y", Math.floor(card.id / 4) * 20 + "%");
      slot.append(art, document.createTextNode(inLanguage(card).name)); grid.append(slot);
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
