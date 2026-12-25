"use strict";
((P) => {
  const { button: b, $, field, choices } = P,
    { t, esc: h, localISO, icon, label } = PourUI;
  const formVal = (f, key) => f.elements.namedItem(key).value.trim();
  const dateDays = (s) => Math.floor((Date.parse(P.day()) - Date.parse(s)) / 86400000);
  const tray = (list) => `<div class="p-buttons">${list.join("")}</div>`;
  P.photoOK = (url) => /^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(url);
  P.bagForm = (item) => `<div class="p-pack">
 <div class="p-buttons">
 ${P.supports("camera.capture") ? b("camera", t("Take photo", "拍豆袋"), "plus") : ""}
 ${b("cover-photo", t("Cover photo", "封面照片"), "leaf")}<input type="file" name="cover" accept="image/jpeg,image/png,image/webp" hidden>
 ${P.supports("images.extractText") || P.supports("local.layout") ? b("scan", t("Read label", "识别包装"), "book") : ""}
 ${b("paste", t("Paste label", "粘贴标签"), "", "small plain")}</div>
 <div class="p-buttons"><img hidden class="label-shot" alt="${t("Bag cover", "豆袋封面")}"><button hidden class="btn plain small" type="button" data-p="clear-photo">${t("Remove photo", "移除照片")}</button></div>
 <div class="p-label" hidden><textarea maxlength="4096" rows="3" aria-label="${t("Bag text", "包装文字")}"></textarea>${b("fill", t("Fill empty fields", "填充空白字段"), "check")}</div>
 <small role="status"></small></div>
 <pour-fold class="p-private"><button type="button" class="pc-summary" aria-expanded="false">${t("Opening date, price & repurchase", "开封、价格与复购")}</button>
 <div class="form-cols">${field(t("Opened", "开封日期"), "opened", item.opened, "date", `name="opened" max="${P.day()}"`)}
 ${field(t("Price for bag", "整包价格"), "price", item.price, "number", 'name="price" min="0" max="999999" step="0.01"')}
 <label class="field"><span>${t("Currency", "币种")}</span>${choices(
   ["CNY", "USD", "JPY", "EUR", "HKD", "TWD", "GBP", "CAD", "AUD"].map((x) => [x, x]),
   item.currency || t("USD", "CNY"),
   `name="currency"`,
 )}</label>
 ${field(t("Bought from", "购买渠道"), "shop", item.shop, "text", 'name="shop" maxlength="100"')}</div>
 <label>${PourUI.toggle(item.buyAgain, 'name="buyAgain"')} ${t("Buy again", "值得复购")}</label>
 <label>${PourUI.toggle(item.empty, 'name="empty"')} ${t("Finished bag", "已喝完")}</label></pour-fold>`;
  P.on("cover-photo", (el) => el.form.elements.cover.click());
  P.readBag = (f) => ({
    photo: f.thumb || "",
    opened: formVal(f, "opened"),
    price: formVal(f, "price") === "" ? null : +formVal(f, "price"),
    currency: formVal(f, "currency"),
    shop: formVal(f, "shop"),
    buyAgain: PourUI.checked(f.elements.buyAgain),
    empty: PourUI.checked(f.elements.empty),
  });
  function cover(f, photo) {
    f.thumb = photo || "";
    const img = $(".label-shot", f);
    img.hidden = $("[data-p=clear-photo]", f).hidden = !photo;
    if (photo) img.src = photo;
    else img.removeAttribute("src");
  }
  async function selectPhoto(f, file) {
    if (file.size > 24 * 1024 * 1024) throw Error(t("Use a photo under 24 MB.", "请使用小于 24 MB 的照片。"));
    const bitmap = await createImageBitmap(file);
    try {
      const image = (limit, quality) => {
        const c = document.createElement("canvas"),
          scale = Math.min(limit / Math.max(bitmap.height, bitmap.width), 1);
        c.width = Math.round(bitmap.width * scale);
        c.height = Math.round(bitmap.height * scale);
        const g = c.getContext("2d");
        g.fillStyle = "#fff";
        g.fillRect(0, 0, c.width, c.height);
        g.drawImage(bitmap, 0, 0, c.width, c.height);
        return c.toDataURL("image/jpeg", quality);
      };
      if (!f.isConnected) return;
      f.labelData = image(1500, 0.84);
      cover(f, image(246, 0.76));
      $(".p-pack small", f).textContent = t(
        "A small cover is saved only with this bag.",
        "保存豆档案时只会保留缩略图。",
      );
    } finally {
      bitmap.close();
    }
  }
  P.scanForm = (form, item) => {
    cover(form, P.photoOK(item.photo) ? item.photo : "");
    form.elements.cover.onchange = () => {
      const file = form.elements.cover.files[0];
      if (file) selectPhoto(form, file).catch(P.error);
    };
  };
  P.on("clear-photo", (el) => {
    cover(el.form, "");
    el.form.labelData = null;
    el.form.elements.cover.value = "";
  });
  P.on("camera", async (el) => {
    const f = el.form,
      r = await cove.camera.capture({ count: 1 });
    const url = r?.photos?.[0]?.dataUrl;
    if (!url || !P.photoOK(url) || !f.isConnected) return;
    const raw = atob(url.split(",")[1]);
    await selectPhoto(f, new Blob([Uint8Array.from(raw, (c) => c.charCodeAt(0))], { type: "image/jpeg" }));
  });
  P.on("paste", (el) => {
    const block = $(".p-label", el.form);
    block.hidden = false;
    $("textarea", block).focus();
  });
  P.on("scan", async (el) => {
    const form = el.form,
      photo = form.labelData;
    let text;
    if (P.ctx().phone) {
      if (!photo) throw Error(t("Select a cover or take a photo first.", "请先选择或拍摄豆袋照片。"));
      text = (await cove.images.extractText({ image: photo }))?.text;
    } else if (photo && P.supports("local.layout")) {
      text = (await cove.local.layout({ image: photo, readText: true }))?.regions
        ?.map((r) => r.text)
        .join("\n");
    } else if (P.supports("images.extractText")) text = (await cove.images.extractText())?.text;
    else text = (await cove.local.layout({ readText: true }))?.regions?.map((r) => r.text).join("\n");
    if (!form.isConnected) return;
    if (!text?.trim()) throw Error(t("No label found. Try pasting text.", "没有识别到内容，可以粘贴标签。"));
    $(".p-label", form).hidden = false;
    $(".p-label textarea", form).value = text.slice(0, 4096);
    $(".p-pack small", form).textContent = t(
      "Review the text before filling fields.",
      "请核对文字，再填写资料。",
    );
  });
  P.parseBag = (raw) => {
    const lines = raw
        .normalize("NFKC")
        .split(/[\n;；]+/)
        .map((x) => x.trim())
        .filter(Boolean),
      all = lines.join(" ");
    const prop = (pattern) =>
      lines
        .map((x) => x.match(pattern)?.[1])
        .find(Boolean)
        ?.trim() || "";
    const origin = PourGuideData.find(
      (row) =>
        row.group === "origins" && row.title.some((name) => all.toLowerCase().includes(name.toLowerCase())),
    );
    const pick = (map) => map.find(([re]) => re.test(all))?.[1];
    const date = all.match(
      /(?:焙煎日|烘焙日期|烘焙日|roast(?:ed)?(?: date| on)?)\s*:?\s*(20\d\d)[年./-](\d{1,2})[月./-](\d{1,2})/i,
    );
    const result = {
      name:
        prop(/^(?:咖啡豆名称|名称|品名|name|coffee)\s*[:：]\s*(.+)/i) ||
        (!lines[0]?.includes(":") ? lines[0] : ""),
      roaster: prop(/^(?:roaster|焙煎所|ロースター|烘焙商|烘焙厂)\s*:\s*(.+)/i),
      variety: prop(/^(?:variety|cultivar|品種|品种|豆种)\s*:\s*(.+)/i),
      origin: prop(/^(?:産地|生産国|产地|origin|region)\s*:\s*(.+)/i) || origin?.title[0],
      roast: pick([
        [/medium.light|中浅/i, "Medium light"],
        [/medium.dark|中深/i, "Medium dark"],
        [/light roast|浅煎|浅烘|roast:\s*light/i, "Light"],
        [/dark roast|深煎|深烘|roast:\s*dark/i, "Dark"],
        [/medium roast|中煎|中烘|roast:\s*medium/i, "Medium"],
      ]),
      process: pick([
        [/washed|ウォッシュド|水洗/i, "Washed"],
        [/natural|ナチュラル|日晒/i, "Natural"],
        [/honey|ハニー|蜜处理/i, "Honey"],
        [/anaerobic|アナエロビック|嫌気|厌氧/i, "Anaerobic"],
        [/wet.hull|スマトラ式|湿刨/i, "Wet hulled"],
      ]),
      weight: all.match(/(\d{1,4}(?:\.\d+)?)\s*(?:g\b|グラム|克)/i)?.[1],
      roastDate: date
        ? date
            .slice(1)
            .map((x) => x.padStart(2, "0"))
            .join("-")
        : "",
    };
    return Object.fromEntries(Object.entries(result).filter(([, v]) => v));
  };
  P.on("fill", (el) => {
    const f = el.form;
    const fields = P.parseBag($(".p-label textarea", f).value);
    let n = 0;
    for (const [k, v] of Object.entries(fields)) {
      const input = f.elements.namedItem(k);
      if (!input || input.value) continue;
      PourUI.setValue(input, v.slice(0, input.maxLength > 0 ? input.maxLength : 100));
      if (input.value) n++;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    $(".p-pack small", f).textContent = t(
      n + " fields filled. Review before saving.",
      "填入 " + n + " 项，请核对后保存。",
      n + "項目を入力しました。保存前に確認してください。",
    );
  });
  P.showStock = () => {
    const root = $(".bags");
    if (!root) return;
    const history = PourBeans.summarize(P.db.beans, P.db.brews);
    const flags = [
      ["all", t("All", "全部")],
      ["open", t("In stock", "在喝")],
      ["low", t("Running low", "即将用完")],
      ["empty", t("Finished", "已喝完")],
      ["again", t("Buy again", "值得复购")],
    ];
    root
      .querySelector("header")
      .insertAdjacentHTML(
        "afterend",
        `<div class="p-buttons stock-tabs">${flags.map(([key, text]) => b("stock", text, "", "small", `data-filter="${key}" aria-pressed="${key === "all"}"`)).join("")}</div><p class="no-match" hidden>${t("No bags in this group.", "该分类暂无咖啡豆。")}</p>`,
      );
    for (const el of root.querySelectorAll("article[data-bag]")) {
      const bag = P.db.beans[el.dataset.bag],
        { used, best } = history.get(bag.id);
      const amount = best?.dose || P.current().dose,
        left = bag.weight ? Math.max(0, bag.weight - used) : null;
      const cups = left !== null ? Math.floor(left / amount) : null;
      el.dataset.status = [
        bag.empty || left === 0 ? "empty" : "open",
        !bag.empty && cups !== null && cups <= 2 && left > 0 ? "low" : "",
        bag.buyAgain ? "again" : "",
      ].join(" ");
      const facts = [
        bag.empty || left === 0
          ? t("Finished", "已喝完")
          : cups != null
            ? t(
                cups + " cups at " + amount + " g",
                "约 " + cups + " 杯 · 每杯 " + amount + "g",
                amount + "gで" + cups + "杯分",
              )
            : "",
        bag.roastDate
          ? t(
              dateDays(bag.roastDate) + " d from roast",
              "烘焙后 " + dateDays(bag.roastDate) + " 天",
              "焙煎から" + dateDays(bag.roastDate) + "日",
            )
          : "",
        bag.opened
          ? t(
              "Open " + dateDays(bag.opened) + " d",
              "已开封 " + dateDays(bag.opened) + " 天",
              "開封から" + dateDays(bag.opened) + "日",
            )
          : "",
        bag.price != null ? bag.currency + " " + bag.price : "",
        bag.shop,
        bag.buyAgain ? "♥" : "",
      ];
      $(".bag-info", el).insertAdjacentHTML(
        "beforeend",
        `<div class="stock-info">${h(facts.filter(Boolean).join("　·　"))}</div>${best?.rating ? `<small>${t("Best", "最佳")} · ${h(label(best.brewer))} · ${h(P.spec(best))}</small>` : ""}`,
      );
    }
  };
  P.on("stock", (el) => {
    for (const a of el.parentNode.querySelectorAll("button")) a.setAttribute("aria-pressed", a === el);
    let n = 0;
    for (const row of document.querySelectorAll(".bag[data-status]")) {
      row.hidden = el.dataset.filter !== "all" && !row.dataset.status.split(" ").includes(el.dataset.filter);
      if (!row.hidden) n++;
    }
    $(".no-match").hidden = !!n;
  });
  const axes = () => [
    t("Sweetness", "甜感"),
    t("Acidity", "酸质"),
    t("Bitterness", "苦感"),
    t("Body", "醇厚度"),
    t("Clarity", "干净度"),
    t("Finish", "余韵"),
  ];
  P.axes = axes;
  P.radar = (profiles) => {
    const point = (i, r) => [152 + Math.sin((i * Math.PI) / 3) * r, 116 - Math.cos((i * Math.PI) / 3) * r];
    const shape = (values) => values.map((v, i) => point(i, v * 15).join(",")).join(" ");
    return `<svg class="p-radar" viewBox="0 0 304 234" role="img" aria-label="${h(
      profiles
        .map((values) =>
          axes()
            .map((name, i) => name + " " + values[i])
            .join(", "),
        )
        .join(" / "),
    )}">
 ${[1, 2, 3, 4, 5].map((n) => `<polygon points="${shape(Array(6).fill(n))}" fill="none" stroke="currentColor" opacity=".25"/>`).join("")}
 ${axes()
   .map((a, i) => {
     const [x, y] = point(i, 102);
     return `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="12" fill="currentColor">${a}</text>`;
   })
   .join("")}
 ${profiles.map((v, i) => `<polygon points="${shape(v)}" stroke="var(--plot${i})" fill="var(--plot${i})" fill-opacity=".18" stroke-width="2.5"/>`).join("")}</svg>`;
  };
  P.tasteExtras = (d) => `<div class="p-taste"><div class="p-buttons">
 ${[t("Too sour", "偏酸"), t("Too bitter", "偏苦"), t("Too light", "偏淡"), t("Just right", "刚刚好")].map((v, i) => b("impression", v, "", "small", `data-choice="${i}" aria-pressed="${d.impression === i}"`)).join("")}
 ${P.voiceInput?.("notes") || ""}</div>
 <label class="p-check">${PourUI.toggle(d.remindAt > Date.now(), 'id="later"')}${t("Remind me to taste in 5 minutes while Pour is open", "5 分钟后在 Pour 内提醒品尝")}</label>
 <pour-fold class="p-private"><button type="button" class="pc-summary" aria-expanded="false">${t("Flavor radar · optional", "风味雷达 · 选填")}</button>
 <label class="p-check">${PourUI.toggle(d.tasteProfile, 'id="use-radar"')}${t("Save this profile", "保存这组风味评分")}</label>
 <div id="radar-display"></div>${axes()
   .map((name, i) => `<div class="axis">${name}${PourUI.steps(d.tasteProfile?.[i] || 3, 5, name)}</div>`)
   .join("")}</pour-fold></div>`;
  P.on("impression", (el) => {
    const was = el.getAttribute("aria-pressed") === "true";
    for (const other of el.form.querySelectorAll("[data-choice]"))
      other.setAttribute("aria-pressed", other === el && !was);
  });
  const axisValues = (f) => [...f.querySelectorAll(".axis .pc-steps")].map((el) => +el.dataset.value);
  P.bindNote = (f, mode, d) => {
    const update = () => {
      const values = axisValues(f);
      $("#radar-display", f).innerHTML = P.radar([values]);
    };
    for (const slider of f.querySelectorAll(".axis .pc-steps"))
      slider.oninput = () => {
        PourUI.checked($("#use-radar", f), true);
        update();
      };
    update();
    if (mode === "quick") $(".parse-box", f).insertAdjacentHTML("beforeend", P.voiceInput("note"));
    if (mode === "edit" && d.remindAt > Date.now()) $("#later", f).dataset.at = d.remindAt;
  };
  P.readNote = (f) => {
    const choice = $("[data-choice][aria-pressed=true]", f);
    return {
      impression: choice ? +choice.dataset.choice : null,
      tasteProfile: PourUI.checked($("#use-radar", f)) ? axisValues(f) : null,
      remindAt: PourUI.checked($("#later", f)) ? +$("#later", f).dataset.at || Date.now() + 300000 : null,
    };
  };
  P.singleProfile = (d) =>
    `${d.kit ? `<small>${h([d.kit.grinder, d.kit.mark, d.kit.kettle].filter(Boolean).join(" · "))}</small>` : ""}${Number.isInteger(d.impression) ? `<p>${[t("Too sour", "偏酸"), t("Too bitter", "偏苦"), t("Too light", "偏淡"), t("Just right", "刚刚好")][d.impression]}</p>` : ""}${d.tasteProfile ? P.radar([d.tasteProfile]) : ""}`;
  P.enrich = (d, fresh) => {
    if (!P.editable()) throw Error(P.readOnly());
    const bag = PourCore.bagLookup(P.db.beans)(d);
    const previous = fresh ? null : P.db.brews.find((row) => row.id === d.id);
    if (fresh) d.kit = P.settings.gear || null;
    if (fresh || previous?.beanId !== d.beanId || (!d.beanId && previous?.bean !== d.bean)) {
      delete d.cost;
      d.originSnapshot = bag?.origin || "";
      if (bag?.price != null && bag.weight)
        d.cost = { currency: bag.currency, perGram: bag.price / bag.weight };
    }
    if (d.trial) P.checkTrial(d);
  };
  P.afterSave = () => P.reminders();
  P.reminders = () => {
    if (document.hidden || P.clock() || P.modal.open) return;
    const due = P.db.brews.find((d) => d.remindAt && d.remindAt <= Date.now());
    const card = $("#p-reminder");
    if (!due) {
      card?.remove();
      return;
    }
    if (card?.dataset.cup === due.id) return;
    card?.remove();
    P.main.insertAdjacentHTML(
      "afterbegin",
      `<aside id="p-reminder" data-cup="${h(due.id)}" class="p-strip" role="status"><b>${t("Time to taste", "该品尝啦")} · ${h(due.bean || label(due.name))}</b>${b("taste-now", t("Rate", "评价"), "star")}${b("snooze", t("+5 min", "+5 分钟"))}${b("dismiss-taste", t("Dismiss", "忽略"), "close", "plain")}</aside>`,
    );
  };
  const handle = async (el) => {
    const d = P.db.brews.find((x) => x.id === el.closest("aside").dataset.cup);
    if (!d) return;
    if (el.dataset.p === "taste-now") return P.editor("edit", d);
    await P.put("brews", { ...d, remindAt: el.dataset.p === "snooze" ? Date.now() + 300000 : null }, d);
    P.render();
    P.reminders();
  };
  for (const key of ["taste-now", "snooze", "dismiss-taste"]) P.on(key, handle);
})(PourAtelier);
