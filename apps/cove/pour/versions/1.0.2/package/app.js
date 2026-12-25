"use strict";

(() => {
  const { t, icon, print, esc, btn, ib, copy, ratio, label, uid } = PourUI;
  const { presets, fmtTime, spreadStages } = PourCore;
  const store = PourStore;
  const { observed, profile } = PourMethods;
  const view = PourMethodView;
  let guideState = {};
  let journalState = {};
  const main = document.querySelector("#main"),
    header = document.querySelector("#header");
  const modal = document.querySelector("#modal"),
    toast = document.querySelector("#toast");
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  const db = { beans: [], brews: [], recipes: [] };
  const settings = {
    id: "preferences",
    theme: "auto",
    taste: "balanced",
    learning: true,
    followTaste: true,
    lang: navigator.language.startsWith("ja") ? "ja" : navigator.language.startsWith("zh") ? "zh" : "en",
  };
  const isZh = () => settings.lang === "zh";
  const { normalize: beanKey, resolveBag } = PourBeans;
  const recipeCopy = (r) => {
    const result = { ...copy(r), rating: 0, tags: [], notes: "", next: "", bean: "", beanId: "" };
    delete result.yieldMl;
    delete result.bypassMl;
    delete result.personal;
    for (const key of [
      "tasteProfile",
      "impression",
      "remindAt",
      "sessionKey",
      "trial",
      "kit",
      "date",
      "cost",
      "originSnapshot",
    ])
      delete result[key];
    return result;
  };
  const title = (r) => esc(label(r.name));
  const dataId = (id) => `data-id="${esc(id)}"`;
  const pours = (n) => t(n === 1 ? "1 pour" : n + " pours", n + " 段", n + "投");
  const isDark = () =>
    settings.theme === "dark" ||
    (settings.theme === "auto" &&
      (document.documentElement.dataset.coveTheme
        ? document.documentElement.dataset.coveTheme === "dark"
        : scheme.matches));
  let match = { from: "brew", beanId: "", index: 0 };
  let current = copy(presets[0]),
    page = "brew",
    added = false,
    timer = null,
    messageTimeout;
  const P = PourAtelier;
  Object.assign(P, {
    db,
    settings,
    main,
    modal,
    show,
    notify,
    savePreferences,
    put,
    navigate,
    editor,
    repeat,
    render,
    renderBrew,
    renderTimer,
    begin,
    finish,
    elapsed,
    saveRecipe,
    beanContext,
    palate,
    requestRefresh,
    recipeCopy,
    current: () => current,
    clock: () => timer,
    page: () => page,
    use(r) {
      current = copy(r);
      modal.close();
      navigate("brew");
    },
    resume(value) {
      current = copy(value.recipe);
      timer = { ...value, step: null, handle: setInterval(tick, 200) };
      modal.close();
      navigate("brew");
    },
    explore(roast) {
      match = { from: "brew", beanId: "", name: "", index: 0, roast };
      modal.close();
      navigate("recommend");
    },
    lookup(q) {
      guideState = { q };
      modal.close();
      navigate("learn");
    },
  });
  let undo = null,
    revision = 0,
    savingPreferences = 0,
    pending = false,
    refreshing = false;

  function notify(text, restore = null) {
    undo = restore;
    toast.innerHTML = `<span>${esc(text)}</span>${restore ? btn("undo", t("Undo", "撤销"), "plain small") : ""}`;
    toast.hidden = false;
    clearTimeout(messageTimeout);
    messageTimeout = setTimeout(
      () => {
        toast.hidden = true;
        undo = null;
      },
      restore ? 10000 : 4400,
    );
  }
  function show(heading, content) {
    if (modal.open) modal.close();
    modal.innerHTML = `<div class="dialog-header row"><h2 id="modal-title">${esc(heading)}</h2>${ib("cancel", "close", t("Close", "关闭"), "", "plain")}</div>${content}`;
    modal.present();
    modal.scrollTop = 0;
    return modal;
  }
  function ask(heading, body, confirm, run) {
    show(
      heading,
      `<div class="form-body"><p>${esc(body)}</p><p role="alert" class="warning" hidden></p></div>
      <div class="form-actions row">${btn("cancel", t("Cancel", "取消"), "plain")}${btn("confirm", confirm, "danger")}</div>`,
    );
    modal.querySelector("[data-act=confirm]").onclick = async (e) => {
      e.currentTarget.disabled = true;
      try {
        await run();
        modal.close();
      } catch (err) {
        modal.querySelector("[data-act=confirm]").disabled = false;
        const p = modal.querySelector(".warning");
        p.textContent = err.message;
        p.hidden = false;
      }
    };
  }
  async function readJournal() {
    return Object.fromEntries(await Promise.all(Object.keys(db).map(async (k) => [k, await store.all(k)])));
  }
  function busy() {
    return timer || savingPreferences || document.querySelector("pour-panel[open]");
  }
  async function load() {
    const version = revision;
    const [data, preferences] = await Promise.all([readJournal(), store.all("settings")]);
    if (version !== revision || busy() || pending) {
      pending = true;
      return;
    }
    const prefs = preferences.find((s) => s.id === "preferences");
    if (prefs) {
      if (prefs.scenery == null) delete settings.scenery;
      Object.assign(settings, prefs);
      if (prefs.followTaste == null && prefs.taste) settings.followTaste = prefs.taste === "balanced";
    }
    Object.assign(db, data);
    P.sync(preferences);
    const linked = current.beanId && db.beans.find((b) => b.id === current.beanId);
    if (linked) current.bean = linked.name;
  }
  // A focus change can happen while timing, editing, or awaiting a previous read.
  // Keep the refresh pending until the view can safely be replaced.
  async function refresh() {
    if (refreshing || !pending || busy()) return;
    refreshing = true;
    try {
      while (pending && !busy()) {
        pending = false;
        const previous = JSON.stringify([db, settings, P.snapshot]);
        await load();
        if (!pending && previous !== JSON.stringify([db, settings, P.snapshot])) render();
      }
    } catch (err) {
      notify(err.message);
    } finally {
      refreshing = false;
    }
  }
  function requestRefresh() {
    if (!header.firstChild) return;
    pending = true;
    refresh();
  }
  async function write(operation) {
    try {
      await operation;
    } catch (err) {
      if (err.name === "PourConflict") requestRefresh();
      throw err;
    }
    revision++;
  }
  async function savePreferences(changes, immediate = false) {
    const previous = { ...settings };
    savingPreferences++;
    try {
      if (immediate) {
        Object.assign(settings, changes);
        render();
      }
      await write(store.put("settings", { id: settings.id, ...changes }));
      if (!immediate) Object.assign(settings, changes);
    } catch (err) {
      if (immediate) {
        for (const key of Object.keys(changes)) {
          if (settings[key] === changes[key]) settings[key] = previous[key];
        }
        render();
      }
      throw err;
    } finally {
      savingPreferences--;
      refresh();
    }
  }
  async function put(k, item, expected = null) {
    await write(store.put(k, item, expected));
    db[k] = [item, ...db[k].filter((b) => b.id !== item.id)].sort(
      (a, b) => Date.parse(b.date) - Date.parse(a.date),
    );
  }
  function remove(k, item) {
    const text = {
      brews: t("Delete brew?", "删除冲煮记录？"),
      beans: t("Remove beans?", "移除咖啡豆？"),
      recipes: t("Delete recipe?", "删除配方？"),
    };
    ask(
      text[k],
      (item.bean || label(item.name)) +
        " · " +
        (k === "brews"
          ? t("This entry will leave your journal.", "这条记录将从日记中删除。")
          : t("Past brews will stay in your journal.", "历史冲煮记录会保留。")),
      t("Delete", "删除"),
      async () => {
        await write(store.remove(k, item.id, item));
        db[k] = db[k].filter((b) => b.id !== item.id);
        if (k === "beans" && current.beanId === item.id) Object.assign(current, { bean: "", beanId: "" });
        render();
        notify(t("Removed", "已移除"), async () => {
          await put(k, item);
          render();
          notify(t("Restored", "已恢复"));
        });
      },
    );
  }
  function theme() {
    document.documentElement.dataset.appearance = isDark() ? "dark" : "light";
    document.documentElement.lang = isZh() ? "zh-CN" : settings.lang === "ja" ? "ja-JP" : "en";
    document.title = t("Pour · Coffee journal", "Pour · 手冲日记");
  }
  function topbar() {
    header.hidden = Boolean(timer);
    const tabs = [
      ["brew", "dripper", t("Brew", "冲煮")],
      ["recipes", "recipes", t("Recipes", "配方")],
      ["journal", "book", t("Journal", "日记")],
      ["beans", "bean", t("Beans", "豆仓")],
      ["learn", "leaf", t("Learn", "知识")],
    ];
    header.innerHTML = `<div class="shell top">
      <button class="logo" data-act="brew" aria-label="Pour">${print.logo}Pour</button>
      <nav aria-label="${t("Main", "导航")}">${tabs.map(([id, symbol, text]) => btn(id, text, "plain nav-item", symbol, id === (page === "recommend" ? match.from : page) ? 'aria-current="page"' : "")).join("")}</nav>
      <div class="row tools">
        ${btn("locale", t("EN", "中", "JA"), "plain lang", "", `aria-label="${t("Language", "语言", "言語")}" data-hint="English · 简体中文 · 日本語" aria-haspopup="dialog"`)}
        ${ib("theme", isDark() ? "sun" : "moon", isDark() ? t("Light mode", "浅色模式") : t("Dark mode", "深色模式"), "", "plain")}
        ${btn("quick", t("Quick log", "快速记录"), "quick", "plus")}
      </div></div>`;
  }
  function palate() {
    const data = settings.learning ? PourPalate.learn(db.brews, db.beans) : PourPalate.learn([]);
    return { ...data, enabled: settings.learning, automatic: settings.followTaste };
  }
  function showPalate() {
    PourPalateView.open(show, palate());
  }
  function matchBag() {
    if (match.beanId) return db.beans.find((b) => b.id === match.beanId);
    return { id: "", name: match.name || "", roast: match.roast || "" };
  }
  function render() {
    // A bag may have been removed in another window while this view was open.
    if (page === "recommend" && !matchBag()) page = "beans";
    theme();
    topbar();
    if (timer) {
      renderTimer();
      return;
    }
    if (page === "journal" || page === "recipes") document.body.dataset.scene = "coffee";
    if (page === "brew") renderBrew();
    if (page === "journal")
      PourJournal.render(main, {
        state: journalState,
        brews: db.brews,
        filterScene: (name) => {
          const bag = name && resolveBag(db.beans, name);
          document.body.dataset.scene = PourRecommend.originScene(bag?.origin);
        },
        palate: PourPalateView.link(palate(), true),
        icon,
        esc,
        label,
        zh: isZh(),
        start: () => editor("quick"),
        edit: (r) => editor("edit", r),
        remove: (r) => remove("brews", r),
        repeat,
        saveRecipe,
        share: store.canAttach()
          ? async (r) => {
              try {
                await store.attach({ ...r, lang: settings.lang });
                notify(t("Added to the chat draft", "已添加到聊天草稿"));
              } catch (err) {
                notify(err.message);
              }
            }
          : null,
        exportAll: store.canExport()
          ? async () => {
              try {
                await store.exportText(
                  "pour-journal.json",
                  JSON.stringify(
                    { format: "pour/1", ...(await readJournal()) },
                    (key, value) => (key === "photo" ? undefined : value),
                    2,
                  ),
                );
                notify(t("Export started", "正在导出"));
              } catch (err) {
                notify(err.message);
              }
            }
          : null,
      });
    if (page === "recipes") recipes();
    if (page === "beans") PourBeans.render(main, beanContext());
    if (page === "learn") {
      if (guideState.bag) guideState.bag = db.beans.find((bag) => bag.id === guideState.bag.id);
      PourGuide.render(main, guideState);
    }
    if (page === "recommend") {
      if (!undo) toast.hidden = true;
      const bag = matchBag(),
        info = palate();
      match.taste = (info.automatic && info.favorite) || settings.taste;
      match.suggest = (adjustment) => PourRecommend.suggest(bag, match.taste, info, adjustment);
      match.choices = match.suggest(match.adjustment);
      if (match.restore) {
        match.index = Math.max(
          0,
          match.choices.findIndex((row) => row.recipe.id === match.restore),
        );
        delete match.restore;
      }
      PourRecommendView.render(main, db, match, bag, info, (id) => {
        match.beanId = id;
        match.index = 0;
        match.adjustment = null;
        render();
        main.querySelector("#match-bag").focus({ preventScroll: true });
      });
    }
    P.decorate(page);
  }
  function navigate(tab) {
    page = tab;
    render();
    window.scrollTo(0, 0);
  }
  function repeat(item) {
    const linked = PourCore.bagLookup(db.beans)(item) || resolveBag(db.beans, item.bean, item.beanId);
    current = { ...recipeCopy(item), bean: linked?.name || item.bean, beanId: linked?.id || "" };
    navigate("brew");
  }
  function editor(mode, source = current, focus = "", hint = "") {
    PourEditor.open({
      source,
      mode,
      beans: beanOptions(),
      focus,
      hint,
      show,
      previous: db.brews[0],
      repeat: (brew) => editor("log", brew),
      submit: async (d) => {
        if (mode === "plan") {
          if (current.brewer !== d.brewer || current.count !== d.count) d.description = "";
          current = d;
          modal.close();
          render();
          return;
        }
        const fresh = mode !== "edit";
        if (fresh) d.id = timer?.sessionKey || uid();
        P.enrich(d, fresh);
        await put("brews", d, fresh ? null : source);
        P.afterSave(d);
        if (fresh) journalState = {};
        else journalState.returnTo = d.id;
        modal.close();
        // Keep the original guide after an interrupted brew. Its actual measurements belong in the journal.
        const interrupted = timer && source.water == null && !observed(source);
        if (timer) endTimer();
        if (fresh && !interrupted) current = { ...recipeCopy(d), bean: d.bean, beanId: d.beanId };
        navigate("journal");
        notify(fresh ? t("Brew saved", "已保存到冲煮日记") : t("Brew updated", "记录已更新"));
      },
    });
  }

  function beanOptions() {
    const map = new Map(db.beans.map((b) => [beanKey(b.name), b]));
    db.brews.forEach((b) => {
      const key = beanKey(b.bean);
      if (key && !map.has(key)) map.set(key, { id: "", name: b.bean });
    });
    return [...map.values()];
  }
  function useBean(b) {
    current.bean = b?.name || "";
    current.beanId = b?.id || "";
    modal.close();
    navigate("brew");
  }
  function beanContext(destination = "beans") {
    const original = db.beans;
    return {
      ...db,
      show,
      repeat,
      use: useBean,
      remove: (b) => remove("beans", b),
      save: async (b) => {
        await put("beans", b, original.find((item) => item.id === b.id) || null);
        if (current.beanId === b.id) current.bean = b.name;
        if (destination === "recommend") {
          modal.close();
          if (!match.beanId && match.from === "brew") Object.assign(current, { bean: b.name, beanId: b.id });
          match.beanId = b.id;
          match.index = 0;
          match.adjustment = null;
          navigate("recommend");
          return;
        }
        if (destination === "brew") useBean(b);
        else {
          modal.close();
          navigate("beans");
        }
        notify(t("Beans saved", "已保存咖啡豆"));
      },
    };
  }
  function chooseBean() {
    const options = beanOptions();
    show(
      t("Choose beans", "选择咖啡豆"),
      `<div class="form-body bean-picker">
      <label class="field"><span>${t("Bean or blend name", "咖啡豆或拼配名称")}</span><div class="row">
        <input autocomplete="off" id="bean-text" maxlength="100" placeholder="${t("e.g. Yirgacheffe", "例如 耶加雪菲")}" value="${esc(current.bean)}">${btn("choose", t("Use", "使用"), "primary")}</div></label>
      ${options.map((b, i) => btn("pick-bean", b.name, "plain", "bean", `data-index="${i}"`)).join("")}
      ${current.bean ? btn("clear-bean", t("No beans selected", "不选择咖啡豆"), "plain", "close") : ""}
      ${btn("new-bag", t("Add a bag with details", "新建咖啡豆档案"), "", "plus")}
      </div>`,
    );
    const input = modal.querySelector("input");
    const choose = () => {
      const name = input.value.trim();
      useBean(resolveBag(db.beans, name) || { name });
    };
    modal.querySelector("[data-act=choose]").onclick = choose;
    input.onkeydown = (e) => {
      if (e.key === "Enter" && !e.isComposing) choose();
    };
    modal
      .querySelectorAll("[data-index]")
      .forEach((b) => (b.onclick = () => useBean(options[b.dataset.index])));
    input.focus();
    input.select();
  }
  function saveRecipe(source) {
    const currentName = source.bean
      ? source.bean + " · " + (profile(source) ? label(source.name) : source.brewer)
      : label(source.name);
    show(
      t("Save recipe", "保存配方"),
      `<div class="form-body">
      ${PourEditor.field(t("Recipe name", "配方名称"), PourEditor.text("name", currentName.slice(0, 100)))}
      ${PourEditor.field(t("Instructions", "冲煮提示"), `<textarea name="description" maxlength="400" rows="3">${esc(label(source.description))}</textarea>`)}
      <p class="warning" role="alert" hidden></p></div>
      <div class="row form-actions">${btn("cancel", t("Cancel", "取消"), "plain")}${btn("commit-recipe", t("Save recipe", "保存配方"), "primary", "bookmark")}</div>`,
    );
    const name = modal.querySelector("input"),
      button = modal.querySelector("[data-act=commit-recipe]");
    name.focus();
    name.select();
    name.onkeydown = (e) => {
      if (e.key === "Enter" && !e.isComposing) button.click();
    };
    button.onclick = async () => {
      button.disabled = true;
      try {
        if (!name.value.trim()) throw Error(t("Give this recipe a name.", "请为配方命名。"));
        const r = {
          ...recipeCopy(source),
          id: uid(),
          name: name.value.trim() === label(source.name) ? source.name : name.value.trim(),
          date: new Date().toISOString(),
          description:
            modal.querySelector("textarea").value.trim() === label(source.description)
              ? source.description
              : modal.querySelector("textarea").value.trim(),
        };
        await put("recipes", r);
        if (source === current) current = { ...r, bean: source.bean, beanId: source.beanId };
        modal.close();
        render();
        notify(t("Saved in Recipes", "配方已保存"));
      } catch (err) {
        const p = modal.querySelector(".warning");
        p.textContent = err.message;
        p.hidden = false;
        button.disabled = false;
      }
    };
  }

  function recipes() {
    const group = (list, custom) =>
      `<div class="recipe-list">${list
        .map(
          (r, i) => `<article class="recipe-row">
      <button data-act="select-recipe" ${dataId(r.id)}>
        <div class="gear-stamp tone-${i % 3}">${gearDrawing(r.brewer)}</div>
        <div><span class="eyebrow">${esc(label(r.brewer))} · ${observed(r) ? t("By eye", "看出液") : fmtTime(r.duration)}</span>
        <h3>${title(r)}</h3><span>${view.card(r)}</span></div>
        ${icon("arrow-right")}</button>
      ${custom ? ib("remove-recipe", "trash", t("Delete recipe", "删除配方"), dataId(r.id), "plain") : ""}</article>`,
        )
        .join("")}</div>`;
    main.innerHTML = `<section class="library">
      <div class="row"><h1>${t("Recipes", "配方")}</h1>${btn("save-recipe", t("Save current", "保存当前配方"), "", "bookmark")}</div>
      ${db.recipes.length ? `<h2>${t("My recipes", "我的配方")}</h2>${group(db.recipes, true)}` : ""}
      <h2>${t("Japanese hand drip", "日式手冲")}</h2>
      <div class="row method-caption"><p>${t("Watch the coffee in the server and advance each step yourself.", "看下壶出液和粉床变化，手动进入下一步。")}</p>${btn("learn", t("Coffee guide", "咖啡图鉴"), "plain small", "leaf")}</div>
      ${group(PourMethods.recipes.filter(observed), false)}
      <h2>${t("Championship methods", "冠军冲法")}</h2>
      ${group(
        PourMethods.recipes.filter((r) => !observed(r)),
        false,
      )}
      <h2>${t("Brew guides", "精选冲煮指南")}</h2>${group(presets, false)}
    </section>`;
  }
  function gearDrawing(brewer) {
    const paths = {
      KONO: "M7 11h48L37 41H26ZM12 41h40M23 28l6 11m0-11 2 11m5-11-3 11m10-11-7 11M50 20q10 1 9-6-1-3-5-1M32 47v4",
      Matsuya: "M8 12h48M10 12l15 30h14l15-30M15 17h34M17 24h30M21 32h22M13 42h38M32 48v3",
      Chemex: "M15 8h34L39 26l11 21q4 8-4 9H18q-8-1-4-9l11-21zM22 25h20v5H22zM19 39h26M24 12l5 9m4-9v9",
      "Kalita Wave":
        "M10 12h44l-9 28H19ZM12 18h40M14 24h36M16 30h32M18 36h28M14 41h36M49 25q13 1 8-11-2-2-4-1M32 48v3",
      "Flat-bottom":
        "M10 12h44l-9 28H19ZM12 19h40M20 23l3 13m4-13 1 13m16-13-3 13m-4-13-1 13M14 41h36M32 48v3",
      Origami:
        "M6 15l5-4 5 4 5-4 5 4 6-4 6 4 5-4 5 4 5-4 5 4-21 26H27ZM16 15l13 25m-3-25 5 25m7-25-5 25m15-25L35 40M13 42h38M32 48v3",
    };
    return `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[brewer] || "M7 12h48L37 40H26ZM13 41h37M50 21q12 4 9-6-2-3-5-1M17 17l11 18m0-18 3 18m9-18-6 18M32 48v3"}"/></svg>`;
  }
  function instruction(r, i) {
    if (profile(r)) return view.instruction(r, i);
    if (i === 0 && r.count > 1) return t("Wet the grounds evenly.", "均匀打湿所有咖啡粉。");
    if (i === r.count - 1) return t("Finish gently and let it drain.", "轻柔收尾，等待滴滤完成。");
    return t("Pour in slow, steady circles.", "保持稳定水流，缓慢绕圈。");
  }
  function timeline(r, live = false) {
    let sum = 0;
    if (!r.stages.length) return "";
    const legend = live
      ? `<div class="pour-legend" aria-hidden="true"><span>${t("Start", "开始")}</span><span>${t("Add", "本段加水")}</span><span>${t("Scale", "秤上累计")}</span></div>`
      : "";
    return `${legend}<ol class="timeline">${r.stages
      .map((s, i) => {
        sum += s.water;
        return `<li class="stage" data-step="${i}">
        <span class="step-no">${i + 1}</span>
        <time>${fmtTime(s.at)}</time>
        <div class="step-body"><b>${esc(label(s.name))}</b>${live ? "" : `<p>${instruction(r, i)}</p>`}</div>
        ${live ? `<span class="pour-delta"><span class="sr-only">${t("Add ", "本段加水 ")}</span>+${s.water} g</span><span class="sr-only">${t("Scale ", "秤上累计 ")}</span>` : ""}
        <strong>${added && !live ? "+" + s.water : sum}<small> g</small></strong>
      </li>`;
      })
      .join("")}</ol>`;
  }
  function help() {
    const r = current;
    const steps = [
      [
        t("Set up your dripper", "准备滤杯"),
        t(
          "Place a filter in your " +
            label(r.brewer) +
            ". Rinse the paper with hot water, then empty the server.",
          "在 " + label(r.brewer) + " 中放好滤纸，用热水润湿，再倒掉分享壶里的水。",
          label(r.brewer) + " にペーパーをセットし、湯通ししてサーバーのお湯を捨てます。",
        ),
      ],
      [
        t("Weigh and grind", "称量与研磨"),
        t(
          "Use " +
            r.dose +
            " g of coffee" +
            (r.grind ? " (" + r.grind + ")" : "") +
            ". Level the grounds. Set everything on the scale and press tare.",
          "称取 " +
            r.dose +
            " g 咖啡豆" +
            (r.grind ? "，研磨度为「" + label(r.grind) + "」" : "") +
            "。倒入滤杯，轻拍铺平，放在秤上归零。",
          "粉を" +
            r.dose +
            "g用意し" +
            (r.grind ? "（" + label(r.grind) + "）" : "") +
            "、平らにならしてスケールをゼロにします。",
        ),
      ],
      [
        t("Start the timer with the first pour", "边注水边开始计时"),
        t(
          "Use " +
            r.temp +
            " °C water. Each time marks when to start pouring. The first pour wets the coffee so it can release gas. This is the bloom.",
          "水温设为 " +
            r.temp +
            " °C。每个时间点代表开始注水的时刻。第一段先让咖啡粉均匀吸水、释放气体，这就是闷蒸。",
          r.temp +
            "℃のお湯を用意します。時刻は各投を始める目安です。まず粉を湿らせ、ガスを逃がすために蒸らします。",
        ),
      ],
      [
        t("Read the scale", "看懂秤上的数字"),
        t(
          "Leave the scale on. “Scale” is the running total. “Per pour” shows only the water you add in that step. Stop at " +
            r.water +
            " g and let the coffee drain.",
          "全程不用再归零。「累计」是秤上应该显示的总克数，「每段」是单次加水量。注到 " +
            r.water +
            " g 后等待滴滤完成。",
          "スケールはゼロに戻さず、累計または各回の湯量を確認します。" +
            r.water +
            "gで注ぎ終え、お湯が落ちるのを待ちます。",
        ),
      ],
      [
        t("Taste and adjust", "品尝并微调"),
        t(
          "Rate the cup and note one thing to try next time. Repeating the brew with one change makes the difference easier to taste.",
          "记下感受和下次想尝试的调整。复刻时一次只改变一个参数，更容易喝出差别。",
        ),
      ],
    ];
    show(
      t("Your first pour-over", "第一次手冲"),
      `<ol class="form-body help-steps">${steps.map(([name, text], i) => `<li><span class="step-no">${i + 1}</span><div><b>${name}</b><p>${esc(text)}</p></div></li>`).join("")}</ol><div class="form-actions">${btn("cancel", t("Back to the recipe", "返回配方"), "primary", "check")}</div>`,
    );
  }
  function renderBrew() {
    const r = current;
    const manual = observed(r);
    const bag = resolveBag(db.beans, r.bean, r.beanId);
    document.body.dataset.scene = view.scene(r, bag);
    const lookup = PourCore.bagLookup(db.beans);
    const last = db.brews.find((b) =>
      bag ? lookup(b) === bag : !b.beanId && !lookup(b) && b.bean && beanKey(b.bean) === beanKey(r.bean),
    );
    const metric = (
      key,
      name,
      glyph,
      value,
      unit,
    ) => `<button class="metric" data-act="adjust" data-field="${key}">
      <span>${icon(glyph)}${name}</span><strong>${value}<small> ${unit}</small></strong></button>`;
    const saved = db.recipes.some(
      (s) =>
        s.id === r.id &&
        ["dose", "water", "grind", "brewer", "temp", "duration", "count", "stages", "target", "method"].every(
          (k) => JSON.stringify(s[k]) === JSON.stringify(r[k]),
        ),
    );
    main.innerHTML = `<section class="station">
      <div class="story">
        <div class="story-info">
          <div class="eyebrow">${icon("dripper")}${esc(label(r.brewer))} <span>·</span> ${manual ? t("Manual steps", "手动分步") : pours(r.count)}</div>
          <div class="row recipe-title">
            <h1><button data-act="recipes">${title(r)} ${icon("chevron-down")}</button></h1>
            ${ib("save-recipe", "bookmark", t("Save recipe", "保存配方"), "", "plain" + (saved ? " saved" : ""))}
          </div>
          <p>${esc(label(r.description) || t("Rinse the filter, add the grounds and zero your scale.", "润湿滤纸，倒入咖啡粉，电子秤归零。"))}</p>
          ${
            profile(r)
              ? `<div class="method-links">${btn("method-info", t("Method & sources", "手法与出处"), "plain prep", "book")}
          ${r.method === "kasuya" ? btn("tune", view.taste(r), "small primary", "adjust") : ""}</div>`
              : btn("help", t("First brew? Start here", "第一次手冲指南"), "plain prep", "light")
          }
          <div class="bean-bar">
          <button data-act="choose-bean" class="bean-line">${icon("bean")}<span>${esc(r.bean || t("Choose beans", "选择咖啡豆"))}</span>${icon("chevron-down")}</button>
            ${btn("recommend", t("Find a recipe", "风味推荐"), "plain find-recipe", "fan")}
          </div>
          ${last?.next ? `<p class="reminder">${icon("light")}${esc(last.next)}</p>` : ""}
        </div>
      </div>
      <div class="plan">
        <div class="row"><h2>${print.fan}${t("Brew setup", "冲煮参数")}</h2>${btn("adjust", t("Adjust", "调整"), "small", "adjust")}</div>
        <div class="metrics">${metric("dose", t("Coffee", "粉量"), "bean", r.dose, "g")}${manual ? metric("target", view.targetName(r), "droplet", view.target(r), "mL") : metric("water", t("Water", "水量"), "droplet", r.water, "g")}${metric("temp", t("Water temp", "水温"), "thermometer", r.temp, "°C")}</div>
        <div class="sub-metrics">
          ${manual ? btn("method-info", t("Server volume", "看下壶刻度"), "plain small", "scale") : `<button data-act="adjust" data-field="water">${icon("scale")} 1:${ratio(r)}</button>`}
          <button data-act="adjust" data-field="grind">${icon("grind")} ${esc(label(r.grind) || t("Set grind", "设置研磨度"))}</button>
          ${manual ? btn("method-info", profile(r).duration ? fmtTime(profile(r).duration) + t(" guide", " 参考") : t("Count up", "正计时"), "plain small", "timer") : `<button data-act="adjust" data-field="duration">${icon("timer")} ${fmtTime(r.duration)}</button>`}
        </div>
        <div class="schedule">
          <div class="row"><h2>${print.tide}${manual ? t("Technique", "手法步骤") : t("Pour guide", "注水步骤")}</h2>
            ${
              !manual && r.stages.length
                ? `<div class="switch" role="group" aria-label="${t("Water display", "水量显示")}">
            ${btn("scale", t("Scale", "累计"), "", "", 'aria-pressed="' + !added + '"')}${btn("added", t("Per pour", "每段"), "", "", 'aria-pressed="' + added + '"')}</div>`
                : ""
            }
          </div>
          ${manual ? view.cues(r) : r.stages.length ? timeline(r) : `<div class="no-stages"><p>${t("Only the pour count was saved. Add times and water for guidance.", "仅记录了段数，添加每段时间和水量即可使用引导。")}</p>${btn("generate", t("Suggest a schedule", "生成注水方案"), "small", "plus")}</div>`}
        </div>
        ${P.voiceSetup()}
        <div class="brew-actions">
          ${btn("start", t("Start brewing", "开始冲煮"), "primary big", "play")}
          ${btn("log", t("Log brew", "记录这杯"), "big", "edit")}
        </div>
        ${db.brews[0] ? `<div class="recent row"><div><span class="eyebrow">${t("Last brew", "上次冲煮")}</span><p>${esc(db.brews[0].bean || label(db.brews[0].name))} · ${db.brews[0].dose} g · ${db.brews[0].temp} °C</p></div>${btn("repeat", t("Repeat", "再冲一杯"), "small", "repeat")}</div>` : ""}
      </div>
    </section>`;
    P.home();
    P.bindVoice();
  }

  // Timing uses elapsed wall time, so delayed ticks do not move pour boundaries.
  function elapsed() {
    return Math.floor((timer.ms + (timer.since === null ? 0 : Math.max(0, Date.now() - timer.since))) / 1000);
  }
  function begin() {
    if (timer || !P.mayStart()) return;
    timer = {
      sessionKey: uid(),
      phase: 0,
      phaseStart: [0],
      ms: 0,
      since: Date.now(),
      handle: setInterval(tick, 200),
    };
    P.checkpoint();
    render();
    window.scrollTo(0, 0);
  }
  function pause() {
    if (timer.since !== null) {
      timer.ms += Math.max(0, Date.now() - timer.since);
      timer.since = null;
      P.silence?.();
    } else timer.since = Date.now();
    P.checkpoint();
    renderTimer();
    main.querySelector('[data-act="pause"]').focus({ preventScroll: true });
  }
  function endTimer() {
    P.stop();
    clearInterval(timer.handle);
    timer = null;
  }
  function finish() {
    const duration = elapsed();
    if (timer.since !== null) pause();
    const d = copy(current);
    const validTime = duration >= 10 && duration <= 3600;
    if (observed(d)) {
      // A new session has no measured kettle input or pulse times yet.
      d.duration = validTime ? duration : null;
      d.water = null;
      d.stages = [];
      d.count = profile(d).count ?? null;
      editor(
        "log",
        d,
        "",
        validTime ? "" : t("Check the elapsed time before saving.", "请核对冲煮总用时再保存。"),
      );
      return;
    }
    d.duration = validTime ? duration : null;
    if (!validTime || d.stages.at(-1)?.at >= duration) {
      d.stages = [];
      d.water = null;
      d.count = null;
      editor(
        "log",
        d,
        "",
        !validTime
          ? t(
              "Timer stopped at " + fmtTime(duration) + ". Enter the actual time, water and number of pours.",
              "计时停在 " + fmtTime(duration) + "。请填写实际用时、注水量和段数。",
              fmtTime(duration) + "で計測を停止しました。実際の時間・湯量・回数を入力してください。",
            )
          : t(
              "The timer stopped before the last planned pour. Enter the water and number of pours you actually used.",
              "计时在计划的最后一段注水前结束。请填写实际注水量和段数。",
            ),
      );
      return;
    }
    const hint = !d.stages.length
      ? t("Time recorded. Check the total water and pour count.", "已带入计时时长，请核对总水量和段数。")
      : t(
          "Recorded time and planned pours. Adjust them to match your brew.",
          "已带入计时时长和计划注水量，请按实际情况调整。",
        );
    editor("log", d, "", hint);
  }
  function renderTimer() {
    header.hidden = true;
    const r = current;
    document.body.dataset.scene = view.scene(r, resolveBag(db.beans, r.bean, r.beanId));
    const manual = observed(r);
    const lastCue = manual && timer.phase === profile(r).steps.length - 1;
    main.innerHTML = `<div class="session ${manual ? "by-eye" : ""}">
      <div class="row"><div class="session-title">
        <div class="session-meta"><span class="eyebrow">${esc(r.bean || label(r.brewer))}</span>
        <span>${r.dose} g${t(" coffee", " 粉")} · ${r.temp} °C</span></div>
        <h2>${title(r)}</h2>
      </div>${ib("stop", "close", t("Stop brewing", "退出冲煮"))}</div>
      <div class="session-grid"><section class="stopwatch">
        <svg class="dial" viewBox="0 0 240 240" aria-hidden="true">
          ${print.dial}
          <circle cx="120" cy="120" r="111" fill="none" stroke="var(--soft)" stroke-width="6"/>
          <circle class="track" cx="120" cy="120" r="111" fill="none" stroke="var(--accent)" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" transform="rotate(-90 120 120)"/>
        </svg>
        <div class="clock-face"><span class="eyebrow"></span><strong id="time">0:00</strong><span id="next"></span></div>
      </section><section class="guidance">
        <div class="live" aria-live="polite">${manual ? view.live(r, timer) : ""}</div>
        <div class="row session-actions">
          ${timer.since === null ? btn("pause", t("Resume", "继续"), "", "play") : btn("pause", t("Pause", "暂停"), "", "pause")}
          ${lastCue ? "" : btn("finish", t("Finish & log", "完成并记录"), manual ? "" : "primary", "check")}
        </div>
        ${manual ? view.cues(r, timer.phase) : timeline(r, true)}
      </section></div></div>`;
    // -1 is the active state of a brew with no individual pour times.
    timer.step = null;
    P.mountTimer();
    tick();
  }
  function tick() {
    if (!timer) return;
    const r = current,
      sec = elapsed();
    const done = sec >= r.duration;
    const i = done ? r.stages.length : r.stages.filter((s) => s.at <= sec).length - 1;
    const s = r.stages[i],
      next = r.stages[i + 1];
    const $ = (s) => main.querySelector(s);
    $("#time").textContent = fmtTime(sec);
    P.updateTimer(sec);
    if (observed(r)) return view.tick(main, r, timer, sec);
    $(".track").setAttribute("stroke-dashoffset", Math.max(0, 1 - sec / r.duration));
    const remaining = (next?.at ?? r.duration) - sec;
    $("#next").classList.toggle("imminent", !!next && remaining <= 5 && timer.since !== null);
    $("#next").textContent = done
      ? t("Target reached", "已到目标时间")
      : (next ? t("Next in ", "距下段 ") : t("Target in ", "距目标 ")) + fmtTime(remaining);
    if (i === timer.step) return;
    timer.step = i;
    $(".clock-face .eyebrow").textContent =
      timer.since === null ? t("Paused", "暂停中") : t("Brew time", "冲煮时间");
    $(".live").innerHTML =
      `<span class="eyebrow">${done ? t("Drawdown", "等待滴滤") : s ? esc(label(s.name)) : t("Free brew", "自由冲煮")}</span>
      <h2>${done ? t("Check the flow", "观察水流") : s ? t("Add ", "本段加水 ") + s.water + " g" : t("Total water ", "总水量 ") + r.water + " g"}</h2>
      <p>${done ? t("Finish when the last of the water drains through.", "等水滴滤完毕后即可结束。") : s ? instruction(r, i) : pours(r.count) + t(" · Pour at your own pace.", " · 按自己的节奏注水。")}</p>`;
    main.querySelectorAll("[data-step]").forEach((el, n) => {
      if (n === i) el.setAttribute("aria-current", "step");
      else el.removeAttribute("aria-current");
      el.classList.toggle("past", n < i);
      el.classList.toggle("active", n === i);
    });
  }

  function applyMethod(r) {
    current = r;
    modal.close();
    renderBrew();
  }
  function adjust(field) {
    if (observed(current)) view.adjust(current, show, applyMethod, field);
    else editor("plan", current, field);
  }

  async function handle(b) {
    const a = b.dataset.act;
    if (["brew", "recipes", "journal", "beans"].includes(a)) {
      navigate(a);
      return;
    }
    switch (a) {
      case "palate":
        showPalate();
        break;
      case "palate-toggle":
      case "palate-apply": {
        const toggle = a === "palate-toggle";
        const updated = toggle ? { learning: !settings.learning } : { learning: true, followTaste: true };
        const controls = modal.querySelectorAll(".palate button");
        controls.forEach((control) => (control.disabled = true));
        try {
          await savePreferences(updated);
        } catch (err) {
          controls.forEach((control) => (control.disabled = false));
          const warning = modal.querySelector(".palate .warning");
          if (warning) {
            warning.textContent = err.message;
            warning.hidden = false;
          }
          return;
        }
        match.index = 0;
        match.adjustment = null;
        if (toggle) {
          render();
          if (modal.open) {
            showPalate();
            modal.querySelector("[data-act=palate-toggle]").focus({ preventScroll: true });
          }
        } else {
          modal.close();
          if (page !== "recommend") {
            const recent = db.brews[0] || current;
            const bag =
              PourCore.bagLookup(db.beans)(recent) ||
              resolveBag(db.beans, recent.bean, recent.beanId) ||
              (!recent.bean && db.beans[0]);
            match = { from: page, beanId: bag?.id || "", name: recent.bean || "", index: 0 };
          }
          navigate("recommend");
        }
        break;
      }
      case "recommend": {
        const name = current.bean?.trim() || "";
        let selected = resolveBag(db.beans, name, b.dataset.bagId || current.beanId);
        const untracked =
          page === "brew" && match.reviewed === current && !match.beanId && match.name === name;
        if (!selected && !name && !untracked) selected = db.beans[0];
        const returning =
          untracked || (page === "brew" && match.reviewed === current && match.beanId === selected?.id);
        if (returning) {
          match.from = page;
          match.restore = current.id;
        } else match = { from: page, beanId: selected?.id || "", index: 0 };
        if (!selected && !untracked && !name) P.findFirst();
        else if (!selected && !untracked) {
          match.name = name;
          navigate("recommend");
        } else navigate("recommend");
        break;
      }
      case "match-back":
        navigate(match.from);
        break;
      case "match-edit":
        PourBeans.edit(
          beanContext("recommend"),
          db.beans.find((bag) => bag.id === match.beanId),
          match.name,
        );
        break;
      case "resize-dose":
      case "fit-dose": {
        const bag = matchBag();
        if (!bag) return;
        const apply = (adjustment) => {
          match.adjustment = adjustment;
          render();
          main.querySelector(".dose-trigger")?.focus({ preventScroll: true });
        };
        if (a === "resize-dose") PourRecommendView.resizeDose(show, bag, db, match, apply);
        else {
          const { id } = match.choices[match.index].recipe;
          apply({ id, dose: Number(b.dataset.grams) });
        }
        break;
      }
      case "taste": {
        if (match.taste !== b.dataset.taste) match.adjustment = null;
        match.index = 0;
        const saved = savePreferences({ followTaste: false, taste: b.dataset.taste }, true);
        main.querySelector("[data-taste][aria-pressed=true]")?.focus({ preventScroll: true });
        await saved;
        break;
      }
      case "match-option": {
        match.index = Number(b.dataset.index);
        render();
        main.querySelector(".match-lead h2").focus({ preventScroll: true });
        main.querySelector(".match-lead").scrollIntoView({ block: "nearest" });
        break;
      }
      case "match-start":
      case "match-dose":
      case "match-setup": {
        if (!matchBag() || timer) return;
        current = copy(match.choices[match.index].recipe);
        match.reviewed = current;
        added = false;
        if (a === "match-start") {
          page = "brew";
          begin();
        } else {
          navigate("brew");
          if (a === "match-dose") adjust("dose");
        }
        break;
      }
      case "learn":
      case "bag-guide":
        guideState = { bag: db.beans.find((x) => x.id === b.dataset.bagId) };
        navigate("learn");
        break;
      case "method-info":
        view.info(current, show);
        break;
      case "tune":
        view.tune(current, show, applyMethod);
        break;
      case "prev-cue":
      case "next-cue": {
        const next = timer.phase + (a === "next-cue" ? 1 : -1);
        if (next < 0 || next >= profile(current).steps.length) return;
        timer.phaseStart[next] ??= elapsed();
        timer.phase = next;
        P.checkpoint();
        renderTimer();
        break;
      }
      case "help":
        help();
        break;
      case "adjust":
        adjust(b.dataset.field);
        break;
      case "log":
        editor("log");
        break;
      case "quick":
        editor("quick", page === "recommend" ? match.choices[match.index].recipe : current);
        break;
      case "save-recipe":
        saveRecipe(current);
        break;
      case "remove-recipe":
        remove(
          "recipes",
          db.recipes.find((r) => r.id === b.dataset.id),
        );
        break;
      case "select-recipe": {
        const r = [...db.recipes, ...PourMethods.recipes, ...presets].find((r) => r.id === b.dataset.id);
        current = { ...copy(r), bean: current.bean, beanId: current.beanId };
        navigate("brew");
        break;
      }
      case "undo": {
        const action = undo;
        undo = null;
        toast.hidden = true;
        if (action) await action();
        break;
      }
      case "clear-bean":
        useBean(null);
        break;
      case "choose-bean":
        chooseBean();
        break;
      case "new-bag": {
        const name = modal.querySelector("#bean-text").value.trim();
        PourBeans.edit(beanContext("brew"), null, resolveBag(db.beans, name) ? "" : name);
        break;
      }
      case "scale":
      case "added":
        added = a === "added";
        renderBrew();
        main.querySelector(`[data-act="${a}"]`).focus({ preventScroll: true });
        break;
      case "repeat":
        repeat(db.brews[0]);
        break;
      case "cancel":
        modal.close();
        break;
      case "generate": {
        const stages = spreadStages(current.count, current.water, current.duration);
        if (!stages.length) {
          editor("plan");
          break;
        }
        editor(
          "plan",
          { ...current, stages },
          "",
          t(
            "These are suggested times and amounts. Adjust them before brewing.",
            "这是建议的注水时间和水量，可在冲煮前调整。",
          ),
        );
        break;
      }
      case "start":
        await P.startWithVoice();
        break;
      case "pause":
        pause();
        break;
      case "finish":
        finish();
        break;
      case "stop":
        ask(
          t("Stop the timer?", "要停止计时吗？"),
          t("Your recipe will stay here. This session won’t be logged.", "保留当前配方，不保存这次计时。"),
          t("Stop", "停止"),
          () => {
            endTimer();
            render();
          },
        );
        break;
      case "theme":
        await savePreferences({ theme: isDark() ? "light" : "dark" }, true);
        break;
      case "locale":
        P.popup(
          t("Language", "语言", "言語"),
          '<div class="locale-options">' +
            [
              ["ja", "日本語"],
              ["zh", "简体中文"],
              ["en", "English"],
            ]
              .map(([code, name]) =>
                P.button(
                  "set-lang",
                  name,
                  "",
                  code === settings.lang ? "primary" : "",
                  `data-lang="${code}" lang="${code}" aria-pressed="${code === settings.lang}"`,
                ),
              )
              .join("") +
            "</div>",
        );
        break;
      case "retry":
        init();
        break;
    }
  }
  P.on("set-lang", async (el) => {
    modal.close();
    const lang = el.dataset.lang;
    if (!P.editable()) {
      settings.lang = lang;
      render();
      return;
    }
    await savePreferences({ lang }, true);
  });
  async function init() {
    try {
      await store.init();
      await load();
      if (db.brews[0]) repeat(db.brews[0]);
      else render();
      P.ready();
    } catch (err) {
      main.innerHTML = `<div class="loading"><p>${esc(err.message)}</p>${btn("retry", t("Try again", "重试"), "primary")}</div>`;
    }
  }
  document.addEventListener("keydown", (e) => {
    if (e.isComposing || e.defaultPrevented || e.key !== "Enter" || !(e.metaKey || e.ctrlKey)) return;
    if (modal.open) {
      const save = modal.querySelector("[data-submit],[data-act=commit-recipe]");
      if (save) {
        e.preventDefault();
        save.click();
      }
    }
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (b && P.blocked(b)) return;
    if (b) handle(b).catch((err) => notify(err.message));
  });
  const syncAppearance = () => {
    theme();
    if (!timer && header.firstChild) topbar();
  };
  scheme.addEventListener("change", syncAppearance);
  new MutationObserver(syncAppearance).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-cove-theme"],
  });
  window.addEventListener("focus", requestRefresh);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) requestRefresh();
  });
  window.addEventListener("storage", (event) => {
    if (event.key?.startsWith("pour.v1.")) requestRefresh();
  });
  document.addEventListener("close", refresh, true);
  init();
})();
