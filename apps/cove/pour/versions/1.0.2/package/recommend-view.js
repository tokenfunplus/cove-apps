"use strict";

window.PourRecommendView = (() => {
  const { esc, t, btn, icon, label, ratio } = PourUI;
  const { traits, summarize, grams } = PourBeans;
  const { observed, profile } = PourMethods;
  const { target, targetName } = PourMethodView;
  const { fmtTime } = PourCore;

  // A single ink layer for each crest lets the selected stamp reverse on vermilion.
  const repeat = (n, shape) =>
    Array.from({ length: n }, (_, i) => `<g transform="rotate(${(i * 360) / n} 24 24)">${shape}</g>`).join(
      "",
    );
  const tastes = {
    balanced: [
      "Balanced",
      "均衡",
      repeat(3, `<path d="M24 6c5 0 8 2 11 5-7-3-13 0-12 6 1 7-9 9-12 3C7 14 15 6 24 6Z"/>`) +
        `<circle cx="24" cy="24" r="2.6"/>`,
    ],
    sweet: [
      "Sweet",
      "甜感",
      `<path d="M24 18.8 28.6 21.4V26.6L24 29.2 19.4 26.6V21.4Z"/>` +
        repeat(
          6,
          `<path d="M24 6 29 9V15L24 18 19 15V9ZM24 8.4 21 10.2v3.6l3 1.8 3-1.8v-3.6Z" fill-rule="evenodd"/>`,
        ),
    ],
    bright: [
      "Bright",
      "果酸",
      `<circle cx="24" cy="24" r="16.5" fill="none" stroke="currentColor" stroke-width="2.4"/>` +
        repeat(8, `<path d="M23 21c.5 1 1.5 1 2 0l3-9a13 13 0 0 0-8 0Z"/>`),
    ],
    floral: [
      "Floral",
      "花香",
      repeat(5, `<path d="M24 9.6 27 6C36 9 31 18 26 20L24 13.5 22 20C17 18 12 9 21 6Z"/>`) +
        `<circle cx="24" cy="24" r="3.4"/>`,
    ],
    rich: [
      "Rich",
      "醇厚",
      `<g transform="rotate(34 24 24)">
      <path d="M21.5 9c-11-1-14 21-5 24-3-7 6-17 5.5-24ZM23 10c2 8-7 17-5 24 9 0 12-22 5-24Z"/>
      <path d="M32 16c7 7-4 15-3 23-4-1-5-3-6-5 5-4 6-11 5-17ZM34 16c6 10-4 15-3 23 8-1 12-20 3-23Z"/></g>`,
    ],
    clean: [
      "Clean",
      "干净",
      `<path d="M24 6C19 14 15 17 15 22a9 9 0 0 0 18 0c0-5-4-8-9-16Zm-5 12q0 7 6 10-9-1-6-10Z" fill-rule="evenodd"/>
      <path d="M14 27C-5 37 53 37 34 27M12 35q12 6 24 0" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2"/>`,
    ],
  };

  function crest(key) {
    return `<svg aria-hidden="true" viewBox="0 0 48 48" fill="currentColor">
      <circle class="stamp-paper" cx="24" cy="24" r="22"/>
      <path d="M24 2.3C37 2 46 11 45.8 24.2S36 46.3 23.5 45.7 2 37 2.2 24 12 2 24 2.3Z" stroke="currentColor" stroke-width="1.6" fill="none"/>
      ${tastes[key][2]}
    </svg>`;
  }

  function tasteChoices(taste) {
    const selected = Object.hasOwn(tastes, taste) ? taste : "balanced";
    return Object.entries(tastes)
      .map(([key, [en, zh]]) => {
        const name = t(en, zh);
        const full = t(en, { bright: "明亮果酸", clean: "干净尾韵" }[key] || zh);
        return `<button class="taste" data-act="taste" data-taste="${key}" aria-label="${full}" data-hint="${full}" aria-pressed="${selected === key}">
        ${crest(key)}<span>${name}</span></button>`;
      })
      .join("");
  }

  function parameters(r) {
    const data = [
      [t("Coffee", "粉量"), r.dose, "g"],
      observed(r) ? [targetName(r), target(r), "mL"] : [t("Water", "水量"), r.water, "g"],
      [t("Temp", "水温"), r.temp, "°C"],
      observed(r)
        ? [t("Guide", "引导"), t("Manual", "手动"), ""]
        : [t("Time", "时间"), fmtTime(r.duration), ""],
    ];
    return `<dl class="match-params">${data
      .map(([name, value, unit], index) => {
        const amount = `${value}<small> ${unit}</small>`;
        const edit = !index && !observed(r);
        const button = edit
          ? `<button class="dose-trigger" data-act="resize-dose" aria-haspopup="dialog" aria-label="${t("Adjust dose", "调整粉量")} ${grams(value)}">${amount}</button>`
          : amount;
        return `<div><dt>${name}${edit ? icon("edit") : ""}</dt><dd>${button}</dd></div>`;
      })
      .join("")}</dl>`;
  }

  function steps(r) {
    const cues = observed(r);
    const labels = cues ? profile(r).steps.map(([en, zh]) => t(en, zh)) : r.stages.map((s) => s.water + " g");
    return `<div class="match-steps">
        <span>${icon(cues ? "dripper" : "droplet")}${cues ? t("Technique", "手法") : t("Per pour", "每段注水")}</span>
        <ol>${labels.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
      </div>`;
  }

  function alternatives(choices, index) {
    const items = choices.map(({ recipe }, i) => {
      if (i === index) return "";
      return `<button data-act="match-option" data-index="${i}">
        <span>${esc(label(recipe.name))}${icon("arrow-right")}</span>
        <small>${esc(label(recipe.brewer))} · ${recipe.dose} g</small>
      </button>`;
    });
    return `<section class="match-options">
      <h3>${t("Also worth trying", "也可以试试")}</h3>
      <div>${items.join("")}</div>
    </section>`;
  }

  function resizeDose(show, bag, db, state, apply) {
    const base = state.suggest()[state.index].recipe;
    if (observed(base)) return;
    const initial = state.adjustment?.id === base.id ? state.adjustment.dose : base.dose;
    const left = remaining(bag, db);
    const options = [...new Set([12, 15, 18, 20, base.dose])].sort((a, b) => a - b);
    const dialog = show(
      t("Adjust dose", "调整粉量"),
      `<form autocomplete="off" class="form-body" id="dose-form" novalidate>
      <div class="dose-entry">
        <label class="field"><span>${t("Coffee", "粉量")}</span>${PourEditor.number("dose", initial, "g", 0.1)}</label>
        <span>${icon("arrow-right")}</span>
        <div><span>${t("Total water", "总水量")}</span><output for="dose"></output></div>
      </div>
      <div class="dose-picks">${options.map((value) => `<button class="btn small" type="button" data-grams="${value}">${grams(value)}</button>`).join("")}</div>
      <div class="dose-plan">
        <p>${esc(label(base.name))} · 1:${ratio(base)} · ${t("Time unchanged", "时长不变")}</p>
        <div class="dose-steps"></div>
        <p class="warning" role="alert" hidden></p>
      </div>
      <div class="row">${btn("cancel", t("Cancel", "取消"), "plain")}
      <button type="button" class="btn primary" data-submit>${icon("check")}${t("Apply", "应用调整")}</button></div>
    </form>`,
    );
    const form = dialog.querySelector("form");
    const input = form.elements.namedItem("dose");
    input.id = "dose";
    input.min = 1;
    input.max = 200;
    input.required = true;
    const warning = form.querySelector(".warning");
    const preview = () => {
      const dose = Number(input.value);
      const recipe = PourUI.validNumber(input) && state.suggest({ id: base.id, dose })[state.index].recipe;
      const valid = recipe && recipe.dose === dose;
      form.querySelector("output").textContent = valid ? grams(recipe.water) : "—";
      form.querySelector(".dose-steps").innerHTML = valid ? steps(recipe) : "";
      form
        .querySelectorAll("[data-grams]")
        .forEach((b) => b.setAttribute("aria-pressed", +b.dataset.grams === dose));
      warning.textContent = !valid
        ? t(
            "Use 1–200 g in 0.1 g steps and keep water within 3,000 g.",
            "请填 1–200 g，最多一位小数，总水量不超过 3000 g。",
          )
        : left !== null && dose > left
          ? t(
              "Only " + grams(left) + " left.",
              "这包豆仅剩 " + grams(left) + "。",
              "残りは" + grams(left) + "です。",
            )
          : "";
      warning.hidden = !warning.textContent;
      return valid;
    };
    form.oninput = preview;
    form.querySelector(".dose-picks").onclick = (e) => {
      const button = e.target.closest("[data-grams]");
      if (!button) return;
      input.value = button.dataset.grams;
      preview();
    };
    const save = form.querySelector("[data-submit]");
    input.onkeydown = (event) => {
      if (event.key === "Enter" && !event.isComposing && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        save.click();
      }
    };
    save.onclick = () => {
      if (!preview()) return input.focus();
      dialog.close();
      apply({ id: base.id, dose: Number(input.value) });
    };
    preview();
    input.select();
  }

  function remaining(bag, { beans, brews }) {
    return bag.weight
      ? Math.max(0, +(bag.weight - summarize(beans, brews).get(bag.id).used).toFixed(2))
      : null;
  }

  function render(root, db, state, bag, profileInfo, select) {
    document.body.dataset.scene = PourRecommend.originScene(bag.origin);
    const { beans } = db;
    const { choices, taste } = state;
    const { recipe: r, reasons } = choices[state.index];
    const details = traits(bag).filter(Boolean);
    const left = remaining(bag, db);
    const available = Math.floor(left * 10) / 10;
    const fit =
      !observed(r) && available >= 1
        ? btn(
            "fit-dose",
            t("Use " + grams(available), "按 " + grams(available) + " 换算", grams(available) + "を使う"),
            "small plain",
            "scale",
            `data-grams="${available}"`,
          )
        : "";
    const back =
      state.from === "brew"
        ? t("Brew", "冲煮")
        : state.from === "journal"
          ? t("Journal", "日记")
          : t("Beans", "豆仓");
    const grind = label(r.grind);
    const sub = [
      label(r.brewer),
      t(grind + " grind", grind.replace(/研磨$/, "") + "研磨", grind),
      !observed(r) && "1:" + ratio(r),
    ].filter(Boolean);
    const edit = details.length < 4 ? t("Complete bag details", "补充豆子信息") : t("Edit bag", "编辑豆子");
    root.innerHTML = `<section class="match match-grid">
      <section class="match-input">
        <div class="match-header">
          ${btn("match-back", back, "plain small", "back")}
          <h1>${t("Find a recipe", "风味推荐")}</h1>
          ${PourPalateView.link(profileInfo)}
        </div>
        <div class="match-lot">
          <div class="match-name">${
            beans.length
              ? PourUI.choice(
                  beans.map((b) => [b.id, b.name]),
                  bag.id,
                  `id="match-bag" aria-label="${t("Choose beans", "选择咖啡豆")}"`,
                  bag.name || t("Choose beans", "选择咖啡豆"),
                )
              : `<span>${esc(bag.name || t("No beans selected", "未选豆子"))}</span>`
          }</div>
          <p>${esc(details.join(" · ")) || t("Add the roast and origin to tailor your results.", "填上烘焙度和产地，推荐会更贴合这包豆。")}</p>
          <div class="match-stock">
            ${left === null ? "" : `<small>${icon("bean")}${t(grams(left) + " left", "剩余 " + grams(left), "残り " + grams(left))}</small>`}
            ${btn("match-edit", edit, "small plain", "edit")}
          </div>
        </div>
        <h2 id="choose-taste">${t("What sounds good?", "今天想喝什么风味？")}</h2>
        <div class="tastes" role="group" aria-labelledby="choose-taste">${tasteChoices(taste)}</div>
        ${PourPalateView.summary(profileInfo, taste)}
      </section>
      <section class="match-result">
        <div class="match-lead" data-rank="${state.index}" aria-live="polite" aria-atomic="true">
          <div class="match-rank">${PourUI.print.fan}${state.index === 0 ? t("Top pick", "首选冲法") : t("Alternative " + state.index, "备选冲法 " + state.index, "ほかの候補 " + state.index)}</div>
          <h2 tabindex="-1">${esc(label(r.name))}</h2>
          <p class="match-brewer">${icon("dripper")}${esc(sub.join(" · "))}</p>
          ${parameters(r)}
          ${steps(r)}
          <p class="match-reason">${reasons.map((pair) => esc(t(...pair))).join(t(" ", ""))}</p>
          ${left !== null && left < r.dose ? `<p class="low-stock">${t("Only " + grams(left) + " left.", "仅剩 " + grams(left) + "，不足一份。", "残りは" + grams(left) + "です。")}${fit || btn("match-dose", t("Adjust dose", "调整粉量"), "small plain", "adjust")}</p>` : ""}
        </div>
        <div class="brew-actions">
          ${btn("match-start", t("Start brewing", "开始冲煮"), "primary big", "play")}
          ${btn("match-setup", t("Review", "查看配方"), "plain big", "recipes")}
        </div>
        ${alternatives(choices, state.index)}
      </section>
    </section>`;
    const picker = root.querySelector("#match-bag");
    if (picker) picker.onchange = (event) => select(event.target.value);
  }
  return { render, resizeDose, crest };
})();
