"use strict";

window.PourPalateView = (() => {
  const { t, esc, icon, btn, label } = PourUI;
  const tasteName = (key) => t(...PourPalate.names[key]);
  const title = () => t("My taste", "我的口味");
  const rated = (n) =>
    t(n === 1 ? "1 rated cup" : n + " rated cups", "已评分 " + n + " 杯", n + "杯を評価済み");
  const crest = (key) => (key ? PourRecommendView.crest(key) : PourUI.print.fan);

  function link(info, journal = false) {
    const text = !info.enabled
      ? t("Off", "已关闭")
      : !info.count
        ? t("Rate a cup to get started", "给一杯咖啡评分，开始了解口味")
        : [rated(info.count), info.favorite && tasteName(info.favorite)].filter(Boolean).join(" · ");
    return `<button type="button" data-act="palate" class="${journal ? "journal-palate" : "match-palate"}" aria-haspopup="dialog">
      ${journal ? crest(info.favorite) : icon("heart")}
      <span>${title()}</span>${journal ? `<small>${text}</small>${icon("arrow-right")}` : ""}
    </button>`;
  }

  function summary(info, taste) {
    if (!info.enabled || !info.count) return "";
    const f = info.tastes.find((row) => row.name === info.favorite);
    const why = f
      ? t(
          `${f.high} high-rated cups featured ${tasteName(f.name).toLowerCase()}`,
          `${f.high} 杯高分记录提到${tasteName(f.name)}`,
          tasteName(f.name) + "の特徴がある高評価の記録が" + f.high + "杯あります",
        )
      : t(`Based on ${rated(info.count)}`, `参考了 ${info.count} 杯评分`, rated(info.count) + "の記録から");
    const active = info.automatic && f && taste === f.name;
    return `<button type="button" class="palate-summary" data-act="palate" aria-haspopup="dialog">
      ${icon("book")}<span>${active ? t("For you", "按我的口味") : t("Journal", "冲煮日记")} · ${why}</span>${icon("arrow-right")}
    </button>`;
  }

  function report(info) {
    if (!info.enabled || !info.count) {
      const heading = info.enabled
        ? t("Start with one cup", "从第一杯开始")
        : t("Personalization is off", "已暂停个性化推荐");
      const tip = info.enabled
        ? t(
            "Give a brew 1–5 stars. Add flavor tags or a tasting note to help pick your next recipe. You can rate past brews in the journal.",
            "记录时点亮星星，选几种喝到的风味，或写下品尝感受。也可以在日记里给过去的冲煮补评分。",
          )
        : t(
            "Recipes follow the bean details and the taste you choose. Your journal stays intact.",
            "现在按豆子信息和你选的风味推荐。日记会保留，重新开启即可继续参考过去的评分。",
          );
      return `<section class="palate-intro">${crest()}<div><h3>${heading}</h3><p>${tip}</p></div></section>`;
    }
    const name = info.favorite;
    const heading = name
      ? t(
          "You lean toward " + tasteName(name).toLowerCase(),
          "偏爱" + tasteName(name),
          tasteName(name) + "がお好みのようです",
        )
      : info.high
        ? t("Exploring your tastes", "口味探索中")
        : t("Learning from each cup", "从评分里找线索");
    const intro = `<section class="palate-intro">
      ${crest(name)}<div><h3>${heading}</h3><p>${rated(info.count)} · ${t(info.high + " with 4–5 stars", "其中 " + info.high + " 杯获 4–5 星", "星4～5は" + info.high + "杯")}</p></div>
    </section>`;
    const rows = info.tastes
      .slice(0, 3)
      .map(
        (s) => `<li>
      <span>${tasteName(s.name)}</span>
      <span class="palate-bar" aria-hidden="true"><i style="width:${(100 * s.high) / info.high}%"></i></span>
      <span>${t(s.high === 1 ? "1 cup" : s.high + " cups", s.high + " 杯", s.high + "杯")}</span>
    </li>`,
      )
      .join("");
    const guidance = !name
      ? `<p>${t("Add tags or notes to your 4–5 star cups. A clear favorite takes at least two high ratings with the same flavor.", "给高分杯加上标签或笔记。同一风味至少出现在两杯高分记录中，且偏好明确时，才会自动选中。")}</p>`
      : "";
    const flavors = rows
      ? `<section class="palate-flavors">
      <h4>${t("Flavors in top-rated brews", "高分杯里常见的风味")}</h4>
      <ul>${rows}</ul>${guidance}</section>`
      : guidance;
    const gear = info.dripper;
    const facts = [];
    if (info.aromas.length)
      facts.push(`<div>${icon("leaf")}<span>${t("Aromas in favorites", "高分杯的香气")}</span>
        <b>${info.aromas
          .slice(0, 3)
          .map((s) => esc(label(s.name)) + " × " + s.high)
          .join(" · ")}</b></div>`);
    if (gear)
      facts.push(`<div>${icon("dripper")}<span>${t("Top dripper", "高分滤杯")}</span>
      <b>${esc(label(gear.name))} · ${t(gear.count === 1 ? "1 cup" : gear.count + " cups", gear.count + " 杯", gear.count + "杯")} · ${+(gear.total / gear.count).toFixed(1)}/5</b></div>`);
    if (info.issues.length)
      facts.push(`<div>${icon("droplet")}<span>${t("In 1–2 star cups", "低分杯中提到")}</span>
      <b>${info.issues.map((i) => tasteName(i.name) + " × " + i.count).join(" · ")}</b></div>`);
    return (
      intro + flavors + (facts.length ? `<section class="palate-facts">${facts.join("")}</section>` : "")
    );
  }

  function open(show, info) {
    const mode = t("Personalized recipes", "个性化推荐");
    const help = t("How it works", "推荐如何学习");
    const body = t(
      "Pour uses your ratings on this device. It checks this bag first, then beans of the same roast with a shared process, origin or variety. Other cups help compare drippers and recipes. Flavor tags and simple keywords in English, Chinese or Japanese notes inform the flavor choice.",
      "评分只在本机分析。优先参考同一包豆的记录，再参考烘焙度相同且处理法、产地或品种相近的豆子。其他记录帮助比较冲法和滤杯。风味来自标签与中英日文笔记中的关键词。",
    );
    const details = t(
      "4–5 stars favor a method, 1–2 stars lower its priority and 3 stars are neutral. Unrated and excluded cups are ignored. Edit a brew to change its influence. Picking a flavor overrides automatic selection until you choose “Use my taste” again.",
      "4–5 星提高优先级，1–2 星降低优先级，3 星视为中性。未评分或取消勾选的记录不参与。修改日记即可更新偏好。手选风味后会沿用你的选择，点「按我的口味推荐」恢复自动选择。",
    );
    show(
      title(),
      `<div class="palate">
      <div class="form-body">
        ${report(info)}
        <div class="palate-settings">
          <button type="button" data-act="palate-toggle" role="switch" aria-checked="${info.enabled}">
            <span>${mode}</span><i aria-hidden="true"></i>
          </button>
          <pour-fold><button type="button" class="pc-summary" aria-expanded="false">${help}</button><p>${body}</p><p>${details}</p></pour-fold>
        </div>
        <p class="warning" role="alert" hidden></p>
      </div>
      <div class="form-actions">
        ${info.enabled && info.count ? btn("palate-apply", t("Use my taste", "按我的口味推荐"), "primary big", "fan") : btn("cancel", t("Got it", "知道了"), "primary", "check")}
      </div>
    </div>`,
    );
  }
  return { link, open, summary };
})();
