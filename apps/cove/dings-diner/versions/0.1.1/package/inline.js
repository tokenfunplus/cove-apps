(async () => {
  "use strict";
  const find = (selector) => document.querySelector(selector);
  const cove = globalThis.cove;
  const supports = (method) => cove?.supports?.("ui." + method) === true;
  let zh = false;

  function notice(text) {
    find("#notice").textContent = text;
    find("#notice").hidden = !text;
  }

  try {
    if (!cove) throw new Error("Missing saved plan.");
    await cove.ready;
    const { snapshot, surface } = cove.ui.getContext();
    if (surface !== "inline") throw new Error("Open as a saved card.");
    const original = DinerStore.readPlan(snapshot);
    zh = original.lang === "zh";
    const language = zh ? "zh-CN" : "en-US";
    document.documentElement.lang = language;
    const format = (options) => new Intl.DateTimeFormat(language, { timeZone: original.zone, ...options }).format;
    const date = format({ year: "numeric", month: "short", day: "numeric" });
    const shortDate = format({ month: "short", day: "numeric" });
    const time = format({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const saved = original.meal.target;
    const transfer = supports("openPanelWithDraft");
    const panel = find("#panel");
    let shift = 0;

    function show(minutes) {
      const { meal, starts } = DinerStore.readPlan(snapshot, minutes);
      shift = minutes;
      const { target } = meal;
      const movedDay = date(target) !== date(saved);
      const label = (zh ? "原计划" : "Saved plan") + " · " + date(saved);
      find("#original").textContent = label + (shift ? " " + time(saved) : "");
      find("h1").textContent = zh ? time(target) + " 开饭" : "Dinner at " + time(target);
      const rows = meal.dishes.map((dish, index) => ({ dish, start: starts[index] }));
      find("ol").replaceChildren(...rows.sort((a, b) => a.start - b.start).map(({ dish, start }) => {
        const row = document.createElement("li");
        const stamp = document.createElement("time");
        stamp.dateTime = new Date(start).toISOString();
        stamp.textContent = time(start);
        if (date(start) !== date(target)) {
          const day = document.createElement("small");
          day.textContent = shortDate(start);
          stamp.append(day);
        }
        const description = document.createElement("span");
        description.textContent = (zh ? "开始做" : "Start ") + dish.name;
        row.append(stamp, description);
        return row;
      }));
      find("#trial").hidden = !shift;
      find("#trial span").textContent = (zh ? "试排 " : "Trial ") +
        (shift > 0 ? "+" : "−") + Math.abs(shift) + (zh ? " 分钟" : " min") +
        (movedDay ? " · " + date(target) : "");
      find("#earlier").disabled = shift <= -180;
      find("#later").disabled = shift >= 180;
      find("#local").hidden = transfer || !shift;
      notice("");
    }

    if (zh) {
      find("#earlier").textContent = "−10 分钟";
      find("#later").textContent = "+10 分钟";
      find("#reset").textContent = "还原";
      panel.textContent = "在侧栏继续";
    }
    find("#local").textContent = zh ? "调整仅在这张卡片中生效。" : "Time changes stay on this card.";
    find("#earlier").onclick = () => show(shift - 10);
    find("#later").onclick = () => show(shift + 10);
    find("#reset").onclick = () => {
      show(0);
      find("#earlier").focus();
    };
    if (!transfer) panel.textContent = zh ? "打开应用" : "Open App";
    panel.hidden = !transfer && !supports("openPanel");
    panel.onclick = async () => {
      panel.disabled = true;
      try {
        const result = transfer
          ? await cove.ui.openPanelWithDraft(JSON.stringify({ version: 1, shift }))
          : await cove.ui.openPanel();
        if (result?.ok === false) throw new Error("Panel unavailable.");
        notice("");
      } catch {
        notice(zh ? "侧栏未能打开，试排结果仍保留在这里。" : "Couldn’t open the panel. Your trial is still here.");
      } finally {
        panel.disabled = false;
      }
    };
    show(0);
    find("#card").hidden = false;
  } catch {
    notice(zh ? "请在聊天中选择一份保存的开饭计划。" : "Choose a saved Ding’s Diner plan in Chat to try a different serving time.");
  }

  if (supports("setInlineHeight")) {
    let lastHeight;
    const content = find("main");
    const measure = () => {
      const height = Math.min(600, Math.max(120, Math.ceil(content.getBoundingClientRect().height)));
      if (height === lastHeight) return;
      lastHeight = height;
      cove.ui.setInlineHeight(height).catch(() => {});
    };
    if (globalThis.ResizeObserver) new ResizeObserver(measure).observe(content);
    measure();
  }
})();
