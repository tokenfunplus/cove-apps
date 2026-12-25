"use strict";

window.PourBeans = (() => {
  const { t, esc, icon, btn, ib, uid, localISO } = PourUI;
  const normalize = (value) => (value || "").trim().toLowerCase();
  // For a new brew, prefer the original bag if it still exists, including after a rename.
  function resolveBag(beans, name, id) {
    const linked = id && beans.find((b) => b.id === id);
    if (linked) return linked;
    const key = normalize(name);
    return beans.find((b) => b.id && normalize(b.name) === key);
  }
  const grams = (amount) => Number(amount.toFixed(2)) + " g";
  const today = () => localISO(new Date()).slice(0, 10);
  const roasts = {
    Light: "浅烘",
    "Medium light": "中浅烘",
    Medium: "中烘",
    "Medium dark": "中深烘",
    Dark: "深烘",
  };
  const processes = {
    Washed: "水洗",
    Natural: "日晒",
    Honey: "蜜处理",
    Anaerobic: "厌氧",
    "Wet hulled": "湿刨",
  };
  const display = (value, options) =>
    Object.hasOwn(options, value)
      ? t(value, options[value], value === "Medium" ? "中煎り" : value === "Honey" ? "ハニー" : undefined)
      : value;

  const harvest = "harvest.webp";
  const traits = (bag) => [
    bag.origin,
    bag.variety,
    display(bag.roast, roasts),
    display(bag.process, processes),
  ];

  function edit(ctx, current, initialName = "") {
    const { field, text } = PourEditor;
    const item = current || { name: initialName };
    const title = current ? t("Edit bag", "编辑咖啡豆") : t("Add bag", "添加咖啡豆");
    const optional = t("Optional", "选填");
    function select(key, options) {
      const names = Object.keys(options);
      if (item[key] && !names.includes(item[key])) names.push(item[key]);
      return PourUI.choice(
        [["", optional], ...names.map((value) => [value, display(value, options)])],
        item[key],
        `name="${key}"`,
      );
    }
    const modal = ctx.show(
      title,
      `<form autocomplete="off" id="bean-form" novalidate>
      <div class="form-body">
        ${field(t("Coffee name", "咖啡豆名称"), text("name", item.name, t("e.g. Ethiopia Guji", "例如，埃塞俄比亚 古吉"), "required autofocus"))}
        ${PourAtelier.bagForm(item)}
        <label class="bag-history" hidden>${PourUI.toggle(false, 'name="includeUnlinked"')}<span></span></label>
        <div class="form-cols">
          ${field(t("Roaster", "烘焙商"), text("roaster", item.roaster, optional))}
          ${field(t("Variety", "豆种或品种"), PourUI.suggest("variety", item.variety, t("e.g. Gesha or SL28", "如 瑰夏、SL28"), PourGuide.options("species")))}
        </div>
        ${field(t("Origin", "产地"), PourUI.suggest("origin", item.origin, t("Country, region, farm", "国家、产区或庄园"), PourGuide.options("origins")))}
        <div class="form-cols">
          ${field(t("Roast level", "烘焙度"), select("roast", roasts))}
          ${field(t("Process", "处理法"), select("process", processes))}
        </div>
        <div class="form-cols">
          ${field(t("Roast date", "烘焙日期"), PourUI.calendar(item.roastDate, `name="roastDate" max="${today()}"`))}
          ${field(t("Bag weight (g)", "整包重量 (g)"), `<input name="weight" type="text" min="0.01" step="0.01" inputmode="decimal" value="${esc(item.weight)}" placeholder="${optional}">`)}
        </div>
        <p class="bag-hint">${t("Enter the original bag weight to track how much is left as you log brews.", "填写整包咖啡豆的初始重量，每次记录冲煮后就能看到余量。")}</p>
      </div>
      <div class="form-actions"><p class="warning" role="alert" hidden></p><div class="row">
        ${btn("cancel", t("Cancel", "取消"), "plain")}
        <button data-submit type="button" class="btn primary">${icon("check")}${current ? t("Save changes", "保存修改") : title}</button>
      </div></div>
    </form>`,
    );
    const form = modal.querySelector("#bean-form");
    const input = (key) => form.elements.namedItem(key);
    PourAtelier.scanForm(form, item);
    const warning = form.querySelector(".warning");
    const submit = form.querySelector("[data-submit]");
    // Name-only logs may belong to an earlier bag. Never rewrite the journal to assign them.
    const history = form.querySelector(".bag-history");
    const include = input("includeUnlinked");
    const lookup = PourCore.bagLookup(ctx.beans);
    const linked = ctx.brews.filter((brew) => !brew.beanId && current && lookup(brew) === current);
    const claim = ({ id, bean }) => ({ id, bean });
    let candidates = [];
    function matchingHistory() {
      const key = normalize(input("name").value);
      const entries = key ? ctx.brews.filter((brew) => normalize(brew.bean) === key) : [];
      candidates = entries.filter((brew) => !brew.beanId && (!lookup(brew) || lookup(brew) === current));
      history.hidden = !candidates.length;
      if (history.hidden) return;
      const used = grams(candidates.reduce((total, brew) => total + brew.dose, 0));
      const count = candidates.length;
      history.querySelector("span").textContent = t(
        `Include ${count} earlier ${count === 1 ? "brew" : "brews"} with this name and no bag (${used})`,
        `将 ${count} 杯未关联豆袋的同名记录计入这包豆（${used}）`,
        count + "杯分の同名で袋未指定の過去の記録も含める（" + used + "）",
      );
      const all =
        current && normalize(current.name) === key
          ? candidates.every((brew) => lookup(brew) === current)
          : !entries.some((brew) => brew.beanId && brew.beanId !== item.id);
      PourUI.checked(
        include,
        current && !all && candidates.some((brew) => lookup(brew) === current) ? "mixed" : all,
      );
    }
    input("name").oninput = matchingHistory;
    matchingHistory();
    function warn(message, key) {
      warning.textContent = message;
      warning.hidden = false;
      if (key) input(key).focus();
    }
    form.oninput = () => {
      warning.hidden = true;
    };
    submit.onclick = async (event) => {
      event.preventDefault();
      if (submit.disabled) return;
      const name = input("name").value.trim();
      if (
        !PourUI.validDate(input("opened")) ||
        !PourUI.validNumber(input("price")) ||
        (input("opened").value && input("opened").value < input("roastDate").value)
      ) {
        form.querySelector(".p-private").open = true;
        return warn(
          t(
            "Check the price and make sure the opening date falls between roasting and today.",
            "请核对豆价，开封日期应在烘焙日与今天之间。",
          ),
          PourUI.validNumber(input("price")) ? "opened" : "price",
        );
      }
      if (!name) return warn(t("Give this coffee a name.", "请填写咖啡豆名称。"), "name");
      if (ctx.beans.some((b) => b.id !== item.id && normalize(b.name) === normalize(name))) {
        return warn(
          t("This name is taken. Try including the roast date.", "名称已存在，请试着加上烘焙日期。"),
          "name",
        );
      }
      if (!PourUI.validDate(input("roastDate"))) {
        return warn(
          t("Choose a valid roast date no later than today.", "请选择今天或更早的烘焙日期。"),
          "roastDate",
        );
      }
      if (!PourUI.validNumber(input("weight")) || +input("weight").value > Number.MAX_SAFE_INTEGER) {
        return warn(
          t("Use a positive weight with up to two decimal places.", "请填写正数重量，最多保留两位小数。"),
          "weight",
        );
      }
      submit.disabled = true;
      try {
        await ctx.save({
          id: item.id || uid(),
          date: item.date || new Date().toISOString(),
          ...PourAtelier.readBag(form),
          name,
          // Retain earlier claims across a rename, even when the new name has its own history.
          claims: (include.getAttribute("aria-checked") === "mixed" && !history.hidden
            ? linked
            : [
                ...linked.filter((brew) => normalize(brew.bean) !== normalize(name)),
                ...(PourUI.checked(include) ? candidates : []),
              ]
          ).map(claim),
          roaster: input("roaster").value.trim(),
          origin: input("origin").value.trim(),
          variety: input("variety").value.trim(),
          roast: input("roast").value,
          process: input("process").value,
          roastDate: input("roastDate").value,
          weight: input("weight").value === "" ? null : Number(input("weight").value),
        });
      } catch (error) {
        warn(error.message || t("Could not save this bag.", "这包豆子保存失败。"));
      } finally {
        submit.disabled = false;
      }
    };
    input("name").focus();
  }

  // The journal is the source of truth, so editing or removing a brew updates the balance.
  function summarize(beans, brews) {
    const lookup = PourCore.bagLookup(beans);
    const history = new Map(beans.map((b) => [b.id, { count: 0, used: 0, best: null }]));
    for (const brew of brews) {
      const stats = history.get(lookup(brew)?.id);
      if (!stats) continue;
      stats.count++;
      stats.used += brew.dose;
      const best = stats.best;
      if (!best || brew.rating > best.rating || (brew.rating === best.rating && brew.date > best.date)) {
        stats.best = brew;
      }
    }
    return history;
  }

  function bagMark(roast) {
    const shade = Object.keys(roasts).indexOf(roast);
    return `<svg class="bag-mark shade-${shade}" viewBox="0 0 80 104" aria-hidden="true">
      <path d="M12 4H70L78 97 67 101H3L7 19Z" fill="currentColor"/>
      <path d="M12 4 8 19 3 101 14 95 16 19ZM16 19H69L70 4H12Z" fill="#151911" opacity=".21"/>
      <path d="M14 95H68L78 97 67 101H3Z" fill="#151911" opacity=".32"/>
      <path d="M13 8H68M16 19H69M70 97 68 19" fill="none" stroke="#f7dbae" opacity=".55"/>
      <rect x="21" y="30" width="41" height="49" rx="3" fill="#fae3ba"/>
      <path d="M43 47Q41 34 57 36Q55 49 43 47M41 48Q27 50 26 38Q40 36 41 48" fill="#284d3e"/>
      <path d="M42 52Q41 44 49 40M41 48L33 42" stroke="#ab834b" fill="none" stroke-width="2"/>
      <g fill="#b53622" stroke="#fae3ba"><circle cx="37" cy="54" r="6"/><circle cx="47" cy="53" r="6"/><circle cx="42" cy="59" r="5"/></g>
      <path d="M28 68H55V70H28ZM35 73H48V75H35Z" fill="currentColor"/>
    </svg>`;
  }

  function render(root, ctx) {
    const { beans, brews } = ctx;
    const locations = new Set(beans.map((b) => PourRecommend.originScene(b.origin)));
    document.body.dataset.scene = locations.size === 1 ? [...locations][0] : "coffee";
    const add = btn("bean-add", t("Add bag", "添加咖啡豆"), "primary", "plus");
    if (!beans.length) {
      root.innerHTML = `<section class="bags-empty">
        <img width="255" height="255" data-src="${harvest}" alt="">
        <h1>${t("Your first bag", "第一包咖啡豆")}</h1>
        <p>${t("Add a bag to find a recipe for your taste, track the beans left and repeat your favorite brews.", "添加咖啡豆，按喜欢的风味找冲法、跟踪余量，也能复刻最好喝的那一杯。")}</p>
        ${add}
        ${btn("learn", t("How to read a coffee bag", "读懂咖啡豆袋"), "plain", "leaf")}
      </section>`;
      root.querySelector('[data-act="bean-add"]').onclick = () => edit(ctx, null);
      return;
    }

    const history = summarize(beans, brews);
    const date = new Intl.DateTimeFormat(t("en", "zh-CN"), {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    const rows = beans.map((bag, index) => {
      const { count, used, best } = history.get(bag.id);
      const details = [bag.roaster, ...traits(bag)];
      if (bag.roastDate)
        details.push(t("Roasted ", "烘焙于 ") + date.format(new Date(bag.roastDate + "T12:00:00")));
      const left = Math.max(0, bag.weight - used);
      const repeat = best?.rating ? t("Repeat best", "复刻最佳") : t("Repeat last", "复刻上杯");
      return `<article class="bag" data-bag="${index}">
        ${bag.photo && PourAtelier.photoOK(bag.photo) ? `<img class="pack-photo" alt="" src="${bag.photo}">` : bagMark(bag.roast)}
        <div class="bag-info">
          <div class="row bag-title">
            <h2>${esc(bag.name)}</h2>
            <div class="bag-controls">
              ${ib("bean-edit", "edit", t("Edit bag", "编辑咖啡豆"))}
              ${ib("bean-remove", "trash", t("Delete bag", "删除咖啡豆"))}
            </div>
          </div>
          ${details.some(Boolean) ? `<p class="bag-origin">${esc(details.filter(Boolean).join(" · "))}</p>` : ""}
          <div class="bag-summary">
            ${btn("bag-guide", t("Bag guide", "读懂这包豆"), "plain bag-guide", "leaf", `data-bag-id="${esc(bag.id)}"`)}
            <span>${count}${t(count === 1 ? " brew" : " brews", " 杯", "杯")}</span>
            ${best?.rating ? `<span class="bag-rating">${icon("star")}${t(best.rating + " best", "最佳 " + best.rating, "最高 " + best.rating)}</span>` : ""}
            ${
              bag.weight > 0
                ? `<span class="bag-left">${t(grams(left) + " left", "剩余 " + grams(left), "残り " + grams(left))}</span>
              ${PourUI.meter(bag.weight, left, `aria-label="${t("Coffee left", "咖啡豆余量")}"`)}`
                : used > 0
                  ? `<span>${t(grams(used) + " used", "已用 " + grams(used), "使用 " + grams(used))}</span>`
                  : ""
            }
          </div>
        </div>
        <div class="bag-actions">
          ${best ? btn("bean-repeat", repeat, "small", "repeat") : ""}
          ${btn("bean-use", t("Brew", "冲煮"), "small", "coffee")}
          ${btn("recommend", t("Find a recipe", "推荐冲法"), "small primary", "fan", `data-bag-id="${esc(bag.id)}"`)}
        </div>
      </article>`;
    });
    root.innerHTML = `<section class="bags"><header class="row"><h1>${t("Beans", "豆仓")}</h1>${ib("learn", "leaf", t("Coffee guide", "咖啡图鉴"), "", "plain")}${add}</header>${rows.join("")}</section>`;
    root.querySelector(".bags").onclick = (event) => {
      const button = event.target.closest("[data-act]");
      if (!button) return;
      const item = beans[button.closest("[data-bag]")?.dataset.bag];
      switch (button.dataset.act) {
        case "bean-add":
          return edit(ctx, null);
        case "bean-edit":
          return edit(ctx, item);
        case "bean-use":
          return ctx.use(item);
        case "bean-repeat":
          return ctx.repeat({ ...history.get(item.id).best, beanId: item.id, bean: item.name });
        case "bean-remove":
          return ctx.remove(item);
      }
    };
  }

  return { render, edit, harvest, traits, summarize, grams, normalize, resolveBag };
})();
