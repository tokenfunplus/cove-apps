"use strict";
globalThis.PourAtelier = (() => {
  const { t, esc: h, icon, label, copy, localISO, btn } = PourUI;
  const P = {
    actions: {},
    snapshot: {},
    $: (q, el = document) => el.querySelector(q),
    ctx: () => window.cove?.ui?.getContext?.() || {},
    supports: (k) => !!window.cove?.supports?.(k),
    day: (d = new Date()) => localISO(d).slice(0, 10),
  };
  const { $ } = P;
  P.on = (key, fn) => {
    P.actions[key] = fn;
  };
  P.button = (key, title, glyph = "", cls = "small", props = "") =>
    `<button type="button" class="btn ${cls}" data-p="${key}" ${props}>${glyph ? icon(glyph) : ""}${h(title)}</button>`;
  const b = P.button;
  P.popup = (heading, inside, actions = "", wide = false) => {
    const dlg = P.show(
      heading,
      `<div class="form-body p-body">${inside}<p class="warning p-error" role="alert" hidden></p></div>${actions ? `<div class="form-actions p-buttons">${actions}</div>` : ""}`,
    );
    P.resolveArt(dlg);
    if (wide) dlg.querySelector(".p-body").classList.add("p-wide");
    return dlg;
  };
  P.error = (err) => {
    const msg = typeof err === "string" ? err : err.message;
    const w = $("pour-panel[open] .p-error") || $("pour-panel[open] .warning");
    if (!w) return P.notify(msg);
    w.hidden = false;
    w.textContent = msg;
    w.scrollIntoView({ block: "nearest" });
  };
  P.choices = PourUI.choice;
  P.field = (title, id, value = "", type = "text", attrs = "") => {
    const field =
      type === "date"
        ? PourUI.calendar(value, `id="${id}" ${attrs}`)
        : `<input id="${id}" type="text" ${type === "number" ? 'inputmode="decimal"' : ""} value="${h(value ?? "")}" ${attrs}>`;
    return `<label class="field"><span>${h(title)}</span>${field}</label>`;
  };
  P.editable = () => !P.ctx().phone || !!(P.ctx().connected && P.ctx().phoneCanEdit);
  P.readOnly = () =>
    t("Allow editing on your paired Mac and reconnect.", "请在配对的 Mac 上允许编辑并保持连接。");
  document.addEventListener("click", async (e) => {
    const el = e.target.closest("[data-p]");
    if (!el || el.disabled || el.dataset.working) return;
    const fn = P.actions[el.dataset.p];
    if (!fn) return;
    e.preventDefault();
    el.dataset.working = "1";
    try {
      await fn(el, e);
    } catch (error) {
      P.error(error);
    } finally {
      delete el.dataset.working;
    }
  });
  P.scene = () => {
    const h = new Date().getHours();
    return P.settings.scenery ?? (h < 5 || h >= 20 ? 3 : h < 12 ? 0 : h < 17 ? 1 : 2);
  };
  // The phone sandbox resolves packaged images through the src setter.
  P.resolveArt = (root) => {
    for (const img of root.querySelectorAll("img[data-src]")) {
      img.src = img.dataset.src;
      img.removeAttribute("data-src");
    }
  };
  P.art = (i = P.scene(), cls = "") =>
    `<div aria-hidden="true" class="print-scene moment-${i} ${cls}"><img alt="" data-src="daylight.webp"></div>`;
  const greetings = () => [
    t("Good morning", "早安"),
    t("Good afternoon", "午安"),
    t("Sunset coffee", "日落时分"),
    t("Night café", "深夜咖啡馆"),
  ];
  P.bag = () => {
    const r = P.current();
    return PourBeans.resolveBag(P.db.beans, r.bean, r.beanId);
  };
  P.cups = (bag) => {
    const lookup = PourCore.bagLookup(P.db.beans);
    return P.db.brews.filter((r) => (bag ? lookup(r) === bag : !r.beanId && r.bean === P.current().bean));
  };
  P.recommend = () => {
    const bag = P.bag() || { name: P.current().bean || "" },
      info = P.palate(),
      gear = P.settings.gear?.brewer;
    const rows = PourRecommend.suggest(bag, (info.automatic && info.favorite) || P.settings.taste, info);
    const fit = rows.find((row) => row.recipe.brewer === gear);
    return fit || rows[0];
  };
  P.nextChange = (last) => {
    if (!last?.next) return;
    const r = { ...P.recipeCopy(last), bean: last.bean, beanId: last.beanId };
    const a = last.next
      .normalize("NFKC")
      .trim()
      .replace(
        /(一|\d+)\s*(?:クリック|段)\s*(粗|細)/g,
        (_, n, dir) => (dir === "粗" ? "粗" : "细") + n + "格",
      );
    const temp = a.match(/(\d+(?:\.\d+)?)\s*(?:°\s*c|度|℃)/i);
    const n = a.match(/(?:磨)?(粗|细)\s*(一|\d+)\s*格|(?:one|1) click (coarser|finer)/i);
    const setting = /^(\d+(?:\.\d+)?)(.*)$/.exec(r.grind || "");
    if (temp && +temp[1] >= 40 && +temp[1] <= 100) r.temp = +temp[1];
    else if (n && setting && P.settings.gear?.direction) {
      const offset = n[1] === "粗" || /coarser/i.test(n[3]) ? 1 : -1;
      const step =
        +setting[1] + offset * Number(n[2] && n[2] !== "一" ? n[2] : 1) * P.settings.gear.direction;
      if (step < 0) return;
      r.grind = step + setting[2];
    } else return;
    return r;
  };
  P.home = () => {
    const story = $(".station .story-info");
    if (!story) return;
    const r = P.current(),
      bag = P.bag(),
      g = P.settings.gear || {},
      cups = P.cups(bag);
    const best = cups.filter((v) => v.rating).sort((a, b) => b.rating - a.rating)[0];
    const left = bag?.empty
      ? 0
      : bag?.weight
        ? Math.max(0, bag.weight - cups.reduce((s, v) => s + v.dose, 0))
        : null;
    const candidate = P.recommend().recipe;
    const scene = P.scene();
    const season = Number.isInteger(scene) && scene >= 0 && scene < 4 ? scene : 0;
    story.insertAdjacentHTML(
      "afterbegin",
      `<div class="p-hero">
 ${P.art(season)}<div class="hero-lower"><span class="eyebrow">POUR &nbsp; / &nbsp; ${P.day().replaceAll("-", ".")}</span><b>${greetings()[season]}</b></div>
 <button class="stamp" type="button" data-p="scenes" aria-label="${t("Select artwork", "选择插画")}">${icon("sun")}</button></div>`,
    );
    story.insertAdjacentHTML(
      "beforeend",
      `<div class="p-summary">
 ${left !== null ? `<small>${t("In this bag", "豆仓余量")} · ${+left.toFixed(1)} g &nbsp; / &nbsp; ${Math.floor(left / r.dose)} ${t("cups at this dose", "杯可冲")}</small>` : ""}
 <div class="p-links">
 ${b("daily", t("Today · ", "今日推荐 · ") + label(candidate.name), "fan", "plain")}
 ${best ? b("best", t("Repeat best", "复刻最佳") + " " + best.rating + "★", "repeat", "plain") : ""}
 ${cups[0]?.next ? b("next", t("Try the change", "试用调整"), "adjust", "plain") : ""}
 </div></div>`,
    );
    $(".station").insertAdjacentHTML(
      "beforebegin",
      `<div class="p-tools">${b("barista", t("Barista", "咖啡师"), "coffee", "plain")}${b("lab", t("Lab", "实验室"), "compare", "plain")}${b("stats", t("Insights", "统计"), "book", "plain")}${b("gear", t("My gear", "器具"), "grind", "plain")}${b("handoff", P.ctx().phone ? t("Send to Mac", "传到电脑") : t("Send to phone", "传到手机"), "share", "plain")}</div>
 <div class="p-resume"></div>`,
    );
    P.resolveArt(story);
    P.banner();
    if (g.grinder || g.kettle || g.brewer)
      $(".plan .sub-metrics").insertAdjacentHTML(
        "afterend",
        `<button type="button" data-p="gear" class="small plain kit-line">${h([g.brewer, g.grinder, g.mark, g.kettle].filter(Boolean).join(" · "))}</button>`,
      );
    P.trialBanner();
  };
  P.on("scenes", () => {
    P.popup(
      t("Window seats", "窗边风景"),
      `<div class="scene-select">${greetings()
        .map(
          (x, i) =>
            `<button type="button" data-p="scene" data-index="${i}" aria-pressed="${P.settings.scenery === i}">${P.art(i)}${x}</button>`,
        )
        .join("")}</div>`,
      b("scene", t("Follow local time", "跟随本地时间"), "clock", "primary"),
    );
  });
  P.on("scene", async (el) => {
    await P.savePreferences({ scenery: el.dataset.index == null ? null : +el.dataset.index });
    P.modal.close();
    P.render();
  });
  P.on("daily", () => {
    const { recipe, reasons } = P.recommend();
    P.review(
      recipe,
      t("Today's pick", "今日推荐"),
      reasons.map((x) => (Array.isArray(x) ? t(...x) : x)).join(" "),
    );
  });
  P.review = (recipe, title, description, confirm = () => P.use(recipe)) => {
    P.popup(
      title,
      `<section class="p-review"><span class="eyebrow">${h(recipe.bean || label(recipe.brewer))}</span><h2>${h(label(recipe.name))}</h2><p>${h(description)}</p>
 <b>${h(P.spec(recipe))}</b><div>${recipe.stages.map((s) => "+" + s.water + " g").join("　·　")}</div></section>`,
      b("confirm", t("Use this recipe", "使用此配方"), "check", "primary"),
    );
    $("[data-p=confirm]").onclick = confirm;
  };
  P.spec = (r) =>
    [
      r.dose + " g",
      PourMethods.observed(r) ? r.target + " mL" : r.water + " g",
      r.temp + " °C",
      label(r.grind || ""),
      r.duration ? PourCore.fmtTime(r.duration) : "",
    ]
      .filter(Boolean)
      .join(" · ");
  P.on("best", () =>
    P.repeat(
      P.cups(P.bag())
        .filter((v) => v.rating)
        .sort((a, b) => b.rating - a.rating)[0],
    ),
  );
  P.on("next", () => {
    const last = P.cups(P.bag())[0],
      updated = P.nextChange(last);
    if (updated) P.review(updated, t("Review change", "核对调整"), last.next);
    else {
      P.repeat(last);
      P.editor("plan", P.current(), "grind", last.next);
    }
  });
  P.findFirst = () => {
    P.popup(
      t("Find a recipe", "风味推荐"),
      `<p>${t("Choose a roast or skip it. Pick the flavor on the next screen.", "先选烘焙度，下一步选择想喝的风味。暂时不建档也可以。")}</p><div class="roast-choices">${["Light", "Medium", "Dark", ""].map((x, i) => b("roast", [t("Light", "浅烘"), t("Medium", "中烘", "中煎り"), t("Dark", "深烘"), t("Not sure", "不确定")][i], "", "", `data-roast="${x}"`)).join("")}</div>`,
      b("new", t("Add a bag instead", "建立豆档案"), "plus", "plain"),
    );
  };
  P.on("roast", (el) => P.explore(el.dataset.roast));
  P.on("new", () => PourBeans.edit(P.beanContext("recommend"), null));
  P.on("gear", () => {
    const g = P.settings.gear || {};
    P.popup(
      t("My gear", "我的器具"),
      `<label class="field"><span>${t("Preferred dripper", "常用滤杯")}</span>${P.choices([["", t("Any", "不限")], ...PourCore.brewers.map((x) => [x, label(x)])], g.brewer, `id="p-brewer"`)}</label>
 ${P.field(t("Grinder", "磨豆机"), "p-mill", g.grinder, "text", 'maxlength="60"')}
 ${P.field(t("Usual setting", "常用刻度"), "p-mark", g.mark, "text", 'maxlength="40"')}
 <label class="field"><span>${t("A higher number is", "刻度增大表示")}</span>${P.choices(
   [
     [0, t("Unknown", "不确定")],
     [1, t("Coarser", "更粗")],
     [-1, t("Finer", "更细")],
   ],
   g.direction || 0,
   `id="p-direction"`,
 )}</label>
 ${P.field(t("Kettle", "手冲壶"), "p-kettle", g.kettle, "text", 'maxlength="60"')}
 <p>${t("Your preferred dripper is prioritized when it matches a suggested recipe.", "今日推荐优先选择与你常用滤杯匹配的候选配方。")}</p>`,
      b("kit-save", t("Save gear", "保存器具"), "check", "primary") +
        b("kit-apply", t("Save & use setting", "保存并使用刻度"), "grind"),
    );
  });
  const saveKit = async (el) => {
    const get = (k) => $("#p-" + k).value.trim();
    const gear = {
      brewer: get("brewer"),
      grinder: get("mill"),
      mark: get("mark"),
      kettle: get("kettle"),
      direction: +get("direction"),
    };
    await P.savePreferences({ gear });
    if (el.dataset.p === "kit-apply" && gear.mark) P.current().grind = gear.mark;
    P.modal.close();
    P.render();
  };
  P.on("kit-save", saveKit);
  P.on("kit-apply", saveKit);
  P.decorate = (page) => {
    document.body.dataset.page = page;
    if (page === "beans") {
      P.resolveArt(P.main);
      P.showStock();
    }
    if (page === "journal") {
      $(".j-journal, .j-empty", P.main)?.insertAdjacentHTML(
        "afterbegin",
        `<div class="p-tools">${b("stats", t("Coffee report", "咖啡报告"), "book", "plain")}${b("lab", t("Experiment", "冲煮实验"), "compare", "plain")}${b("barista", t("Review", "咖啡复盘"), "coffee", "plain")}</div>`,
      );
      P.reminders();
    }
    if (page === "learn") $(".guide-title").insertAdjacentHTML("afterend", P.learning());
    if (page === "recipes")
      P.main.insertAdjacentHTML(
        "afterbegin",
        `<div class="p-tools">${b("lab", t("New experiment", "开始实验"), "compare", "plain")}${b("lesson", t("Practice", "练习手法"), "dripper", "plain")}${b("ratio", t("Scale recipe", "配方换算"), "scale", "plain")}</div>`,
      );
  };
  return P;
})();
