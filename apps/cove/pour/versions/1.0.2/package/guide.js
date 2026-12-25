"use strict";

window.PourGuide = (() => {
  const { t, esc, btn, icon } = PourUI,
    cards = PourGuideData;
  const groups = {
    start: ["First steps", "入门", "基本"],
    fix: ["Troubleshooting", "问题排查", "悩み別"],
    extract: ["Extraction", "萃取原理", "抽出の原理"],
    flow: ["Technique", "注水与器具", "注ぎ方と器具"],
    water: ["Water", "用水", "水"],
    taste: ["Tasting", "风味品鉴", "味わい"],
    keep: ["Storage", "养豆与保存", "保存"],
    species: ["Species & varieties", "豆种与品种"],
    origins: ["Origins", "产地"],
    process: ["Processing", "处理法"],
    roast: ["Roasting", "烘焙度"],
  };
  const intros = {
    start: [
      "Start with one cup, then make it repeatable.",
      "从一杯 15 克的手冲开始，学会读秤、计时和复刻。",
      "粉15gの一杯から、量り方と時間の記録を学びます。",
    ],
    fix: [
      "Choose what went wrong. Try one change and taste again.",
      "按杯中表现找原因。一次只改一个变量，再尝一杯。",
      "気になる症状から、次に試す一手を選びます。",
    ],
    extract: [
      "Connect grind, heat and water to what ends up in your cup.",
      "从研磨、水温和浓度，理解杯子里发生了什么。",
      "挽き目、温度、濃度からカップの中の変化を考えます。",
    ],
    flow: [
      "Practice the motion with cool water before brewing.",
      "先用常温水练控流，再换咖啡粉做对照。",
      "まず常温の水で練習し、次に粉を使って比べます。",
    ],
    water: [
      "Read the bottle and test the same beans with two waters.",
      "先读水瓶标签，再用同一款豆比较两种水。",
      "水の表示を読み、同じ豆で比べましょう。",
    ],
    taste: [
      "Smell, sip and describe before reading the bag.",
      "先闻，再喝，最后才看豆袋上的风味描述。",
      "香りを嗅いで一口飲み、袋の説明は最後に。",
    ],
    keep: [
      "Follow one bag from roast day to the last cup.",
      "从烘焙日到最后一杯，跟踪一袋豆子的变化。",
      "焙煎日から最後の一杯まで、一袋の変化を追います。",
    ],
    saved: [
      "Use the bookmark on any article to keep it here.",
      "点词条右上方的收藏按钮，留到下次冲煮时看。",
      "各項目の右上にある保存ボタンで、ここに追加できます。",
    ],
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
  const actions = {
    lesson: ["Practice pouring", "练习注水", "注ぎ方を練習"],
    shape: ["View drippers", "看滤杯剖面", "断面図を見る"],
    ratio: ["Calculate ratio", "计算粉水比", "比率を計算"],
    map: ["Explore origins", "查看产地地图", "産地マップ"],
    lab: ["Compare three cups", "做三杯对照", "3杯で比較"],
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
      .map((c) => [t(...c.title), t(...c.title), c.title[0], c.title.join(" ")]);
  function sources(items) {
    return `<pour-fold class="sources"><button type="button" class="pc-summary" aria-expanded="false">${t("Sources", "参考资料")}</button>${items
      .map(([name, url]) =>
        window.cove
          ? `<div>${esc(name)}<span>${esc(url)}</span></div>`
          : `<a href="${esc(url)}" target="_blank" rel="noreferrer">${esc(name)} ↗</a>`,
      )
      .join("")}</pour-fold>`;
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
        const found = groupCards.filter(
          (c) =>
            (scene !== "coffee" && cardScene(c) === scene) ||
            (cardScene(c) === "coffee" && c.title.some((name) => input.includes(norm(name)))) ||
            (cardScene(c) === "coffee" &&
              c.aliases.split(" ").some((token) => norm(token).length > 1 && input.includes(norm(token)))),
        );
        return found.length === 1 ? found : [];
      }
      const full = groupCards.filter((c) => c.title.some((name) => norm(name) === input));
      if (full.length) return full;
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
    const P = window.PourAtelier;
    const names = { ...groups, saved: ["Bookmarks", "收藏", "保存済み"] };
    const saved = () => new Set(Array.isArray(P?.settings?.guideBookmarks) ? P.settings.guideBookmarks : []);
    function articles(id) {
      return id === "bag"
        ? related
        : id === "saved"
          ? cards.filter((c) => saved().has(c.id))
          : cards.filter((c) => c.group === id);
    }
    if (related.length) names.bag = ["My bag", "这包豆"];
    let group = state.group || (related.length ? "bag" : "start");
    if (!Object.hasOwn(names, group)) group = "start";
    const tabs = related.length
      ? ["bag", ...Object.keys(groups), "saved"]
      : [...Object.keys(groups), "saved"];
    root.innerHTML = `<section class="field-guide">
      <div class="row guide-title"><h1>${t("Coffee guide", "咖啡图鉴")} <small>${cards.length} ${t("entries", "条", "項目")}</small></h1>
      <label class="j-search">${icon("search")}<input type="text" autocomplete="off" role="searchbox" aria-label="${t("Search all topics", "搜索全部知识")}" placeholder="${t("Try stalling, Gesha, Guji", "搜「堵水」「瑰夏」「古吉」", "目詰まり、ゲイシャ、グジ")}" value="${esc(state.q || "")}"><button type="button" class="pc-clear" aria-label="${PourUI.t("Clear search", "清空搜索", "検索をクリア")}">${icon("close")}</button></label></div>
      ${state.bag ? `<div class="row guide-bag"><span>${esc(state.bag.name)} · ${related.length ? t("From your bag label", "按豆袋信息匹配") : t("Search by region or variety", "试试搜索产区或品种")}</span>${btn("beans", t("Back to beans", "返回豆仓"), "plain small", "back")}</div>` : ""}
      <div class="guide-tabs" role="group" aria-label="${t("Topics", "知识主题")}">${tabs.map((id) => `<button data-topic="${id}">${t(...names[id])} <small>${articles(id).length}</small></button>`).join("")}</div>
      <div class="guide-body"><div><p class="guide-intro"></p><div class="guide-list"></div></div>
      <article class="plate" tabindex="-1" aria-live="polite"></article></div></section>`;
    const panel = root.querySelector(".plate"),
      search = root.querySelector("input"),
      list = root.querySelector(".guide-list");
    function pick(c) {
      state.pick = cards.indexOf(c);
      panel.dataset.section = c?.group || "";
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
        secondary = t(c.title[1], c.title[0], c.title[0]);
      const next = cards.find((x) => x.id === c.relation);
      const marked = saved().has(c.id);
      const tool = actions[c.tool];
      const bookmark = P
        ? `<button class="guide-save" aria-pressed="${marked}" data-save="${c.id}" ${P.editable() ? "" : "disabled"}>${icon("bookmark")} ${marked ? t("Saved", "已收藏", "保存済み") : t("Save", "收藏", "保存")}</button>`
        : "";
      panel.innerHTML = `<div class="guide-land" aria-hidden="true"><span>${String(state.pick + 1).padStart(2, "0")}</span></div>
        <div class="card-body"><div class="guide-kicker"><span class="eyebrow">${t(...groups[c.group])}</span>${bookmark}</div>
        <h2>${esc(title)} ${secondary === title ? "" : `<small>${esc(secondary)}</small>`}</h2>
        <p>${esc(t(...c.summary))}</p>${c.detail ? `<p class="guide-more">${esc(t(...c.detail))}</p>` : ""}
        <div class="tip"><b>${icon("light")}${t("Try this", "试试看")}</b><p>${esc(t(...c.tip))}</p></div>
        <div class="guide-actions">${P && tool ? P.button(c.tool, t(...tool), "", "small") : ""}
        ${next ? `<button class="guide-next" data-follow="${next.id}">${t("Related", "延伸阅读", "関連項目")} · ${esc(t(...next.title))} ${icon("arrow-right")}</button>` : ""}</div>
        ${sources([c.source])}</div>`;
    }
    function refresh() {
      state.q = search.value;
      state.group = group;
      const q = norm(state.q);
      const scene = PourRecommend.originScene(state.q);
      const region = (c) => scene !== "coffee" && cardScene(c) === scene;
      const score = (c) =>
        region(c) || c.title.some((v) => norm(v) === q)
          ? 4
          : c.title.some((v) => norm(v).includes(q))
            ? 3
            : norm(c.aliases).includes(q)
              ? 2
              : [...c.summary, ...c.tip, ...(c.detail || [])].some((v) => norm(v).includes(q))
                ? 1
                : 0;
      const pool = q
        ? cards
            .map((c) => ({ c, rank: score(c) }))
            .filter((row) => row.rank)
            .sort((a, b) => b.rank - a.rank)
            .map((row) => row.c)
        : articles(group);
      root
        .querySelectorAll("[data-topic]")
        .forEach((b) => b.setAttribute("aria-pressed", !q && b.dataset.topic === group));
      root.querySelector(".guide-intro").textContent = q
        ? pool.length
          ? t(
              pool.length + " results across all topics",
              "跨主题找到 " + pool.length + " 条",
              "全項目から" + pool.length + "件見つかりました",
            )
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
      list.scrollTop = 0;
      list.innerHTML = pool
        .map(
          (c) =>
            `<button data-card="${cards.indexOf(c)}" data-scene="${cardScene(c)}">${esc(t(...c.title))}${icon("arrow-right")}</button>`,
        )
        .join("");
      pick(pool.includes(cards[state.pick]) ? cards[state.pick] : pool[0]);
    }
    panel.onclick = async (e) => {
      const follow = e.target.closest("[data-follow]");
      const save = e.target.closest("[data-save]");
      if (follow) {
        const c = cards.find((x) => x.id === follow.dataset.follow);
        if (!c) return;
        search.value = "";
        group = c.group;
        state.pick = cards.indexOf(c);
        refresh();
        panel.focus({ preventScroll: true });
        panel.scrollIntoView({ block: "nearest" });
        list.querySelector("[aria-pressed=true]")?.scrollIntoView({ block: "nearest" });
      }
      if (save && !save.disabled) {
        const ids = saved(),
          id = save.dataset.save;
        if (ids.has(id)) ids.delete(id);
        else ids.add(id);
        save.disabled = true;
        try {
          await P.savePreferences({ guideBookmarks: [...ids] });
          const badge = root.querySelector("[data-topic=saved] small");
          if (badge) badge.textContent = ids.size;
          refresh();
          panel.querySelector("[data-save]")?.focus({ preventScroll: true });
        } catch (err) {
          save.disabled = false;
          P.error(err);
        }
      }
    };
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
      if (b) {
        pick(cards[+b.dataset.card]);
        if (window.matchMedia?.("(max-width:739px)").matches) panel.scrollIntoView({ block: "start" });
      }
    };
    search.oninput = () => {
      state.pick = -1;
      refresh();
    };
    refresh();
  }
  return { render, options, sources, matches };
})();
