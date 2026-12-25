(() => {
  "use strict";

  const chinese = {
    "Start your journal": "开始记录手冲",
    "Log your first brew": "记录第一杯",
    "No bean recorded": "未记录咖啡豆",
    Journal: "冲煮日记",
    Compare: "对比",
    "Export journal": "导出日记",
    "Search journal": "搜索日记",
    "Search brews, notes, tags": "搜索冲煮、笔记或风味",
    "Filter by bean": "按咖啡豆筛选",
    "All beans": "所有咖啡豆",
    "4+ stars": "4 星以上",
    "Favorites, 4 stars or more": "仅显示 4 星和 5 星",
    "No matching brews": "没有符合条件的记录",
    "Clear filters": "清除筛选",
    "Repeat brew": "再冲一杯",
    "Show more brews": "显示更多",
    Pour: "注水",
    Start: "开始",
    Add: "注入",
    Scale: "秤上读数",
    Dose: "粉量",
    Water: "水量",
    "Water in": "实际注水量",
    "Target yield": "目标出液量",
    "Coffee yield": "实际出液量",
    Concentrate: "实际原液量",
    "Hot water added": "杯中兑热水",
    Ratio: "粉水比",
    Temp: "水温",
    Grind: "研磨度",
    Time: "总时长",
    Close: "关闭",
    "Next time": "下次试试",
    Repeat: "再冲一杯",
    "Save recipe": "保存配方",
    "Edit brew": "编辑记录",
    "Attach to chat": "添加到聊天",
    "Delete brew": "删除记录",
    Recipe: "配方",
    Dripper: "滤杯",
    Pours: "段数",
    Rating: "评分",
    Taste: "风味",
    Notes: "笔记",
    "Back to brew": "返回记录",
    "Compare brews": "对比冲煮",
    "First brew": "第一杯",
    "Second brew": "第二杯",
    Setting: "参数",
    First: "第一杯",
    Second: "第二杯",
  };
  const normalize = (value) => (value || "").trim().toLowerCase();
  const time = window.PourCore.fmtTime;
  const ratio = (brew) => (brew.water ? "1:" + Number((brew.water / brew.dose).toFixed(2)) : "—");
  const ml = (amount) => (Number.isFinite(amount) ? amount + " mL" : "");
  const bypass = (b) => (b.method === "matsuya" ? ml(b.bypassMl) : "");
  const sameBean = (a, b) =>
    a.beanId && b.beanId ? a.beanId === b.beanId : a.bean && normalize(a.bean) === normalize(b.bean);

  function render(root, ctx) {
    const { brews, esc, icon, zh, state = {}, label = window.PourUI.label } = ctx;
    const ja = !zh && window.PourUI?.language?.() === "ja";
    const t = (key) => (ja ? window.PourUI.t(key, key) : (zh && chinese[key]) || key);
    const title = (b) => b.bean || label(b.name || b.brewer);
    const pours = (b) =>
      b.count == null
        ? "—"
        : ja
          ? b.count + "投"
          : zh
            ? b.count + " 段"
            : b.count === 1
              ? "1 pour"
              : b.count + " pours";
    const pourName = (n) => (ja ? n + "投目" : zh ? "第 " + n + " 段" : "Pour " + n);
    const rating = (n) => (ja ? "星" + n : zh ? n + " 星" : n + " out of 5 stars");
    const locale = ja ? "ja-JP" : zh ? "zh-CN" : "en";
    const month = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
    const stamp = new Intl.DateTimeFormat(locale, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
    const clock = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" });
    const button = (action, glyph, text, classes = "") =>
      `<button type="button" class="btn ${classes}" data-j="${action}" data-hint="${t(text)}" aria-label="${t(text)}">
        ${icon(glyph)}${classes.includes("icon") ? "" : `<span>${t(text)}</span>`}
      </button>`;

    if (!brews.length) {
      root.innerHTML = `<section class="j-empty">
        <svg viewBox="0 0 164 120" class="j-drawing" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
          <g transform="rotate(-9 74 63)">
            <rect x="31" y="18" width="76" height="90" rx="6" fill="currentColor"/>
            <rect x="31" y="13" width="76" height="90" rx="6" fill="var(--paper)"/>
            <path d="M43 14v88M56 36h36M56 47h27M56 58h34M56 69h18" stroke="var(--line)"/>
            <path d="M27 30h9m-9 15h9m-9 15h9m-9 15h9m-9 15h9"/>
            <path d="M79 14v18l6-5 6 5V14" fill="var(--accent)" stroke="var(--accent)"/>
          </g>
          <path d="M132 66q16-4 12 8-2 7-15 7M81 96h62"/>
          <path d="M86 61h48q-1 35-24 35T86 61Z" fill="var(--paper)"/>
          <ellipse cx="110" cy="61" rx="24" ry="6" fill="var(--accent)"/>
          <path d="M106 47c-7-10 8-10 0-20m11 18c-4-6 6-9 2-15" stroke="var(--muted)"/>
        </svg>
        <h2>${t("Start your journal")}</h2>
        <p>${ja ? t("Log a cup to remember your settings. After two brews you can compare them side by side.") : zh ? "记下这杯的冲煮参数，方便下次复刻。记录两杯后就能并排对比。" : "Log a cup to remember your settings. After two brews you can compare them side by side."}</p>
        ${button("start", "plus", "Log your first brew", "primary")}
        ${ctx.palate}
      </section>`;
      root.querySelector('[data-j="start"]').onclick = () => ctx.start();
      return;
    }

    const beans = new Map(brews.map((b) => [normalize(b.bean), b.bean || t("No bean recorded")]));
    const beanOptions = [...beans].sort((a, b) => a[1].localeCompare(b[1]));
    const records = brews.map((b, index) => {
      const terms = [b.name, b.brewer, b.grind, ...b.tags];
      const search = [
        b.bean,
        b.notes,
        b.next,
        ...terms,
        b.dose + "g",
        b.water + "g",
        b.temp + "°C",
        b.temp + "C",
        pours(b),
        time(b.duration),
      ];
      if (ja) search.push(...terms.map(label), b.dose + "グラム", b.temp + "度", b.count + "投");
      if (zh) search.push(...terms.map(label), b.dose + "克", b.temp + "度", b.count + "段");
      return { index, date: new Date(b.date), bean: normalize(b.bean), search: normalize(search.join(" ")) };
    });

    root.innerHTML = `<section class="j-journal">
      <header class="j-head">
        <h1>${t("Journal")}</h1>
        ${brews.length > 1 ? button("compare", "compare", "Compare") : ""}
        ${ctx.exportAll ? button("exportAll", "download", "Export journal", "icon") : ""}
      </header>
      ${ctx.palate}
      <div class="j-tools">
        <label class="j-search">${icon("search")}<input type="text" autocomplete="off" role="searchbox" placeholder="${t("Search brews, notes, tags")}" aria-label="${t("Search journal")}"><button type="button" class="pc-clear" aria-label="${PourUI.t("Clear search", "清空搜索", "検索をクリア")}">${icon("close")}</button></label>
        ${PourUI.choice([["", t("All beans")], ...beanOptions.map(([, name], i) => [i, name])], "", `aria-label="${t("Filter by bean")}"`)}
        <button type="button" class="btn j-favorites" aria-pressed="false" aria-label="${t("Favorites, 4 stars or more")}" data-hint="${t("Favorites, 4 stars or more")}">${icon("star")} ${t("4+ stars")}</button>
      </div>
      <div class="j-list"></div>
      <pour-panel class="j-dialog" role="dialog" aria-modal="true" tabindex="-1" aria-labelledby="j-title" data-dismissible></pour-panel>
    </section>`;

    const journal = root.querySelector(".j-journal");
    const search = journal.querySelector("input");
    const filter = journal.querySelector(".pc-choice");
    const favorites = journal.querySelector(".j-favorites");
    const list = journal.querySelector(".j-list");
    const modal = journal.querySelector("pour-panel");
    let matches, limit;

    // A renamed bag or a language change can reorder the options. Store the name, not its index.
    search.value = state.query || "";
    const selected = beanOptions.findIndex(([name]) => name === state.bean);
    if (selected >= 0) PourUI.setValue(filter, selected);
    favorites.setAttribute("aria-pressed", String(!!state.starred));
    ctx.filterScene(beanOptions[filter.value]?.[0]);

    function entries(reset = true, initialLimit = 40) {
      if (reset) {
        const words = normalize(search.value).split(/\s+/);
        const starred = favorites.getAttribute("aria-pressed") === "true";
        const bean = beanOptions[filter.value]?.[0];
        Object.assign(state, { query: search.value, starred, bean });
        matches = records.filter(
          (r) =>
            (bean === undefined || bean === r.bean) &&
            (!starred || brews[r.index].rating >= 4) &&
            words.every((word) => r.search.includes(word)),
        );
        limit = initialLimit;
      }
      state.limit = limit;
      if (!matches.length) {
        list.innerHTML = `<div class="j-empty"><h2>${t("No matching brews")}</h2><button class="btn" type="button" data-j="clear">${t("Clear filters")}</button></div>`;
        return;
      }
      let group = "";
      const rows = matches.slice(0, limit).map(({ index, date }) => {
        const b = brews[index];
        const heading = month.format(date);
        const divider = heading !== group ? `<h2 class="j-month eyebrow">${heading}</h2>` : "";
        group = heading;
        const note = b.notes || b.tags.map(label).join(" · ");
        return `${divider}<div class="j-row" data-index="${index}">
          <button type="button" class="j-entry" aria-haspopup="dialog">
            <span class="j-date"><strong>${date.getDate()}</strong>${clock.format(date)}</span>
            <span class="j-summary">
              <strong>${esc(title(b))}</strong>
              <span>${esc(label(b.brewer))} · ${esc(b.dose)} g · ${esc(b.temp)} °C · ${esc(pours(b))}</span>
              ${note ? `<em>${esc(note)}</em>` : ""}
            </span>
            ${b.rating ? `<span class="j-rating" aria-label="${rating(b.rating)}">${icon("star")}${b.rating}</span>` : ""}
          </button>
          ${button("repeat", "repeat", "Repeat brew", "icon")}
        </div>`;
      });
      list.innerHTML =
        rows.join("") +
        (limit < matches.length
          ? `<button type="button" class="btn j-more" data-j="more">${t("Show more brews")}</button>`
          : "");
    }

    function show(contents) {
      modal.innerHTML = contents;
      modal.scrollTop = 0;
      if (!modal.open) modal.present();
      else modal.querySelector("button").focus();
    }

    function steps(stages) {
      if (!stages.length) return "";
      let scale = 0;
      return `<table class="j-table j-steps">
        <thead><tr><th>${t("Pour")}</th><th>${t("Start")}</th><th>${t("Add")}</th><th>${t("Scale")}</th></tr></thead>
        <tbody>${stages
          .map((stage, i) => {
            scale += stage.water;
            return `<tr><th scope="row">${esc(stage.name ? label(stage.name) : pourName(i + 1))}</th>
            <td>${time(stage.at)}</td><td>+${stage.water} g</td><td>${scale} g</td></tr>`;
          })
          .join("")}</tbody>
      </table>`;
    }

    function details(index) {
      const b = brews[index];
      const facts = [
        ["Dose", b.dose + " g"],
        [b.target || b.yieldMl ? "Water in" : "Water", b.water == null ? "—" : b.water + " g"],
        ["Ratio", ratio(b)],
        ["Temp", b.temp + " °C"],
        ["Grind", label(b.grind || "—")],
        ["Time", b.duration ? time(b.duration) : "—"],
      ];
      if (ml(b.target)) facts.push(["Target yield", ml(b.target)]);
      if (ml(b.yieldMl)) facts.push([b.method === "matsuya" ? "Concentrate" : "Coffee yield", ml(b.yieldMl)]);
      if (bypass(b)) facts.push(["Hot water added", bypass(b)]);
      show(`<header class="j-head">
          <span class="eyebrow">${stamp.format(records[index].date)}</span>
          ${button("close", "close", "Close", "icon")}
        </header>
        <h2 id="j-title">${esc(title(b))}</h2>
        <p class="j-method">${esc([b.bean && b.name !== b.brewer && label(b.name), label(b.brewer), pours(b)].filter(Boolean).join(" · "))}</p>
        <dl class="j-facts">${facts.map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        ${steps(b.stages)}
        ${
          b.rating || b.tags.length
            ? `<div class="j-taste">
          ${b.rating ? `<span class="j-rating" aria-label="${rating(b.rating)}">${icon("star").repeat(b.rating)}</span>` : ""}
          ${b.tags.map((tag) => `<span class="j-tag">${esc(label(tag))}</span>`).join("")}
        </div>`
            : ""
        }
        ${PourAtelier.singleProfile(b)}
        ${b.notes ? `<p class="j-note">${esc(b.notes)}</p>` : ""}
        ${b.next ? `<div class="j-next"><span class="eyebrow">${t("Next time")}</span><p class="j-note">${esc(b.next)}</p></div>` : ""}
        <footer class="j-actions">
          ${button("repeat", "repeat", "Repeat", "primary")}
          ${button("saveRecipe", "bookmark", "Save recipe")}
          ${brews.length > 1 ? button("compare", "compare", "Compare") : ""}
          <div class="j-manage">
            ${button("edit", "edit", "Edit brew", "icon")}
            ${ctx.share ? button("share", "share", "Attach to chat", "icon") : ""}
            ${button("remove", "trash", "Delete brew", "icon")}
          </div>
        </footer>`);
      modal.dataset.index = index;
    }

    function comparison(a, b) {
      const differences = [
        ["Recipe", label(a.name), label(b.name)],
        ["Dripper", label(a.brewer), label(b.brewer)],
        ["Dose", a.dose, b.dose, " g"],
        [a.target || b.target || a.yieldMl || b.yieldMl ? "Water in" : "Water", a.water, b.water, " g"],
        ["Ratio", ratio(a), ratio(b)],
        ["Target yield", ml(a.target), ml(b.target)],
        ["Coffee yield", a.method !== "matsuya" && ml(a.yieldMl), b.method !== "matsuya" && ml(b.yieldMl)],
        ["Concentrate", a.method === "matsuya" && ml(a.yieldMl), b.method === "matsuya" && ml(b.yieldMl)],
        ["Hot water added", bypass(a), bypass(b)],
        ["Temp", a.temp, b.temp, " °C"],
        ["Grind", label(a.grind), label(b.grind)],
        ["Time", time(a.duration), time(b.duration)],
        ["Pours", a.count, b.count],
      ];
      const stage = (s) =>
        s && [label(s.name), time(s.at) + " · +" + s.water + "\u00a0g"].filter(Boolean).join("\n");
      for (let i = 0; i < Math.max(a.stages.length, b.stages.length); i++) {
        differences.push([pourName(i + 1), stage(a.stages[i]), stage(b.stages[i])]);
      }
      differences.push(
        ["Rating", a.rating, b.rating, " / 5"],
        ["Taste", a.tags.map(label).join(", "), b.tags.map(label).join(", ")],
        ["Notes", a.notes, b.notes],
        ["Next time", a.next, b.next],
      );
      return differences
        .filter(([, left, right]) => left || right)
        .map(([name, left, right, unit = ""]) => {
          const changed = (left || "") !== (right || "");
          const cell = (value) => `<td>${value ? esc(value + unit) : "—"}</td>`;
          return `<tr class="${changed ? "j-change" : ""}"><th scope="row">${t(name)}${changed ? `<span class="sr-only">${ja ? "変更あり" : zh ? "有变化" : " changed"}</span>` : ""}</th>${cell(left)}${cell(right)}</tr>`;
        })
        .join("");
    }

    function compare(from) {
      const current = from ?? matches[0]?.index ?? 0;
      const other =
        records.find((r) => r.index > current && sameBean(brews[current], brews[r.index])) ??
        records.find((r) => r.index !== current && sameBean(brews[current], brews[r.index])) ??
        matches.find((r) => r.index !== current) ??
        records[current === 0 ? 1 : 0];
      const options = records.map(({ index, date }) => [
        index,
        `${title(brews[index])} · ${stamp.format(date)} · #${records.length - index}`,
      ]);
      const picker = (label) =>
        `<div class="j-picker">${PourUI.choice(options, "", `aria-label="${t(label)}"`)}</div>`;
      show(`<header class="j-head">
          ${from != null ? button("back", "back", "Back to brew", "icon") : ""}
          <h2 id="j-title">${t("Compare brews")}</h2>
          ${button("close", "close", "Close", "icon")}
        </header>
        <div class="j-pickers">${picker("First brew")}${picker("Second brew")}</div>
        <div id="p-charts"></div><table class="j-table j-diff"><thead><tr><th>${t("Setting")}</th><th>${t("First")}</th><th>${t("Second")}</th></tr></thead><tbody></tbody></table>`);
      const pair = [Math.max(current, other.index), Math.min(current, other.index)];
      const selects = modal.querySelectorAll(".pc-choice");
      function refresh() {
        selects.forEach((select, n) => {
          const i = pair[n];
          PourUI.setValue(select, i);
        });
        modal.querySelector("#p-charts").innerHTML = PourAtelier.charts(pair.map((i) => brews[i]));
        modal.querySelector("tbody").innerHTML = comparison(brews[pair[0]], brews[pair[1]]);
      }
      selects.forEach((select, n) => {
        select.onchange = () => {
          const next = Number(select.value);
          if (next === pair[1 - n]) pair[1 - n] = pair[n];
          pair[n] = next;
          refresh();
        };
      });
      refresh();
    }

    search.oninput = () => entries();
    filter.onchange = () => {
      ctx.filterScene(beanOptions[filter.value]?.[0]);
      entries();
    };
    favorites.onclick = () => {
      favorites.setAttribute("aria-pressed", favorites.getAttribute("aria-pressed") !== "true");
      entries();
    };
    journal.onclick = (event) => {
      const target = event.target.closest("button");
      if (!target) return;
      const action = target.dataset.j;
      const index = Number(target.closest("[data-index]")?.dataset.index);
      if (target.matches(".j-entry") || action === "back") details(index);
      else if (action === "compare") compare(Number.isInteger(index) ? index : null);
      else if (action === "close") modal.close();
      else if (action === "clear") {
        search.value = "";
        PourUI.setValue(filter, "");
        favorites.setAttribute("aria-pressed", "false");
        filter.onchange();
        search.focus();
      } else if (action === "more") {
        const oldLimit = limit;
        limit += 40;
        entries(false);
        list.querySelectorAll(".j-entry")[oldLimit]?.focus();
      } else if (action === "exportAll") ctx.exportAll();
      else if (action && brews[index]) {
        modal.close();
        ctx[action](brews[index]);
      }
    };
    entries(true, state.limit || 40);
    if (state.returnTo) {
      const position = matches.findIndex((r) => brews[r.index].id === state.returnTo);
      delete state.returnTo;
      if (position < 0) return;
      if (position >= limit) {
        limit = Math.ceil((position + 1) / 40) * 40;
        entries(false);
      }
      const entry = list.querySelectorAll(".j-entry")[position];
      requestAnimationFrame(() => {
        if (!entry.isConnected) return;
        entry.focus({ preventScroll: true });
        if (entry.getBoundingClientRect().bottom > innerHeight - 88)
          entry.scrollIntoView({ block: "center" });
      });
    }
  }

  window.PourJournal = { render };
})();
