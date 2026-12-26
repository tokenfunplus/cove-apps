(() => {
  "use strict";

  const get = id => document.getElementById(id);
  const t = PauseLocale.t;
  PauseLocale.register({
    "Pausefold · Timing": "Pausefold · 时长",
    "Opening saved timing…": "正在读取已保存的时长…",
    "Open a saved Pausefold timing summary to compare edits.": "打开已保存的 Pausefold 时长摘要，对比剪辑结果。",
    "Saved {0} → {1}": "已保存 {0} → {1}",
    "{0} s limit": "时长上限 {0} 秒",
    "Try a pause cap": "试调停顿上限",
    "{0} milliseconds": "{0} 毫秒",
    "{0} ms": "{0} 毫秒",
    "{0} s": "{0} 秒",
    "{0} shorter": "缩短 {0}",
    "Within limit": "符合时长要求",
    "{0} over": "超出 {0}",
    "Timing only. The recording stays private.": "仅包含时长信息，不含录音。",
    "No pauses available to adjust.": "没有可以调整的停顿。",
    "Reset": "重置",
    "Use in panel": "在侧栏中使用",
    "Could not open the panel. Your timing is still here.": "无法打开侧栏。调整的时长已保留。",
    "Reopen the saved card in Cove to compare timings.": "请在 Cove 中重新打开已保存的卡片，对比时长。"
  });
  // A frozen Chat card can switch languages independently of the editor.
  PauseLocale.bind(document.body);
  const language = get("language");
  function labelLanguage() {
    const chinese = PauseLocale.current() === "zh";
    language.lang = chinese ? "en" : "zh-CN";
    language.querySelector("span").textContent = chinese ? "English" : "简中";
    language.title = chinese ? "Switch to English" : "切换至简体中文";
    language.setAttribute("aria-label", language.title);
    document.title = t("Pausefold · Timing");
  }
  labelLanguage();
  PauseLocale.onChange(labelLanguage);
  language.onclick = () => PauseLocale.set(PauseLocale.current() === "zh" ? "en" : "zh");

  function savedMessage(key) {
    const update = () => { get("saved").textContent = t(key); };
    PauseLocale.onChange(update);
    update();
  }

  function fitCard() {
    if (!PauseHost.supports("ui.setInlineHeight") || !window.ResizeObserver) return;
    const main = document.querySelector("main");
    let previous;
    new ResizeObserver(() => {
      const next = Math.min(600, Math.max(120, Math.ceil(main.getBoundingClientRect().height)));
      if (previous === next) return;
      previous = next;
      cove.ui.setInlineHeight(next).catch(() => {});
    }).observe(main);
  }

  async function show() {
    await cove.ready;
    fitCard();
    const snapshot = cove.ui.getContext().snapshot;
    const data = PauseHost.timing(snapshot);
    if (!data) {
      const detail = snapshot?.items?.[0]?.detail || snapshot?.text;
      if (detail) get("saved").textContent = detail;
      else savedMessage("Open a saved Pausefold timing summary to compare edits.");
      return;
    }
    const { rate, frames, gaps, capMs, targetSeconds } = data;
    const cap = get("cap");
    cap.max = Math.max(capMs, 200, ...gaps.map(gap => Math.ceil(1000 * (gap.end - gap.start) / rate)));
    cap.value = capMs;
    const seconds = value => t("{0} s", PauseHost.seconds(value, rate));
    const initial = PauseAudio.plan(frames, rate, gaps, capMs);
    get("trial").hidden = false;
    const canTry = gaps.length && capMs >= 200 && Number(cap.max) > 200;
    get("adjust").hidden = !canTry;
    get("reset").hidden = !canTry;

    // A saved card has only timing information. Repaint its small section
    // on slider edits without running a continuous animation in Chat.
    const draw = PauseFallback(get("specimen"));
    const levels = Float32Array.from({length:256}, (_, i) => {
      const gap = gaps[Math.floor(i*gaps.length/256)];
      return gap ? 1000*(gap.end-gap.start)/(cap.max*rate) : 0;
    });

    function paint() {
      const value = canTry ? cap.valueAsNumber : capMs;
      const edit = PauseAudio.plan(frames, rate, gaps, value);
      const over = edit.frames - rate * targetSeconds;
      get("value").textContent = t("{0} ms", value);
      cap.setAttribute("aria-valuetext", t("{0} milliseconds", value));
      get("duration").textContent = seconds(edit.frames);
      get("result").textContent = !targetSeconds ? t("{0} shorter", seconds(edit.removed)) :
        over <= 0 ? t("Within limit") : t("{0} over", seconds(over));
      get("reset").disabled = value === capMs;
      draw({a:.39, b:.53+.24*value/Number(cap.max), levels, seed:gaps.length, time:0,
        energy:0, low:0, high:0, pointerX:0, pointerY:0, progress:-1, stress:0});
    }

    cap.oninput = paint;
    get("reset").onclick = () => {
      cap.value = capMs;
      paint();
      cap.focus();
    };
    const resume = get("continue");
    const panelError = "Could not open the panel. Your timing is still here.";
    resume.hidden = !canTry || !PauseHost.supports("ui.openPanelWithDraft");
    resume.onclick = async () => {
      resume.disabled = true;
      get("error").textContent = "";
      try {
        const draft = JSON.stringify({ version: 1, capMs: cap.valueAsNumber });
        const result = await cove.ui.openPanelWithDraft(draft);
        if (!result?.ok) throw new Error();
      } catch {
        get("error").textContent = t(panelError);
      } finally {
        resume.disabled = false;
      }
    };
    function refresh() {
      get("saved").textContent = t("Saved {0} → {1}", seconds(frames), seconds(initial.frames));
      if (targetSeconds) get("saved").append(document.createElement("br"), t("{0} s limit", targetSeconds));
      if (!canTry) get("hint").textContent = t("No pauses available to adjust.");
      if (get("error").textContent) get("error").textContent = t(panelError);
      paint();
    }
    PauseLocale.onChange(refresh);
    refresh();
  }

  show().catch(() => {
    savedMessage("Reopen the saved card in Cove to compare timings.");
  });
})();
