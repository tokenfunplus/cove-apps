(() => {
  "use strict";

  const bytes = new TextEncoder();
  // Include the host's JSON escapes when checking a selection or SQL result.
  function size(value) {
    const json = JSON.stringify(value);
    return (
      bytes.encode(json).length +
      (json.match(/[<>&]/g) || []).length * 5 +
      (json.match(/[\u2028\u2029]/g) || []).length * 3
    );
  }

  // Project only the two reviewed strings. A session may also contain private goals.
  function project(input) {
    const { question, line, language, hotel, deadline, sample } = input || {};
    if (
      typeof question !== "string" ||
      !question.trim() ||
      typeof line !== "string" ||
      !line.trim() ||
      !["en", "zh"].includes(language)
    )
      return null;
    const result = { question, line, language, hotel: hotel === true };
    if (!result.hotel && deadline === true) result.deadline = true;
    // Older cards carry the original two scene flags. Only known built-in IDs may be shared.
    if (!result.hotel && !result.deadline && typeof sample === "string" &&
        Object.hasOwn(globalThis.RehearsalScenes?.stories || {}, sample)) result.sample = sample;
    return result;
  }

  function preview(value, limit) {
    const chars = Array.from(value.replace(/\s+/g, " ").trim());
    return chars.length > limit ? chars.slice(0, limit).join("") + "…" : chars.join("");
  }

  function item(card) {
    return {
      label: preview(card.question, 80),
      detail: preview(card.line, 160),
      content: JSON.stringify({ version: 1, ...project(card) }),
    };
  }

  function read(item) {
    if (typeof item?.content !== "string" || item.content.length > 16384) return null;
    try {
      const parsed = JSON.parse(item.content);
      if (parsed?.version === 1 && size({ items: [item] }) <= 16384) return project(parsed);
    } catch {
      // Older or malformed selections have no usable question and reply pair.
    }
    return null;
  }

  globalThis.RehearsalCard = Object.freeze({ project, item, read, size });
})();
