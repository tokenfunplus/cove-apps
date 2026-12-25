"use strict";

window.PourEditor = (() => {
  const { t, icon, esc, btn, ib, ratio, copy, label, localISO } = PourUI;
  const { brewers, fmtTime, parseTime, validate, parseNote, spreadStages, scaleStages } = PourCore;
  const flavors = [
    "Balanced",
    "Sweet",
    "Bright",
    "Floral",
    "Rich",
    "Clean",
    "Citrus",
    "Berry",
    "Honey",
    "Chocolate",
    "Nutty",
    "Sour",
    "Bitter",
    "Dry",
  ];
  const number = (name, value, unit = "", step = 1, hint = "") =>
    `<div class="with-unit"><input type="text" name="${name}" inputmode="${step === 1 ? "numeric" : "decimal"}" step="${step}" value="${esc(value)}" placeholder="${esc(hint)}"><span>${unit}</span></div>`;
  const field = (title, control, cls = "") =>
    `<label class="field ${cls}"><span>${title}</span>${control}</label>`;
  const text = (key, value = "", hint = "", attrs = "") =>
    `<input type="text" name="${key}" value="${esc(value)}" placeholder="${esc(hint)}" maxlength="100" ${attrs}>`;
  const group = (label, items, action, current) =>
    `<div role="group" class="switch" aria-label="${label}">${items.map(([val, title]) => btn(action, title, "", "", `data-opt="${val}" aria-pressed="${val === current}"`)).join("")}</div>`;
  const star = (i, rating) =>
    ib(
      "rate",
      "star",
      t("Rate ", "评分 ") + i + " / 5",
      `data-n="${i}" aria-pressed="${i === rating}"`,
      i <= rating ? "gold" : "",
    );

  function open({ source, mode, beans, focus, show, submit, repeat, previous, hint }) {
    const zh = t(false, true);
    const isPlan = mode === "plan",
      quick = mode === "quick",
      edit = mode === "edit";
    const draft = copy(source);
    if (!isPlan && !edit) {
      const bag = PourBeans.resolveBag(beans, draft.bean, draft.beanId);
      draft.beanId = bag?.id || "";
      if (bag) draft.bean = bag.name;
    }
    const observed = !isPlan && PourMethods.observed(draft);
    const matsuya = observed && draft.method === "matsuya";
    const optional = t("Optional", "选填");
    const yieldLabel = t("Coffee yield", "实际出液量");
    const concentrateLabel = t("Concentrate", "实际原液量");
    const target = draft.target ?? PourMethods.profile(draft)?.target;
    const date = edit ? new Date(draft.date) : new Date();
    let detail = (!quick || !!draft.trial) && draft.stages.length > 0;
    let scale = true,
      fixedRatio = isPlan,
      proportion = draft.water == null ? null : draft.water / draft.dose;
    let before = draft.stages,
      marks = copy(before),
      count = draft.count;
    let appliedNote = "";
    let rating = edit ? draft.rating || 0 : 0;
    const tags = new Set(edit ? draft.tags : []);
    const title = isPlan
      ? t("Adjust recipe", "调整配方")
      : edit
        ? t("Edit brew", "编辑记录")
        : quick
          ? t("Quick log", "快速记录")
          : t("Log brew", "记录这杯");
    const content = `<form autocomplete="off" novalidate id="params">
      <div class="form-body">
        ${hint ? `<p class="plan-hint">${esc(hint)}</p>` : ""}
        ${
          quick
            ? `<div class="parse-box">
          <label class="field"><span>${t("Fill from a short note", "用一句话填写参数")}</span>
            <div class="row"><input name="note" type="text" maxlength="512" placeholder="${observed ? t("180g water 3 pours 2:05", "180克水 3段 2:05") : t("V60 15g 92°C 3 pours 2:05", "V60 15克 92度 3段 2:05")}">${btn("parse", t("Apply", "填入"), "small")}</div>
          </label>
          <small id="parsed" role="status">${observed ? t("Include the water you poured, pour count and total time.", "请写明实际注水量、段数和总用时。") : t("Start with recipe defaults or enter scale readings like 30/125/225.", "默认沿用当前配方。可输入 30/125/225 表示秤上读数。")}</small>
        </div>`
            : ""
        }
        ${
          isPlan
            ? ""
            : `<div class="form-cols">
          ${field(
            t("Coffee beans", "咖啡豆"),
            PourUI.suggest(
              "bean",
              draft.bean,
              t("Optional", "选填"),
              beans.map((b) => [b.name, b.name]),
            ),
          )}
          ${field(t("Brewed on", "冲煮时间"), PourUI.calendar(localISO(date), 'name="date"', true))}
        </div>`
        }
        <div class="form-cols">
          ${field(
            t("Dripper", "滤杯"),
            PourUI.suggest(
              "brewer",
              draft.brewer,
              "V60",
              brewers.map((name) => [name, label(name)]),
            ),
          )}
          ${field(t("Grind / setting", "研磨度或刻度"), text("grind", label(draft.grind), t("Medium or 24 clicks", "中等或 24 格")))}
        </div>
        ${
          observed
            ? `<p class="plan-hint" id="observe-help">${esc(
                matsuya
                  ? t(
                      `Aim for ${target} mL of concentrate. Weigh only the water poured onto the grounds. Record hot water added to the cup after removing the dripper separately.`,
                      `目标是 ${target} mL 原液。注水量只称浇在咖啡粉上的水，移开滤杯后往杯中兑的热水请单独记录。`,
                      "濃縮液" +
                        target +
                        "mLが目標です。粉に注いだお湯のみ量り、後から足したお湯は別に記録します。",
                    )
                  : t(
                      `The target is ${target} mL of coffee. Weigh the water you poured onto the grounds in grams.`,
                      `目标出液量为 ${target} mL。请用克记录实际浇在咖啡粉上的水量。`,
                      "目標の抽出量は" + target + "mLです。粉に注いだ湯量をgで量ります。",
                    ),
              )}</p>`
            : ""
        }
        <div class="form-cols three">
          ${field(t("Coffee", "粉量"), number("dose", draft.dose, "g", 0.1))}
          ${field(observed ? t("Water in", "实际注水量") : t("Water", "水量"), number("water", draft.water, "g"))}
          ${field(t("Water temp", "水温"), number("temp", draft.temp, "°C", 0.1))}
        </div>
        ${
          observed
            ? ""
            : `<div class="ratio-row row">
          <label>${PourUI.toggle(fixedRatio, 'name="keep"')} ${t("Keep ratio when changing dose", "调整粉量时保持粉水比")}</label>
          <label class="ratio-control">1 : <input id="ratio" name="ratio" type="text" step="0.01" inputmode="decimal" value="${ratio(draft)}" aria-label="${t("Water per gram of coffee", "每克咖啡粉的用水量")}"></label>
        </div>`
        }
        <div class="form-cols">
          ${field(
            t("Pours incl. bloom", "段数（含闷蒸）"),
            PourUI.choice(
              Array.from({ length: 12 }, (_, i) => [i + 1, i + 1]),
              count,
              'name="count"',
              t("Choose 1–12", "请选择 1–12 段"),
            ),
          )}
          ${field(t("Total time (m:ss)", "总时长（分:秒）"), text("duration", draft.duration == null ? "" : fmtTime(draft.duration), observed ? "m:ss" : "2:15"))}
        </div>
        ${observed ? `<small>${t("Record your actual brew time and pours. Group short pulses into up to 12 pours if needed.", "按实际用时和注水段数填写。多次小水流可合并记录，最多 12 段。")}</small>` : ""}
        ${
          isPlan
            ? ""
            : `<div class="form-cols">
          ${field(matsuya ? concentrateLabel : yieldLabel, number("yieldMl", edit ? draft.yieldMl : "", "mL", "any", optional), "yield-field")}
          ${matsuya ? field(t("Hot water added", "杯中兑热水"), number("bypassMl", edit ? draft.bypassMl : "", "mL", "any", optional), "bypass-field") : ""}
        </div>`
        }
        <div id="stages"></div>
        ${
          isPlan
            ? ""
            : `<div class="tasting">
          <div class="row"><h3>${t("How was it?", "这杯怎么样？")}</h3><div class="stars"></div></div>
          ${PourAtelier.tasteExtras(edit ? draft : {})}
          <div class="tags">${flavors.map((f) => btn("flavor", label(f), "tag", "", `data-flavor="${f}" aria-pressed="${tags.has(f)}"`)).join("")}</div>
          ${field(t("Tasting notes", "风味笔记"), `<textarea rows="2" name="notes" maxlength="2000" placeholder="${t("What stood out?", "记下这一杯的风味…")}">${edit ? esc(draft.notes) : ""}</textarea>`)}
          ${field(t("Next time", "下次调整"), text("next", edit ? draft.next : "", t("Try one click coarser…", "下次磨粗一格…")))}
          <label class="learn-cup">
            ${PourUI.toggle(!edit || draft.personal !== false, 'name="personal"')}
            <span>${t("Use this rating to personalize recipes", "用这杯的评分和风味来推荐冲法")}</span>
          </label>
        </div>`
        }
      </div>
      <div class="form-actions"><p class="warning" role="alert" hidden></p><div class="row">
        ${quick && previous ? btn("last", t("Use last brew", "套用上杯"), "plain", "repeat") : btn("cancel", t("Cancel", "取消"), "plain")}
        <button class="btn primary" data-submit type="button">${icon("check")}${isPlan ? t("Apply changes", "应用调整") : edit ? t("Save changes", "保存修改") : t("Save brew", "保存记录")}</button>
      </div></div>
    </form>`;
    const modal = show(title, content);
    const form = modal.querySelector("form"),
      input = (n) => form.elements.namedItem(n);
    const $ = (selector) => form.querySelector(selector);
    // Some browsers consider a field visible even when a sticky bar covers it.
    if (!isPlan) PourAtelier.bindNote(form, mode, draft);
    if (draft.trial)
      form
        .querySelector(".form-body")
        .insertAdjacentHTML(
          "afterbegin",
          `<label class="p-check">${PourUI.toggle(true, 'name="linked"')}${t("Keep this cup linked to the experiment", "将这杯保留在实验中")}</label>`,
        );
    function revealField() {
      const field = document.activeElement;
      if (!form.contains(field) || !field.closest(".form-body")) return;
      const top = modal.querySelector(".dialog-header").getBoundingClientRect().bottom;
      const bottom = $(".form-actions").getBoundingClientRect().top;
      const rect = field.getBoundingClientRect();
      if (rect.top < top || rect.bottom > bottom)
        modal.scrollTop += (rect.top + rect.bottom - top - bottom) / 2;
    }
    form.addEventListener("focusin", revealField);
    const warn = (message) => {
      const p = $(".warning");
      p.textContent = t(message, message) || "";
      p.hidden = !message;
      if (message && $(".brew-review")) $(".brew-review").open = true;
      if (message) revealField();
    };
    // After following a recipe, put the tasting first. The plan remains editable in place.
    if (mode === "log" && !observed && draft.water != null) {
      const body = $(".form-body"),
        tasting = $(".tasting"),
        columns = $(".form-cols");
      const review = document.createElement("pour-fold");
      review.className = "brew-review";
      review.innerHTML = `<button type="button" class="pc-summary" aria-expanded="false"><span>${icon("adjust")}${t("Brew details", "冲煮详情")}${icon("chevron-down")}</span><small></small></button><div class="review-fields"></div>`;
      while (columns.nextElementSibling !== tasting) {
        review.lastElementChild.append(columns.nextElementSibling);
      }
      body.append(review);
    }
    function basics() {
      const d = {
        ...draft,
        brewer: input("brewer").value.trim(),
        grind: input("grind").value.trim(),
        count: +input("count").value,
        dose: +input("dose").value,
        water: +input("water").value,
        temp: +input("temp").value,
        duration: parseTime(input("duration").value),
      };
      if (d.grind === label(draft.grind)) d.grind = draft.grind;
      if (!d.brewer || (d.brewer !== source.brewer && d.name === source.name)) {
        d.name = d.brewer;
        d.description = "";
      }
      return d;
    }
    function rescale(stages, water) {
      const { method, balance, tail } = draft;
      if (
        method === "kasuya" &&
        stages.length === draft.count &&
        Number.isInteger(water) &&
        water >= 10 &&
        water <= 3000
      ) {
        const original = stages.reduce((sum, s) => sum + s.water, 0);
        if (Number.isInteger(original) && original >= 10 && original <= 3000) {
          const expected = PourMethods.kasuya(original, balance, tail).stages;
          if (stages.every((s, i) => s.water === expected[i]?.water)) {
            const plan = PourMethods.kasuya(water, balance, tail).stages;
            return stages.map((s, i) => ({ ...s, water: plan[i].water }));
          }
        }
      }
      return scaleStages(stages, water);
    }
    function reconcileMethod(d) {
      const changed = draft.brewer !== d.brewer || (!observed && draft.count !== d.count);
      if (changed) d.description = "";
      const profile = PourMethods.profile(draft);
      if (!profile) {
        // A quick log or a changed schedule no longer describes the original preset.
        const preset = PourCore.presets.find((p) => p.name === d.name && p.brewer === d.brewer);
        if (preset && !PourMethods.matchesPlan(preset, d)) {
          d.name = d.brewer;
          d.description = "";
        }
        return;
      }
      // An observed technique describes what to watch for, independent of the pours recorded.
      if (!changed && observed) return;
      const expected = rescale(draft.stages, d.water);
      if (
        !changed &&
        d.stages.length === d.count &&
        d.stages.every((s, i) => s.at === expected[i]?.at && s.water === expected[i]?.water)
      )
        return;
      if (d.name === profile.name[0]) d.name = d.brewer;
      d.description = "";
      delete d.method;
      delete d.target;
      delete d.balance;
      delete d.tail;
    }
    function readMarks() {
      if (!detail) return [];
      let last = 0;
      return Array.from(form.querySelectorAll(".stage-edit"), (row, i) => {
        const [name, time, grams] = row.querySelectorAll("input");
        const water = +grams.value - (scale ? last : 0);
        last = +grams.value;
        return {
          name:
            name.value.trim() === label(marks[i].name)
              ? marks[i].name
              : name.value.trim() || "Pour " + (i + 1),
          at: parseTime(time.value),
          water,
        };
      });
    }
    function stagesUI() {
      let sum = 0;
      $("#stages").innerHTML = `<div class="row detailed-row">
        <label>${PourUI.toggle(detail, 'name="detail"')} ${t("Pour details", "逐段参数")}</label>
        ${
          detail
            ? group(
                t("Water units", "水量显示"),
                [
                  ["total", t("Scale", "累计")],
                  ["added", t("Added", "新增")],
                ],
                "unit",
                scale ? "total" : "added",
              )
            : ""
        }
      </div>${
        detail
          ? `<div class="stage-edit-title"><span>${t("Step", "步骤")}</span><span>${t("Start", "开始")}</span><span>${scale ? t("Scale (g)", "累计 (g)") : t("Add (g)", "新增 (g)")}</span></div>
        ${marks
          .map((s, i) => {
            sum += s.water;
            return `<div class="stage-edit">
            <input maxlength="44" aria-label="${t("Step", "步骤")} ${i + 1}" value="${esc(label(s.name))}">
            <input aria-label="${t("Start", "开始")} ${i + 1}" value="${s.at == null ? "" : fmtTime(s.at)}" ${i === 0 ? "readonly" : ""}>
            <input aria-label="${t("Grams", "克数")} ${i + 1}" type="text" inputmode="numeric" value="${s.water == null ? "" : scale ? sum : s.water}">
          </div>`;
          })
          .join("")}
        <div class="row stage-total"><small id="tally"></small>${btn("match", t("Use this total", "使用此水量"), "plain small")}</div>`
          : `<small>${t("Store the number of pours only.", "仅保存段数，不记录每段水量和时间。")}</small>`
      }`;
      update();
    }
    function update() {
      const v = basics();
      const summary = $(".brew-review small");
      if (summary)
        summary.textContent = [
          label(v.brewer),
          v.dose + " g",
          v.water + " g",
          v.temp + " °C",
          t(v.count === 1 ? "1 pour" : v.count + " pours", v.count + " 段", v.count + "投"),
          fmtTime(v.duration),
        ].join(" · ");
      if (observed) {
        const same = draft.brewer === v.brewer;
        $("#observe-help").hidden = !same;
        if (matsuya) {
          $(".bypass-field").hidden = !same;
          $(".yield-field > span").textContent = same ? concentrateLabel : yieldLabel;
        }
      }
      if (input("ratio") && document.activeElement !== input("ratio"))
        input("ratio").value = v.dose > 0 && v.water > 0 ? ratio(v) : "";
      if (detail) {
        const stages = readMarks();
        const complete = stages.every((s) => s.water > 0);
        const sum = stages.reduce((n, s) => n + s.water, 0);
        $("#tally").textContent = `${complete ? sum : "—"} / ${v.water || "—"} g`;
        $("#tally").classList.toggle("mismatch", complete && sum !== v.water);
        $("[data-act=match]").hidden = !complete || sum === v.water;
      }
    }
    function drawStars() {
      if (!isPlan) $(".stars").innerHTML = [1, 2, 3, 4, 5].map((i) => star(i, rating)).join("");
    }
    function generate() {
      const { water, duration } = basics();
      marks = observed
        ? Array.from({ length: count }, (_, i) => ({
            name: count === 1 ? "Single pour" : "Pour " + (i + 1),
            at: i ? null : 0,
            water: null,
          }))
        : spreadStages(count, water, duration);
      if (!marks.length) {
        detail = false;
        warn(
          observed
            ? t("Choose the number of pours first.", "请先选择实际注水段数。")
            : t("Check time and water before adding steps.", "请检查总时长和总水量。"),
        );
      }
    }
    function applyNote() {
      if (/(?:ml|毫升)/i.test(input("note").value.normalize("NFKC"))) {
        warn(
          t(
            "Use grams for water. Enter mL in the separate fields below.",
            "注水量请用克。毫升数请在下方单独填写。",
          ),
        );
        return false;
      }
      const current = readMarks();
      const result = parseNote(input("note").value, { ...basics(), stages: current }, zh);
      if (result.error) {
        warn(result.error);
        return false;
      }
      appliedNote = input("note").value.trim();
      const { recipe: r } = result;
      for (const k of ["brewer", "dose", "temp", "water", "count"]) PourUI.setValue(input(k), r[k]);
      input("duration").value = fmtTime(r.duration);
      count = r.count;
      proportion = r.water / r.dose;
      detail = r.stages.length > 0;
      marks =
        observed && result.matched.includes("stages")
          ? r.stages.map((s, i) => ({
              name: "Pour " + (i + 1),
              water: s.water,
              at: i ? (current[i]?.at ?? null) : 0,
            }))
          : r.stages;
      before = copy(marks);
      const summary = {
        brewer: label(r.brewer),
        dose: t(r.dose + " g coffee", "粉 " + r.dose + " g", "粉" + r.dose + "g"),
        water: t(r.water + " g water", "水 " + r.water + " g", "お湯" + r.water + "g"),
        temp: r.temp + " °C",
        count: t(r.count === 1 ? "1 pour" : r.count + " pours", r.count + " 段", r.count + "投"),
        duration: fmtTime(r.duration),
      };
      const recognized = Object.keys(summary).filter((key) => result.matched.includes(key));
      const review = observed
        ? t("Check measurements and pour times.", "请核对实际参数，补齐缺少的分段时间。")
        : detail
          ? t("Check the suggested pour times.", "请核对自动填入的分段时间。")
          : recognized.length < Object.keys(summary).length
            ? t("Other fields are unchanged.", "未提及的参数保持原值。")
            : "";
      $("#parsed").textContent = recognized.map((key) => summary[key]).join(" · ") + "  " + review;
      stagesUI();
      return true;
    }
    form.addEventListener("input", (e) => {
      warn("");
      const name = e.target.name;
      if (name === "ratio") input("water").value = Math.round(+input("dose").value * +input("ratio").value);
      if (name === "dose" && fixedRatio && +input("dose").value > 0)
        input("water").value = Math.round(+input("dose").value * proportion);
      update();
    });
    form.addEventListener("change", (e) => {
      const name = e.target.name;
      const d = basics();
      if (name === "keep") fixedRatio = PourUI.checked(e.target);
      if (name === "ratio" && +input("ratio").value > 0) proportion = +input("ratio").value;
      if (name === "keep" || name === "water" || (name === "dose" && !fixedRatio)) {
        if (d.dose > 0 && d.water > 0) proportion = d.water / d.dose;
      }
      if (name === "count") {
        count = d.count;
        if (detail) {
          generate();
          stagesUI();
        }
      } else if (name === "detail") {
        if (detail) before = readMarks();
        detail = PourUI.checked(e.target);
        if (detail) {
          if (
            before.length &&
            before.length === count &&
            before.at(-1).at < d.duration &&
            before.reduce((n, s) => n + s.water, 0) === d.water
          )
            marks = copy(before);
          else generate();
        }
        stagesUI();
      } else if (
        detail &&
        !observed &&
        (name === "ratio" || name === "water" || (name === "dose" && fixedRatio))
      ) {
        const current = readMarks(),
          scaled = rescale(current, d.water);
        if (scaled.length && current.every((s) => Number.isInteger(s.at))) {
          marks = scaled;
          stagesUI();
        }
      }
    });
    form.addEventListener("keydown", (e) => {
      if (e.target.name === "note" && e.key === "Enter" && !e.isComposing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        warn("");
        applyNote();
      }
    });
    form.addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]");
      if (!b) return;
      warn("");
      const a = b.dataset.act;
      if (a === "parse") applyNote();
      if (a === "last") repeat(previous);
      if (a === "rate") {
        rating = rating === +b.dataset.n ? 0 : +b.dataset.n;
        drawStars();
        $(`[data-n="${b.dataset.n}"]`).focus({ preventScroll: true });
      }
      if (a === "flavor") {
        const f = b.dataset.flavor;
        tags.has(f) ? tags.delete(f) : tags.add(f);
        b.setAttribute("aria-pressed", tags.has(f));
      }
      if (a === "match") {
        input("water").value = readMarks().reduce((n, s) => n + s.water, 0);
        proportion = +input("water").value / +input("dose").value;
        update();
      }
      if (a === "unit") {
        const current = readMarks();
        if (current.some((s) => !Number.isFinite(s.at) || s.water <= 0))
          return warn(t("Check pour times and amounts.", "请检查分段时间和水量。"));
        marks = current;
        scale = b.dataset.opt === "total";
        stagesUI();
      }
    });
    $("[data-submit]").addEventListener("click", async (e) => {
      e.preventDefault();
      if (quick && input("note").value.trim() && input("note").value.trim() !== appliedNote) {
        if (applyNote())
          warn(t("Note applied. Review the values, then save again.", "参数已填入，请核对后再次保存。"));
        return;
      }
      const d = { ...basics(), stages: readMarks() };
      if (observed || (mode === "log" && draft.water == null)) {
        const missing = ["water", "count", "duration"].find((name) => !input(name).value.trim());
        if (missing) {
          warn(
            t(
              "Enter the actual water in grams, pour count and total time.",
              "请填写实际注水克数、段数和总用时。",
            ),
          );
          input(missing).focus();
          return;
        }
      }
      const error = validate(d, zh);
      if (error) return warn(error);
      reconcileMethod(d);
      if (!isPlan) {
        for (const key of ["yieldMl", "bypassMl"]) {
          delete d[key];
          const measure = input(key);
          if (!measure || (key === "bypassMl" && d.method !== "matsuya")) continue;
          if (!measure.value) continue;
          const ml = PourUI.validNumber(measure) ? Number(measure.value) : NaN;
          if (!Number.isFinite(ml) || ml < 0 || (key === "yieldMl" && ml === 0)) {
            warn(
              key === "yieldMl"
                ? t("Enter a coffee yield above 0 mL or leave it blank.", "出液量应大于 0 毫升，也可留空。")
                : t(
                    "Enter 0 mL or more for added hot water, or leave it blank.",
                    "杯中兑热水应为 0 毫升或以上，也可留空。",
                  ),
            );
            measure.focus();
            return;
          }
          d[key] = ml;
        }
        const time = new Date(input("date").value);
        if (!Number.isFinite(time.getTime())) return warn(t("Enter a valid date.", "请填写正确的日期。"));
        d.date =
          input("date").value === localISO(date)
            ? edit
              ? draft.date
              : date.toISOString()
            : time.toISOString();
        d.bean = input("bean").value.trim();
        // Editing tasting notes must not charge a replacement bag for a past brew.
        if (PourBeans.normalize(d.bean) === PourBeans.normalize(draft.bean)) {
          d.beanId = draft.beanId || "";
        } else {
          const bag = PourBeans.resolveBag(beans, d.bean);
          d.beanId = bag?.id || "";
          if (bag) d.bean = bag.name;
        }
        Object.assign(d, {
          rating,
          ...PourAtelier.readNote(form),
          personal: PourUI.checked(input("personal")),
          tags: [...tags],
          notes: input("notes").value.trim(),
          next: input("next").value.trim(),
          lang: PourUI.language(),
        });
      }
      const save = $("button[data-submit]");
      if (save.disabled) return;
      save.disabled = true;
      try {
        if (draft.trial) {
          if (PourUI.checked(input("linked"))) {
            d.trial = draft.trial;
            PourAtelier.checkTrial(d);
          } else delete d.trial;
        }
        await submit(d);
      } catch (err) {
        warn(err.message);
      } finally {
        save.disabled = false;
      }
    });
    stagesUI();
    drawStars();
    if (quick) input("note").focus({ preventScroll: true });
    if (focus && input(focus)) {
      input(focus).focus();
      input(focus).select?.();
    }
  }
  return { open, field, text, number };
})();
