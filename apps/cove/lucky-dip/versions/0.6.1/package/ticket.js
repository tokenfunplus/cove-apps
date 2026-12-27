(() => {
  "use strict";

  // Both the frozen card and its panel handoff accept old and new tickets.
  function read(content) {
    if (typeof content !== "string") return null;
    const current = /^Random selection: ([\s\S]+)\n\nSet: ([^\n]+)\nPicked at: ([^\n]+)$/.exec(content);
    const legacy = current ? null : /^Lucky Dip · ([^\n]+)\n([\s\S]+)\n\nDrawn ([^\n]+)$/.exec(content);
    if (!current && !legacy) return null;
    const [, name, result, date] = current ? [null, current[2], current[1], current[3]] : legacy;
    const drawn = Date.parse(date);
    if (!name.trim() || !result.trim() || !Number.isFinite(drawn)) return null;
    return { name, result, drawn };
  }

  function draft(draw, t) {
    return [
      t("Random selection: ", "抽取结果：", "抽選結果：", "뽑은 결과 · ") + draw.result,
      t("Set: ", "选项组：", "セット：", "선택지 세트 · ") + draw.name,
      t("Picked at: ", "抽取时间：", "抽選日時：", "뽑은 시각 · ") + new Date(draw.drawn).toISOString(),
    ].join("\n");
  }
  globalThis.DipTicket = { read, draft };
})();
