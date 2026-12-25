(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const cove = window.cove;
  let records = [],
    position = 0,
    saved,
    dose,
    signature;
  const shifted = (amount) => +(dose + amount).toFixed(2);

  // Decode only the numeric prefix. The complete, original text stays visible on demand.
  function parse(content) {
    const lines = content.split("\n");
    const match =
      /^(\d+(?:\.\d+)?) g (coffee|咖啡粉|コーヒー粉) · (\d+(?:\.\d+)?) g (?:water|水|お湯) · (\d+(?:\.\d+)?) °C · (\d+) (?:pours?|段|投)$/.exec(
        lines[0],
      );
    if (!match) return null;
    const [, grams, language, water, temp, count] = match;
    if (
      +grams < 1 ||
      +grams > 200 ||
      !Number.isInteger(+water) ||
      +water < 10 ||
      +water > 3000 ||
      +count < 1 ||
      +count > 12 ||
      +temp < 40 ||
      +temp > 100
    )
      return null;
    const stages = [];
    let target = 0;
    for (const line of lines.slice(1, +count + 1)) {
      const stage = /^(\d+:\d\d)\s+\+(\d+) g → (\d+) g (?:on scale|秤上读数|スケール表示)/.exec(line);
      if (!stage) break;
      target += +stage[2];
      if (!+stage[2] || target !== +stage[3]) return null;
      stages.push({ time: stage[1], water: +stage[2] });
    }
    if (stages.length && (stages.length !== +count || target !== +water)) return null;
    const when = lines[stages.length + 1];
    return {
      dose: +grams,
      water: +water,
      temp,
      count: +count,
      stages,
      when,
      ja: language === "コーヒー粉",
      zh: language === "咖啡粉",
    };
  }

  const waterFor = (grams) => Math.round(grams * (saved.water / saved.dose));
  const permitted = (grams) =>
    grams >= 1 &&
    grams <= 200 &&
    waterFor(grams) >= Math.max(10, saved.stages.length) &&
    waterFor(grams) <= 3000;

  function rescale(grams) {
    if (!saved || !permitted(grams)) return;
    dose = grams;
    const water = waterFor(grams);
    $("coffee").textContent = dose + " g";
    $("water").textContent = water + " g";
    $("ratio").textContent = "1:" + +(water / dose).toFixed(2);
    $("minus").disabled = !permitted(shifted(-1));
    $("plus").disabled = !permitted(shifted(1));
    $("reset").hidden = dose === saved.dose;
    $("schedule").hidden = saved.stages.length === 0;
    $("stages").replaceChildren();
    let target = 0;
    for (const stage of PourCore.scaleStages(saved.stages, water)) {
      target += stage.water;
      const row = $("stages").insertRow();
      row.insertCell().textContent = stage.time;
      row.insertCell().textContent = "+" + stage.water + " g";
      row.insertCell().textContent = target + " g";
    }
  }

  function show(index) {
    const record = records[index];
    $("pages").hidden = records.length < 2;
    $("brew").hidden = !record;
    if (!record) {
      const locale = globalThis.navigator?.language?.split("-")[0];
      $("open").textContent =
        locale === "ja" ? "Pourを開く" : locale === "zh" ? "在 Pour 中打开" : "Open Pour";
      $("status").textContent =
        locale === "ja"
          ? "このメッセージに保存された抽出はありません。"
          : locale === "zh"
            ? "此消息没有保存冲煮记录。"
            : "No brews were saved with this message.";
      return;
    }
    position = index;
    saved = parse(record.content);
    const zh = saved?.zh,
      ja = saved?.ja;
    document.documentElement.lang = ja ? "ja-JP" : zh ? "zh-CN" : "en";
    $("eyebrow").textContent = ja ? "保存した抽出" : zh ? "冲煮快照" : "Saved brew";
    $("position").textContent = index + 1 + " / " + records.length;
    $("previous").disabled = index === 0;
    $("next").disabled = index === records.length - 1;
    $("previous").ariaLabel = ja ? "前の記録" : zh ? "上一杯" : "Previous brew";
    $("next").ariaLabel = ja ? "次の記録" : zh ? "下一杯" : "Next brew";
    $("title").textContent = record.label || (ja ? "ハンドドリップ" : zh ? "手冲咖啡" : "Pour-over");
    $("status").textContent = "";
    $("summary").textContent = ja ? "元の記録" : zh ? "原始记录" : "Original log";
    $("original").textContent = record.content;
    const disclose = (show) => {
      $("summary").setAttribute("aria-expanded", show);
      $("original").hidden = !show;
    };
    disclose(!saved);
    $("summary").onclick = () => disclose($("original").hidden);
    $("scale").hidden = !saved;
    $("open").textContent = ja ? "Pourを開く" : zh ? "在 Pour 中打开" : "Open Pour";
    if (!saved) {
      $("detail").textContent = record.detail || "";
      return;
    }
    const pours = saved.count + (ja ? "投" : zh ? " 段" : saved.count === 1 ? " pour" : " pours");
    $("detail").textContent = [
      record.detail?.replace(/ · [\d.]+ g$/, "") || saved.when,
      saved.temp + " °C",
      pours,
    ]
      .filter(Boolean)
      .join(" · ");
    $("coffeeLabel").textContent = ja ? "粉量" : zh ? "粉量" : "Coffee";
    $("waterLabel").textContent = ja ? "湯量" : zh ? "总水量" : "Water";
    $("ratioLabel").textContent = ja ? "粉と湯の比率" : zh ? "粉水比" : "Ratio";
    $("minus").ariaLabel = ja ? "1g減らす" : zh ? "减少一克" : "Use one gram less";
    $("plus").ariaLabel = ja ? "1g増やす" : zh ? "增加一克" : "Use one gram more";
    $("start").textContent = ja ? "開始" : zh ? "起始时间" : "Start";
    $("add").textContent = ja ? "注湯量" : zh ? "注水量" : "Add";
    $("target").textContent = ja ? "スケール表示" : zh ? "秤上读数" : "On scale";
    $("reset").textContent = (ja ? "リセット · " : zh ? "恢复至 " : "Reset to ") + saved.dose + " g";
    rescale(saved.dose);
  }

  function update(context) {
    const snapshot = context.snapshot;
    if (!snapshot) {
      if (!signature) show(0);
      return;
    }
    const next = JSON.stringify(snapshot);
    if (next === signature) return;
    signature = next;
    records = snapshot.items || (snapshot.text ? [{ content: snapshot.text }] : []);
    show(0);
  }

  $("previous").onclick = () => show(position - 1);
  $("next").onclick = () => show(position + 1);
  $("minus").onclick = () => rescale(shifted(-1));
  $("plus").onclick = () => rescale(shifted(1));
  $("reset").onclick = () => rescale(saved.dose);

  async function start() {
    if (!cove) throw new Error("Open this saved brew in Cove Chat.");
    await cove.ready;
    $("open").hidden = !cove.supports("ui.openPanel");
    $("open").onclick = async () => {
      try {
        const result = await cove.ui.openPanel();
        if (!result.ok)
          throw new Error(
            saved?.ja
              ? "アプリメニューからPourを開き直してください。"
              : saved?.zh
                ? "请从应用菜单重新打开 Pour。"
                : "Reopen Pour from the Apps menu.",
          );
      } catch (error) {
        $("status").textContent = error.message;
      }
    };
    update(cove.ui.getContext());
    cove.ui.onContextChange(update);
  }

  start().catch((error) => {
    $("status").textContent = error.message;
  });
})();
