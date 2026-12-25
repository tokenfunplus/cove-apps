"use strict";

window.PourGuide = (() => {
  const { t, esc, btn, icon } = PourUI,
    cards = PourGuideData;
  const groups = {
    species: ["Species & varieties", "豆种与品种"],
    origins: ["Origins", "产地"],
    process: ["Processing", "处理法"],
    roast: ["Roasting", "烘焙度"],
  };
  const intros = {
    species: [
      "Arabica is a species. Gesha and Bourbon are varieties of Arabica.",
      "阿拉比卡是物种，瑰夏和波旁是它下面的品种。",
    ],
    origins: [
      "Read from country to region, then farm or washing station. Look for the harvest and process too.",
      "从国家读到产区，再看庄园或处理站。批次和处理法也会改变杯中风味。",
    ],
    process: [
      "Look for how the fruit was removed, how it fermented and how the beans dried.",
      "看果肉何时去掉、怎样发酵，再看咖啡豆如何干燥。",
    ],
    roast: [
      "Roast names vary between roasters. Change one brewing parameter at a time.",
      "不同烘焙商对深浅的定义有差别。试冲时一次只调整一个参数。",
    ],
  };
  const norm = (s) =>
    String(s || "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f\s-]/g, "");
  const cardScene = (c) => (c?.group === "origins" ? PourRecommend.originScene(c.title[0]) : "coffee");
  const options = (group) =>
    cards
      .filter((c) => c.group === group)
      .map((c) => `<option value="${esc(t(...c.title))}">${esc(t(c.title[1], c.title[0]))}</option>`)
      .join("");
  function sources(items) {
    return `<details class="sources"><summary>${t("Sources", "参考资料")}</summary>${items
      .map(([name, url]) =>
        window.cove
          ? `<div>${esc(name)}<span>${esc(url)}</span></div>`
          : `<a href="${esc(url)}" target="_blank" rel="noreferrer">${esc(name)} ↗</a>`,
      )
      .join("")}</details>`;
  }
  // Use structured bag fields first. A related variety in an origin article
  // is useful for search but does not identify the country on a bag.
  function matches(bag) {
    if (!bag) return [];
    const fields = { species: bag.variety, origins: bag.origin, process: bag.process, roast: bag.roast };
    return Object.entries(fields).flatMap(([group, value]) => {
      const input = norm(value);
      if (!input) return [];
      const groupCards = cards.filter((c) => c.group === group);
      if (group === "origins") {
        const scene = PourRecommend.originScene(value);
        return groupCards.filter((c) => cardScene(c) === scene);
      }
      const exact = groupCards.filter((c) => c.title.some((name) => input.includes(norm(name))));
      if (exact.length) return exact;
      if (group === "roast")
        return groupCards.filter((c) => norm(c.title[0]) === norm(value.split(" ").at(-1) + " roast"));
      return groupCards.filter((c) =>
        c.aliases.split(" ").some((token) => norm(token).length >= 2 && input.includes(norm(token))),
      );
    });
  }
  function render(root, state) {
    const related = matches(state.bag);
    const names = { ...groups };
    if (related.length) names.bag = ["My bag", "这包豆"];
    let group = state.group || (related.length ? "bag" : "species");
    if (!Object.hasOwn(names, group)) group = "species";
    const tabs = related.length ? ["bag", ...Object.keys(groups)] : Object.keys(groups);
    root.innerHTML = `<section class="field-guide">
      <div class="row guide-title"><h1>${t("Coffee guide", "咖啡图鉴")}</h1>
      <label class="j-search">${icon("search")}<input type="search" aria-label="${t("Search all topics", "搜索全部知识")}" placeholder="${t("Try Gesha or Guji", "试试「瑰夏」或「古吉」")}" value="${esc(state.q || "")}"></label></div>
      ${state.bag ? `<div class="row guide-bag"><span>${esc(state.bag.name)} · ${related.length ? t("From your bag label", "按豆袋信息匹配") : t("Search by region or variety", "试试搜索产区或品种")}</span>${btn("beans", t("Back to beans", "返回豆仓"), "plain small", "back")}</div>` : ""}
      <div class="guide-tabs" role="group" aria-label="${t("Topics", "知识主题")}">${tabs.map((id) => `<button data-topic="${id}">${t(...names[id])}</button>`).join("")}</div>
      <div class="guide-body"><div><p class="guide-intro"></p><div class="guide-list"></div></div>
      <article class="plate" aria-live="polite"></article></div></section>`;
    const panel = root.querySelector(".plate"),
      search = root.querySelector("input"),
      list = root.querySelector(".guide-list");
    function pick(c) {
      state.pick = cards.indexOf(c);
      panel.dataset.scene =
        c && group === "bag" && !state.q ? PourRecommend.originScene(state.bag?.origin) : cardScene(c);
      document.body.dataset.scene = panel.dataset.scene;
      list
        .querySelectorAll("[data-card]")
        .forEach((el) => el.setAttribute("aria-pressed", +el.dataset.card === state.pick));
      panel.hidden = !c;
      if (!c) {
        panel.innerHTML = "";
        return;
      }
      const title = t(...c.title),
        secondary = t(c.title[1], c.title[0]);
      panel.innerHTML = `<div class="guide-land" aria-hidden="true"><span>${String(state.pick + 1).padStart(2, "0")}</span></div>
        <div class="card-body"><span class="eyebrow">${t(...groups[c.group])}</span>
        <h2>${esc(title)} ${secondary === title ? "" : `<small>${esc(secondary)}</small>`}</h2>
        <p>${esc(t(...c.summary))}</p>
        <div class="tip"><b>${icon("light")}${t("Try this", "试试看")}</b><p>${esc(t(...c.tip))}</p></div>
        ${sources([c.source])}</div>`;
    }
    function refresh() {
      state.q = search.value;
      state.group = group;
      const q = norm(state.q);
      const scene = PourRecommend.originScene(state.q);
      const region = (c) => scene !== "coffee" && cardScene(c) === scene;
      const direct = (c) => region(c) || c.title.some((v) => norm(v) === q);
      const pool = q
        ? cards
            .filter((c) => region(c) || norm([...c.title, c.aliases, ...c.summary].join(" ")).includes(q))
            .sort((a, b) => Number(direct(b)) - Number(direct(a)))
        : group === "bag"
          ? related
          : cards.filter((c) => c.group === group);
      root
        .querySelectorAll("[data-topic]")
        .forEach((b) => b.setAttribute("aria-pressed", !q && b.dataset.topic === group));
      root.querySelector(".guide-intro").textContent = q
        ? pool.length
          ? t(pool.length + " results across all topics", "跨主题找到 " + pool.length + " 条")
          : t(
              "No matches. Try a shorter search or choose a topic.",
              "没有匹配的词条。试试缩短关键词，或点上方分类。",
            )
        : group === "bag"
          ? t(
              "Topics from the variety, origin, process and roast on this bag.",
              "按品种、产地、处理法和烘焙度查到以下词条。",
            )
          : t(...intros[group]);
      list.innerHTML = pool
        .map(
          (c) =>
            `<button data-card="${cards.indexOf(c)}" data-scene="${cardScene(c)}">${esc(t(...c.title))}${icon("arrow-right")}</button>`,
        )
        .join("");
      pick(pool.includes(cards[state.pick]) ? cards[state.pick] : pool[0]);
    }
    root.querySelector(".guide-tabs").onclick = (e) => {
      const b = e.target.closest("[data-topic]");
      if (!b) return;
      group = b.dataset.topic;
      search.value = "";
      state.pick = -1;
      refresh();
    };
    list.onclick = (e) => {
      const b = e.target.closest("[data-card]");
      if (b) pick(cards[+b.dataset.card]);
    };
    search.oninput = () => {
      state.pick = -1;
      refresh();
    };
    refresh();
  }
  return { render, options, sources, matches };
})();
