"use strict";
((P) => {
  const { button: b, $, field, choices } = P,
    { t, label, esc: h, copy, uid } = PourUI;
  const keys = ["temp", "grind", "dose", "water"];
  const names = () => [
    t("Temperature", "水温"),
    t("Grind", "研磨刻度"),
    t("Coffee (g)", "粉量 (g)"),
    t("Water (g)", "注水量 (g)"),
  ];
  P.charts = (rows) => {
    const profiles = rows.map((r) => r.tasteProfile);
    const total = Math.max(...rows.map((x) => x.water || 1)),
      time = Math.max(...rows.map((x) => x.duration || 1));
    const lines = rows
      .map((r, i) => {
        let sum = 0;
        const path = r.stages
          .map((s) => {
            sum += s.water;
            return "H" + (34 + (290 * s.at) / time) + "V" + (133 - (108 * sum) / total);
          })
          .join("");
        return r.stages.length
          ? `<path d="M34 133${path} H${34 + (290 * r.duration) / time}" stroke="var(--plot${i})" stroke-width="${3 - i * 0.4}" stroke-dasharray="${["none", "6 3", "2 3"][i]}" fill="none"/>`
          : "";
      })
      .join("");
    return `<div class="p-plots"><div class="legend">${rows.map((r, i) => `<span style="color:var(--plot${i})">${"ABC"[i]} · ${h(label(r.brewer))} ${r.temp}°</span>`).join("")}</div>
 ${
   lines
     ? `<div><svg viewBox="0 0 344 160">
 <path d="M34 25V133H324 M34 79H324 M34 25H324" fill="none" stroke="currentColor" opacity=".24"/>
 <g font-size="11" fill="currentColor"><text x="5" y="16">${total} g</text><text x="31" y="151">0:00</text><text x="324" text-anchor="end" y="151">${PourCore.fmtTime(time)}</text></g>${lines}</svg>
 <small>${t("Cumulative targets at pour start. No line for unknown stages.", "各段起点对应的累计目标，未记录分段时不绘线。")}</small></div>`
     : ""
 }
 ${profiles.every(Boolean) ? P.radar(profiles) : `<small>${t("Rate all six dimensions in each cup to compare profiles.", "每杯补齐六维评分后可叠加比较。")}</small>`}</div>`;
  };
  P.variant = (base, key, value) => {
    const r = copy(base);
    delete r.trial;
    if (!keys.includes(key) || PourMethods.observed(r) || !String(value).trim())
      throw Error(t("Choose a timed recipe and fill each value.", "请选择定时配方并填写每个数值。"));
    r[key] = key === "grind" ? String(value).trim() : Number(value);
    if (key === "water" && r.stages.length) {
      r.stages =
        r.method === "kasuya"
          ? PourMethods.kasuya(r.water, r.balance, r.tail).stages
          : PourCore.scaleStages(r.stages, r.water);
      if (!r.stages.length) throw Error(t("Invalid water total", "水量有误"));
    }
    const error = PourCore.validate(r, t(false, true));
    if (error) throw Error(t(error, error));
    return r;
  };
  const template = (r) =>
    JSON.stringify([
      r.beanId || r.bean,
      r.brewer,
      r.dose,
      r.temp,
      r.water,
      r.grind,
      r.count,
      r.stages.map((s) => [s.at, s.water]),
    ]);
  P.checkTrial = (d) => {
    if (template(d) !== d.trial.spec)
      throw Error(
        t(
          "A locked setting changed. Restore it or detach this cup.",
          "锁定参数已更改，请恢复或取消关联本次实验。",
        ),
      );
  };
  const active = () => P.snapshot.lab?.value;
  const results = (lab) =>
    lab.variants.map(
      (r, i) =>
        P.db.brews
          .filter((x) => x.trial?.id === lab.id && x.trial?.index === i)
          .sort((a, b) => b.rating - a.rating)[0],
    );
  P.trialBanner = () => {
    const lab = active(),
      r = P.current();
    if (!lab && !r.trial) return;
    $(".p-resume").insertAdjacentHTML(
      "afterend",
      `<div class="p-strip trial-note">${h(lab?.name || r.trial?.title)} · ${r.trial ? "ABC"[r.trial.index] : results(lab).filter(Boolean).length + " / 3"}
 ${b("lab", t("Experiment", "实验详情"), "compare")}${r.trial ? b("detach", t("Leave trial", "取消关联"), "close", "plain") : ""}</div>`,
    );
  };
  P.on("detach", () => {
    delete P.current().trial;
    P.render();
  });
  async function setLab(value) {
    const data = { id: "lab", value };
    await PourStore.put("settings", data, P.snapshot.lab || null);
    P.snapshot.lab = data;
    P.render();
  }
  P.on("lab", () => (active() ? labView() : newLab()));
  function newLab() {
    const r = P.current();
    if (PourMethods.observed(r) || PourCore.validate(r))
      return P.popup(
        t("Experiment", "实验室"),
        t("Choose a timed recipe with known water first.", "请先选择有明确注水量的定时配方。"),
      );
    P.popup(
      t("Change one variable", "单变量冲煮实验"),
      `<p>${h(r.bean || label(r.name))} · ${h(P.spec(r))}</p>
 <label class="field">${t("Variable", "实验变量")}${choices(
   keys.map((k, i) => [k, names()[i]]),
   "temp",
   `id="trial-variable"`,
 )}</label><div class="trial-values"></div>
 <small>${t("Three cups share the other targets. Water changes scale the splits. Log the actual time for each cup.", "三杯的其他目标保持一致。更改水量会按比例分段，每杯记录实际用时。")}</small>`,
      b("create-lab", t("Start experiment", "建立实验"), "compare", "primary"),
    );
    const change = () => {
      const k = $("#trial-variable").value;
      $(".trial-values").innerHTML = [-1, 0, 1]
        .map((delta, i) =>
          field(
            "ABC"[i],
            "trial-" + i,
            k === "grind" ? (delta ? "" : r.grind) : r[k] + delta * { temp: 2, dose: 1, water: 15 }[k],
            k === "grind" ? "text" : "number",
            'maxlength="50"',
          ),
        )
        .join("");
    };
    $("#trial-variable").onchange = change;
    change();
  }
  P.on("create-lab", async () => {
    const base = P.current(),
      key = $("#trial-variable").value,
      variants = [0, 1, 2].map((i) => P.variant(base, key, $("#trial-" + i).value));
    if (new Set(variants.map((r) => r[key])).size !== 3)
      throw Error(t("Choose three different values.", "请填写三个不同的值。"));
    await setLab({
      id: uid(),
      name: (base.bean || label(base.name)) + " · " + names()[keys.indexOf(key)],
      key,
      variants,
    });
    labView();
  });
  function labView() {
    const lab = active(),
      done = results(lab),
      rows = lab.variants.map((r, i) => done[i] || r);
    const best = done.filter((x) => x?.rating).sort((a, b) => b.rating - a.rating)[0];
    const lead = best && done.filter((x) => x?.rating === best.rating).length === 1 ? best : null;
    P.popup(
      lab.name,
      `<div class="trial-rows">${rows
        .map(
          (
            r,
            i,
          ) => `<div><b>${"ABC"[i]}　${h(label(r[lab.key]))} ${done[i] ? (r.rating ? "★ " + r.rating : t("Logged", "已记录")) : ""}</b>
 ${b("trial", done[i] ? t("View log", "查看记录") : t("Prepare", "准备冲煮"), "", "small", `data-index="${i}"`)}<small>${h(P.spec(r))}</small></div>`,
        )
        .join("")}</div>
 ${P.charts(rows)}
 <p>${lead ? t("Top rated so far · ", "当前最高分 · ") + "ABC"[lead.trial.index] : t("No sole favorite yet.", "还没有唯一的最高分。")}</p>`,
      (lead ? b("save-best", t("Save top recipe", "保存最佳配方"), "bookmark", "primary") : "") +
        b("close-trial", t("End experiment", "结束实验"), "", "plain"),
      true,
    );
  }
  P.on("trial", (el) => {
    const lab = active(),
      index = +el.dataset.index,
      existing = results(lab)[index];
    if (existing) return P.editor("edit", existing);
    const recipe = copy(lab.variants[index]);
    recipe.trial = { id: lab.id, index, title: lab.name, spec: template(recipe) };
    P.use(recipe);
  });
  P.on("save-best", () =>
    P.saveRecipe(
      results(active())
        .filter((r) => r?.rating)
        .sort((a, b) => b.rating - a.rating)[0],
    ),
  );
  P.on("close-trial", () =>
    P.popup(
      t("End experiment?", "结束本次实验？"),
      t(
        "The comparison closes. Logged cups remain in your journal.",
        "对照面板将关闭，已记录的杯子保留在日记中。",
      ),
      b("end-lab", t("End", "结束"), "check", "primary") + b("lab", t("Back", "返回")),
    ),
  );
  P.on("end-lab", async () => {
    await setLab(null);
    delete P.current().trial;
    P.modal.close();
    P.render();
  });
  const frequent = (list) =>
    [...list.filter(Boolean).reduce((m, v) => m.set(v, (m.get(v) || 0) + 1), new Map())].sort(
      (a, b) => b[1] - a[1],
    );
  P.report = (key, rows, bags) => {
    const dates = {},
      tags = [],
      origins = [],
      prices = new Map(),
      ratings = new Map(),
      lookup = PourCore.bagLookup(bags);
    let grams = 0;
    const brews = rows.filter((r) => P.day(new Date(r.date)).startsWith(key));
    for (const d of brews) {
      const date = P.day(new Date(d.date));
      dates[date] = (dates[date] || 0) + 1;
      grams += d.dose;
      tags.push(...d.tags);
      const bag = lookup(d),
        origin = d.originSnapshot || bag?.origin;
      if (origin) {
        origins.push(origin);
        if (d.rating) {
          const list = ratings.get(origin) || [];
          list.push(d.rating);
          ratings.set(origin, list);
        }
      }
      const cost =
        d.cost ||
        (bag?.price != null && bag.weight
          ? { perGram: bag.price / bag.weight, currency: bag.currency }
          : null);
      if (cost) {
        const p = prices.get(cost.currency) || { n: 0, sum: 0 };
        p.n++;
        p.sum += cost.perGram * d.dose;
        prices.set(cost.currency, p);
      }
    }
    const fav = [...ratings]
      .map(([k, v]) => [k, +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(2), v.length])
      .sort((a, b) => b[1] - a[1] || b[2] - a[2])[0];
    const cost = [...prices]
      .map(([c, n]) => c + " " + (n.sum / n.n).toFixed(2) + " (" + n.n + ")")
      .join(" / ");
    return {
      key,
      dates,
      count: brews.length,
      grams: +grams.toFixed(2),
      cost,
      places: new Set(origins).size,
      dripper: frequent(brews.map((b) => b.brewer))[0]?.[0],
      tags: frequent(tags),
      fav,
      brews,
    };
  };
  const period = () => P.day().slice(0, 7);
  let key = "",
    report;
  function stats(periodKey) {
    key = periodKey;
    const annual = key.length === 4,
      r = (report = P.report(key, P.db.brews, P.db.beans));
    const months = annual
      ? Array.from({ length: 12 }, (_, i) => key + "-" + String(i + 1).padStart(2, "0"))
      : [key];
    const calendar = months
      .map((m) => {
        const [y, month] = m.split("-").map(Number),
          len = new Date(y, month, 0).getDate(),
          start = (new Date(y, month - 1, 1).getDay() + 6) % 7;
        return `<div class="heat"><strong>${annual ? m.slice(5) : m}</strong><div>${"<i></i>".repeat(start)}${Array.from(
          { length: len },
          (_, i) => {
            const day = m + "-" + String(i + 1).padStart(2, "0"),
              n = r.dates[day] || 0;
            return `<button type="button" ${!n ? "disabled" : ""} data-p="day" data-date="${day}" aria-label="${day} · ${n}" class="level${Math.min(n, 3)}">${i + 1}</button>`;
          },
        ).join("")}</div></div>`;
      })
      .join("");
    const previous = shiftPeriod(key, -1),
      old = P.report(previous, P.db.brews, P.db.beans);
    const items = [
      [r.count, t("Cups", "杯数")],
      [r.grams + " g", t("Coffee used", "用豆量")],
      [Object.keys(r.dates).length, t("Brew days", "冲煮天数")],
      [r.places, t("Origins", "产地数")],
    ];
    const taste = (report) =>
      report.tags
        .slice(0, 4)
        .map(([tag, n]) => h(label(tag)) + " × " + n)
        .join("　") || "—";
    P.popup(
      t("Coffee journal", "咖啡足迹"),
      `<div class="report-head">${P.art(2)}<div><span>POUR / ${key}</span><h2>${t(annual ? "My coffee year" : "A month in coffee", annual ? "我的咖啡年鉴" : "我的咖啡月报", annual ? "今年のコーヒー" : "今月のコーヒー")}</h2></div></div>
 <div class="p-buttons">${b("period", "←", "", "small", 'data-step="-1"')}<b>${key}</b>${b("period", "→", "", "small", `data-step="1" ${key >= period().slice(0, key.length) ? "disabled" : ""}`)}
 ${b("span", t(annual ? "Monthly" : "Annual", annual ? "按月" : "按年", annual ? "月別" : "年別"), "clock")}</div>
 <div class="p-facts">${items.map(([v, k]) => `<div><strong>${v}</strong><small>${k}</small></div>`).join("")}</div>
 <div class="stat-lines">
 <p>${t("Most used", "常用滤杯")} <b>${h(label(r.dripper || "—"))}</b></p>
 <p>${t("Best rated origin", "最高分产地")} <b>${r.fav ? h(r.fav[0]) + " · " + r.fav[1] + "★ (" + r.fav[2] + ")" : "—"}</b></p>
 <p>${t("Mean bean cost · priced cups", "平均豆成本 · 含价格杯数")} <b>${h(r.cost || "—")}</b></p></div>
 <div class="p-grid ${annual ? "p-year" : ""}">${calendar}</div>
 <h3>${t("Flavor tags", "风味偏好")}</h3><p>${key}　${taste(r)}</p><p>${previous}　${taste(old)}</p>
 <small>${t("Includes only recorded tags. Prices are averaged separately for each currency.", "只统计已选标签。仅按已知豆价估算，不同币种分开计算。")}</small>`,
      b("poster", t("Preview poster", "预览海报"), "share", "primary", r.count ? "" : "disabled") +
        b("lab", t("Lab", "实验室"), "compare"),
      true,
    );
  }
  function shiftPeriod(key, step) {
    if (key.length === 4) return String(+key + step);
    const [y, m] = key.split("-").map(Number);
    return P.day(new Date(y, m - 1 + step, 1)).slice(0, 7);
  }
  P.on("stats", () => stats(period()));
  P.on("period", (el) => stats(shiftPeriod(key, +el.dataset.step)));
  P.on("span", () =>
    stats(key.length === 4 ? (key === period().slice(0, 4) ? period() : key + "-12") : key.slice(0, 4)),
  );
  P.on("day", (el) => {
    const rows = report.brews.filter((r) => P.day(new Date(r.date)) === el.dataset.date);
    P.popup(
      el.dataset.date,
      rows
        .map(
          (r) =>
            `<p><b>${h(r.bean || label(r.name))} · ${r.rating ? "★ " + r.rating : "—"}</b><br>${h(P.spec(r))}</p>`,
        )
        .join(""),
      b("back-report", t("Back", "返回"), "back"),
    );
  });
  P.on("back-report", () => stats(key));
  // The sandbox gives package images an opaque origin. Draw an origin-clean print for export.
  function drawLandscape(c, moment) {
    const ink = "#163847",
      paper = "#f7ebd2",
      red = "#ab3f28";
    const [sky, sun, far, near] = [
      ["#ffdb9b", "#c74421", "#d68c58", "#597674"],
      ["#acd0ca", "#ffedb0", "#78a48b", "#386a69"],
      ["#edaa72", "#ffeab8", "#b05039", "#72424a"],
      ["#24405a", "#ffeaaf", "#365e7d", "#1a5361"],
    ][moment];
    c.fillStyle = paper;
    c.fillRect(0, 0, 1080, 1350);
    c.save();
    c.beginPath();
    c.rect(0, 0, 1080, 575);
    c.clip();
    const disk = (x, y, r, fill) => {
      c.fillStyle = fill;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    };
    const path = (d, fill, stroke, width = 3) => {
      const p = new Path2D(d);
      if (fill) {
        c.fillStyle = fill;
        c.fill(p);
      }
      if (stroke) {
        c.lineWidth = width;
        c.strokeStyle = stroke;
        c.stroke(p);
      }
    };
    c.fillStyle = sky;
    c.fillRect(0, 0, 1080, 575);
    disk(761, 177, 115, sun);
    c.globalAlpha = 0.48;
    for (let i = 0; i < 58; i++)
      path(`M${(i * 541) % 1040} ${(i * 83) % 341}h${23 + (i % 10) * 18}`, null, paper, 1 + (i % 3));
    c.globalAlpha = 1;
    path("M0 340L150 225 212 246 404 61 480 77 548 157 608 185 682 252 884 333 1080 338V580H0Z", far, ink);
    path(
      "M287 173L404 61 480 77 548 157 608 185 538 167 503 129 515 168 436 103 401 141 399 116 325 167 358 128Z",
      paper,
      ink,
    );
    for (let i = 0; i < 19; i++)
      path(`M${305 + i * 9} ${185 + (i % 4) * 9}l${-94 + i * 7} ${112 + (i % 5) * 21}`, null, near, 2);
    path("M0 192Q176 211 355 322Q590 420 799 306T1080 170V600H0Z", near, ink);
    for (let i = 0; i < 27; i++)
      path(
        `M0 ${217 + i * 9}Q178 ${239 + i * 9} 333 ${330 + i * 9}Q590 ${435 + i * 7} 799 ${317 + i * 8}T1080 ${184 + i * 9}`,
        null,
        ink,
        2,
      );
    path("M0 254Q211 424 502 392T1080 295V585H0Z", ink);
    for (let y = 425; y < 630; y += 26)
      for (let x = (y % 52) * 3 - 120; x < 1200; x += 118)
        for (let r = 8; r <= 58; r += 9)
          path(`M${x - r} ${y}a${r} ${r} 0 0 1 ${2 * r} 0`, null, "#537378", 2);
    // Porcelain dripper and server.
    c.save();
    c.translate(114, 160);
    path("M241 209C398 162 375 326 255 312L253 284C344 288 347 201 247 237Z", paper, ink, 7);
    path("M112 159H223L282 333Q281 357 262 358H60Q43 355 47 331Z", paper, ink, 7);
    path("M94 248Q155 226 239 247L266 340H64Z", red, ink, 4);
    path("M26 0H297L201 149H123Z", paper, ink, 8);
    for (let i = 0; i < 9; i++) path(`M${51 + i * 27} 12Q${67 + i * 21} 85 ${129 + i * 8} 144`, null, ink, 5);
    path("M63 149H263V168H63ZM15 -7H307V10H15Z", red, ink, 7);
    c.restore();
    c.restore();
  }
  P.on("poster", () => {
    const r = report;
    P.popup(
      t("Coffee poster", "咖啡海报"),
      `<canvas id="report" width="1080" height="1350"></canvas><small>${t("Only the figures and labels shown here will be exported.", "仅导出此处可见的统计和标签。")}</small>`,
      b("back-report", t("Back", "返回"), "back") +
        b("save-png", t("Save PNG", "保存 PNG"), "download", "primary", "disabled"),
    );
    const canvas = $("#report"),
      c = canvas.getContext("2d");
    drawLandscape(c, P.scene());
    const text = (txt, x, y, size, max, color = "#163847") => {
      c.fillStyle = color;
      c.font = "bold " + size + 'px Georgia, "Songti SC", serif';
      c.fillText(String(txt), x, y, max);
    };
    c.fillStyle = "#163847";
    c.fillRect(0, 575, 1080, 115);
    text("Pour", 55, 659, 80, 400, "#fff4dc");
    text(r.key, 720, 654, 60, 302, "#fff4dc");
    text(t("My coffee ritual", "我的咖啡时光"), 54, 808, 96, 966);
    text(r.count, 60, 967, 119, 271, "#ab3f28");
    text(r.grams, 400, 967, 106, 362);
    text(r.places || Object.keys(r.dates).length, 838, 967, 106, 180);
    text(t("CUPS", "杯咖啡"), 60, 1021, 37, 265);
    text(t("GRAMS", "克咖啡豆"), 400, 1021, 37, 320);
    text(r.places ? t("ORIGINS", "个产地") : t("BREW DAYS", "天冲煮"), 838, 1021, 37, 178);
    c.fillRect(55, 1078, 970, 3);
    text(t("Favorite dripper", "常用滤杯") + "   /   " + label(r.dripper || "—"), 55, 1170, 52, 965);
    text(
      r.tags
        .slice(0, 4)
        .map((x) => label(x[0]))
        .join("  ·  ") || t("Brewed by hand", "手冲时光"),
      55,
      1272,
      52,
      965,
      "#ab3f28",
    );
    $("[data-p=save-png]").disabled = !!window.cove && !P.supports("media.export");
  });
  P.on("save-png", async () => {
    const dataUrl = $("#report").toDataURL("image/png"),
      name = "Pour-" + key + ".png";
    if (P.supports("media.export")) {
      const response = await cove.media.export({ name, dataUrl });
      if (response?.downloaded) P.notify(t("Export started", "已开始导出"));
    } else if (!window.cove) {
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = name;
      a.click();
    }
  });
})(PourAtelier);
