"use strict";

window.PourMethodView = (() => {
  const { t, icon, btn, esc, label, ratio } = PourUI;
  const { profile, observed, kasuya } = PourMethods;
  const { fmtTime } = PourCore;
  const targetName = (r) => (r.method === "matsuya" ? t("Concentrate", "原液目标") : t("Yield", "成液目标"));
  const target = (r) => r.target || profile(r).target;

  function scene(recipe, bag) {
    return ["kono", "horiguchi", "matsuya", "kasuya"].includes(recipe?.method)
      ? "japan"
      : PourRecommend.originScene(bag?.origin);
  }

  function taste(r) {
    const balance = { sweet: t("Sweet", "偏甜"), even: t("Balanced", "均衡"), bright: t("Bright", "偏酸") };
    const strength = [null, t("Light", "轻盈", "軽め"), t("Medium", "适中", "標準"), t("Full", "浓郁")];
    return t("Tune", "调节") + " · " + balance[r.balance] + " / " + strength[r.tail];
  }
  function checkpoint(r, i) {
    const fraction =
      r.method === "kono"
        ? [0, 1 / 3, 2 / 3, 1][i]
        : r.method === "horiguchi"
          ? [0, 1 / 3, 1][i]
          : i === 2
            ? 1
            : 0;
    return fraction ? Math.round(fraction * target(r)) + " mL" : "";
  }
  function card(r) {
    if (!observed(r))
      return `${r.dose} g · 1:${ratio(r)} · ${r.temp} °C · ${t(r.count + " pours", r.count + " 段", r.count + "投")}`;
    return `${r.dose} g · ${r.temp} °C · ${targetName(r)} ${target(r)} mL`;
  }

  function cues(r, active = -1) {
    return `<ol class="timeline cues">${profile(r)
      .steps.map(
        (
          [en, zh, enText, zhText],
          i,
        ) => `<li class="stage ${i === active ? "active" : i < active ? "past" : ""}">
      <span class="step-no">${i + 1}</span><div class="step-body"><b>${t(en, zh)}</b>${active < 0 ? `<p>${t(enText, zhText)}</p>` : ""}</div>
      ${checkpoint(r, i) ? `<span class="cue-volume">${checkpoint(r, i)}</span>` : ""}</li>`,
      )
      .join("")}</ol>`;
  }

  function info(r, show) {
    const p = profile(r);
    show(
      t(...p.name),
      `<div class="form-body method-info">
      <p>${t(...p.note)}</p>
      ${observed(r) ? `<p class="plan-hint">${t("Watch the server markings. Record the water poured through the coffee separately in grams.", "看下壶刻度判断成液量。萃取时倒进滤杯的水另用秤称重，记录为克。")}</p>${cues(r)}` : ""}
      ${r.method === "kasuya" ? `<p>${t("Give the first pour less water than the second to emphasize sweetness, or more for brighter acidity. Split the rest into more pours for a stronger cup.", "第一段比第二段少，尝试突出甜感，反过来则偏明亮。后 60% 分得越多，浓度通常越高。")}</p>` : ""}
      ${PourGuide.sources(p.sources)}
    </div><div class="form-actions">${btn("cancel", t("Back to recipe", "回到配方"), "primary", "check")}</div>`,
    );
  }

  function adjust(r, show, apply, focus) {
    const { field, number, text } = PourEditor;
    const dialog = show(
      t("Adjust technique", "调整手法"),
      `<form autocomplete="off" novalidate id="method-plan" class="form-body">
      <div class="form-cols">
        ${field(t("Coffee", "粉量"), number("dose", r.dose, "g", 0.1))}
        ${field(t("Water temp", "水温"), number("temp", r.temp, "°C", 0.1))}
        ${field(targetName(r), number("target", target(r), "mL"))}
        ${field(t("Grind", "研磨度"), text("grind", label(r.grind)))}
      </div>
      <p class="plan-hint">${t("Use the markings on the server. Enter actual water and time after brewing. The reference guide stays at its original dose.", "目标看下壶刻度。实际注水和用时在冲完后填写。手法说明保留原始示例。")}</p>
      <p class="warning" role="alert" hidden></p>
      <div class="row">${btn("cancel", t("Cancel", "取消"), "plain")}<button type="button" data-submit class="btn primary">${t("Apply", "应用调整")}</button></div>
    </form>`,
    );
    const form = dialog.querySelector("form");
    for (const [name, min, max] of [
      ["dose", 1, 200],
      ["temp", 40, 100],
      ["target", 1, 3000],
    ]) {
      const input = form.elements.namedItem(name);
      input.required = true;
      input.min = min;
      input.max = max;
    }
    const save = form.querySelector("[data-submit]");
    form.onkeydown = (e) => {
      if (e.key === "Enter" && !e.isComposing && !e.metaKey && !e.ctrlKey && e.target.matches("input")) {
        e.preventDefault();
        save.click();
      }
    };
    save.onclick = () => {
      const invalid = [...form.querySelectorAll("input[required]")].find((el) => !PourUI.validNumber(el));
      if (invalid) {
        const warning = form.querySelector(".warning");
        warning.textContent = t(
          "Check dose (1–200 g), temperature (40–100 °C) and target (1–3000 whole mL).",
          "请核对粉量（1–200 g）、温度（40–100°C）和目标量（1–3000 mL 整数）。",
        );
        warning.hidden = false;
        invalid.focus();
        return;
      }
      const d = Object.fromEntries(new FormData(form));
      apply({
        ...r,
        dose: +d.dose,
        temp: +d.temp,
        target: +d.target,
        grind: d.grind.trim() === label(r.grind) ? r.grind : d.grind.trim(),
      });
    };
    form.elements.namedItem(focus || "dose")?.select();
  }

  function tune(r, show, apply) {
    let balance = r.balance || "even",
      tail = r.tail || 3;
    const opts = (id, heading, items, current) => `<div class="flavour"><b>${heading}</b>
      <div role="group" class="switch" aria-label="${heading}">${items.map(([key, en, zh]) => `<button type="button" class="btn" data-${id}="${key}" aria-pressed="${current === key}">${t(en, zh)}</button>`).join("")}</div></div>`;
    const modal = show(
      t("Tune the 4:6 method", "调节 4:6 风味"),
      `<div class="form-body tuning">
      ${opts(
        "balance",
        t("First 40% · balance", "前 40% · 酸甜"),
        [
          ["sweet", "Sweeter", "偏甜"],
          ["even", "Balanced", "均衡"],
          ["bright", "Brighter", "偏酸"],
        ],
        balance,
      )}
      ${opts(
        "tail",
        t("Last 60% · strength", "后 60% · 浓度"),
        [
          [1, "Light · 1", "轻盈 · 1 段"],
          [2, "Medium · 2", "适中 · 2 段"],
          [3, "Full · 3", "浓郁 · 3 段"],
        ],
        tail,
      )}
      <div aria-live="polite" class="splits"></div>
      <p class="plan-hint">${t("This rebuilds pour weights and times for 3:30, keeping your coffee and water. Wait until nearly drained before pouring again.", "保留粉量和总水量，按 3:30 重新分配每段的水量和时间。上段快滴完再继续。")}</p>
      </div><div class="row form-actions">${btn("cancel", t("Cancel", "取消"), "plain")}${btn("apply-46", t("Use this split", "采用分配"), "primary", "check")}</div>`,
    );
    function preview() {
      const plan = kasuya(r.water, balance, tail);
      modal.querySelector(".splits").innerHTML =
        `<b>${t("Water per pour", "每段注水")} · ${r.water} g</b><div>${plan.stages.map((s) => `<span style="flex-grow:${s.water}">${s.water}</span>`).join("")}</div>`;
    }
    modal.querySelector(".tuning").onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.balance) balance = b.dataset.balance;
      if (b.dataset.tail) tail = +b.dataset.tail;
      b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      preview();
    };
    modal.querySelector("[data-act=apply-46]").onclick = () =>
      apply({ ...r, ...kasuya(r.water, balance, tail) });
    preview();
  }

  function instruction(r, i) {
    if (r.method === "kasuya")
      return i === 0
        ? t("Wet evenly and wait until nearly drained.", "均匀润湿，等水快滴完。")
        : i === 1
          ? t("Complete the first 40%.", "完成前 40% 的注水。")
          : i === r.count - 1
            ? t("Let it drain to finish.", "注完最后一段，等待滴滤。")
            : t("Let the bed drain before the next pour.", "水快滴完再继续。");
    const step = PourMethods.at(r, i);
    return step ? t(step[2], step[3]) : "";
  }

  function live(r, timer) {
    const steps = profile(r).steps,
      i = timer.phase,
      step = steps[i];
    return `<span class="eyebrow">${i + 1} / ${steps.length} · ${checkpoint(r, i) ? t("Server", "下壶") + " " + checkpoint(r, i) : targetName(r) + " " + target(r) + " mL"}</span>
      <h2>${t(step[0], step[1])}</h2><p>${t(step[2], step[3])}</p>
      <div class="row phase-controls">
        ${btn("prev-cue", t("Back", "上一步"), "small", "back", i === 0 ? "disabled" : "")}
        ${i < steps.length - 1 ? btn("next-cue", t("Next step", "下一步"), "primary", "arrow-right", timer.since === null ? "disabled" : "") : btn("finish", t("Finish & log", "完成并记录"), "primary", "check")}
      </div>`;
  }

  function tick(root, r, timer, sec) {
    const i = timer.phase,
      start = timer.phaseStart[i];
    const waiting = r.method === "matsuya" && i === 1;
    const left = 180 - (sec - start);
    root.querySelector("#next").textContent = waiting
      ? left > 0
        ? t("Rest ", "静置剩余 ") + fmtTime(left)
        : t("Ready to pour", "可以续水")
      : t("Step ", "本段 ") + fmtTime(sec - start);
    root
      .querySelector(".track")
      .setAttribute(
        "stroke-dashoffset",
        1 -
          (waiting
            ? Math.min(1, (sec - start) / 180)
            : profile(r).duration
              ? Math.min(1, sec / profile(r).duration)
              : (sec % 60) / 60),
      );
    root.querySelector(".clock-face .eyebrow").textContent =
      timer.since === null ? t("Paused", "暂停中") : t("Elapsed", "总用时");
  }
  return { info, adjust, cues, live, tick, tune, card, instruction, targetName, target, taste, scene };
})();
