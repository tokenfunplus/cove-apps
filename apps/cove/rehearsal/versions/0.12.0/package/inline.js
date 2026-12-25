(() => {
  "use strict";

  const host = globalThis.cove;
  const el = (id) => document.getElementById(id);
  const can = (method) => !!host?.supports?.(method);
  const copy = {
    en: {
      language: "中文",
      title: "Saved practice",
      hotel: "Hotel · Saved practice",
      deadline: "Monday deadline · Saved practice",
      answer: "Saved reply",
      show: "Show saved reply",
      hide: "Hide reply",
      transfer: "Try in panel",
      previous: "Previous card",
      next: "Next card",
      missing: "No saved question and reply are available here.",
      failed: "Reopen this card in Cove to see the saved practice.",
      blocked: "Could not open the panel. You can still review this reply here.",
    },
    zh: {
      language: "EN",
      title: "已分享的练习",
      hotel: "酒店换房 · 已分享的练习",
      deadline: "周一交付 · 已分享的练习",
      answer: "当时选中的回答",
      show: "看当时的回答",
      hide: "收起回答",
      transfer: "在侧栏重练",
      previous: "上一张",
      next: "下一张",
      missing: "这里没有可查看的问答。",
      failed: "请在 Cove 中重新打开这张卡片。",
      blocked: "侧栏打开失败，仍可在这里查看回答。",
    },
  };
  let language = "en";
  let index = 0;
  let cards = [];
  let revealed = false;
  let message = "missing";

  function draw() {
    const t = copy[language];
    const card = cards[index];
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
    el("language").textContent = t.language;
    el("scene").hidden = !card;
    el("answer").hidden = !card || !revealed;
    el("controls").hidden = !card;
    el("pages").hidden = cards.length <= 1;
    el("message").hidden = !message;
    el("message").textContent = t[message] || "";
    if (!card) return;
    const { question, line, hotel, deadline, sample } = card;
    const story = sample && globalThis.RehearsalScenes.stories[sample][language];
    el("position").textContent = index + 1 + " / " + cards.length;
    el("previous").setAttribute("aria-label", t.previous);
    el("next").setAttribute("aria-label", t.next);
    el("title").textContent = story ? story.title + " · " + t.title : hotel ? t.hotel : deadline ? t.deadline : t.title;
    el("shot").hidden = !(story || hotel || deadline);
    el("shot").className = story ? sample : deadline ? "deadline" : "";
    el("question").textContent = question;
    el("label").textContent = t.answer;
    el("line").textContent = revealed ? line : "";
    el("line").lang = el("question").lang = card.language;
    el("reveal").textContent = revealed ? t.hide : t.show;
    el("reveal").setAttribute("aria-expanded", String(revealed));
    el("transfer").textContent = t.transfer;
    el("transfer").hidden = !can("ui.openPanelWithDraft");
  }

  function move(delta) {
    index = (index + delta + cards.length) % cards.length;
    revealed = false;
    message = "";
    draw();
    el("question").scrollTop = 0;
  }

  el("previous").onclick = () => move(-1);
  el("next").onclick = () => move(1);
  el("language").onclick = () => {
    language = language === "zh" ? "en" : "zh";
    draw();
  };
  el("reveal").onclick = () => {
    revealed = !revealed;
    draw();
    el("line").scrollTop = 0;
  };
  el("transfer").onclick = async () => {
    const card = cards[index];
    if (!card || !can("ui.openPanelWithDraft")) return;
    el("transfer").disabled = true;
    try {
      // Cove supplies the original immutable selection. Pass only its item index.
      const result = await host.ui.openPanelWithDraft(JSON.stringify({ version: 1, index: card.index }));
      if (!result?.ok) throw new Error();
      if (card === cards[index]) message = "";
    } catch {
      if (card === cards[index]) message = "blocked";
    } finally {
      el("transfer").disabled = false;
      draw();
    }
  };

  function observeHeight() {
    if (!can("ui.setInlineHeight") || typeof ResizeObserver !== "function") return;
    let last = 0;
    new ResizeObserver(() => {
      const height = Math.min(600, Math.max(120, Math.ceil(el("saved").getBoundingClientRect().height)));
      if (height === last || !can("ui.setInlineHeight")) return;
      last = height;
      host.ui.setInlineHeight(height).catch(() => {});
    }).observe(el("saved"));
  }

  function load(ctx) {
    if (cards.length) {
      el("transfer").hidden = !can("ui.openPanelWithDraft");
      return;
    }
    const items = ctx?.snapshot?.items;
    if (Array.isArray(items)) {
      items.slice(0, 100).forEach((item, index) => {
        const card = globalThis.RehearsalCard.read(item);
        if (card) cards.push({ ...card, index });
      });
      if (cards.length) {
        language = cards[0].language;
        message = "";
      }
    }
    draw();
  }

  async function start() {
    await host.ready;
    load(host.ui.getContext());
    if (can("ui.onContextChange")) host.ui.onContextChange(load);
    observeHeight();
  }

  start().catch(() => {
    message = "failed";
    draw();
  });
})();
