import { formatSlip } from "./slip.js";

export const draftLimit = 16 * 1024;
const encoder = new TextEncoder();
export const byteLength = (text) => encoder.encode(text).length;

// Cove serializes the reviewed selection using Go's HTML-safe JSON encoding.
export function selectionSize(items) {
  return byteLength(
    JSON.stringify({ items }).replace(/[<>&\u2028\u2029]/g, "______"),
  );
}

export function shareText(question, answer, mode) {
  if (mode === "question") return question;
  if (mode === "answer") return answer;
  return [question, answer].filter(Boolean).join("\n");
}

export function cardSelections(row, lang) {
  const zh = lang === "zh-CN";
  const label = Array.from(row.question).slice(0, 80).join("");
  const whole = {
    label,
    detail: (zh ? "复习" : "Review") + " · " + row.due,
    content: formatSlip(row, lang),
  };
  // Leave headroom for the host attachment's line limit on newline-heavy cards.
  if (
    selectionSize([whole]) <= draftLimit &&
    whole.content.split("\n").length <= 3000
  )
    return [whole];
  const items = [];
  for (const [key, field] of [
    ["question", zh ? "问题" : "Question"],
    ["answer", zh ? "答案" : "Answer"],
  ]) {
    // Bounded chunks fit even if every character requires six escaped bytes.
    // Rejoining the sequence restores the complete field, including whitespace.
    const characters = Array.from(row[key]);
    const part = (excerpt, portion) => ({
      label,
      detail: portion,
      content: formatSlip(
        { title: label, portion, excerpt, due: row.due },
        lang,
      ),
    });
    const fieldItem = part(row[key], field);
    if (
      selectionSize([fieldItem]) <= draftLimit &&
      fieldItem.content.split("\n").length <= 3000
    ) {
      items.push(fieldItem);
      continue;
    }
    const total = Math.ceil(characters.length / 1200);
    for (let i = 0; i < total; i++) {
      const excerpt = characters.slice(i * 1200, (i + 1) * 1200).join("");
      items.push(part(excerpt, field + " · " + (i + 1) + "/" + total));
    }
  }
  return items;
}
