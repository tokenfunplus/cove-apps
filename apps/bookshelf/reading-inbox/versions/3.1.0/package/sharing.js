import { formatSlip } from "./slip.js";

export const draftLimit = 16 * 1024;
const encoder = new TextEncoder();
export const byteCount = (text) => encoder.encode(text).length;

export function draftText(parts) {
  return parts.filter((part) => part.trim()).join("\n\n");
}

// The host validates the final selection with Go's HTML-safe JSON encoder.
export function selectionBytes(items) {
  return byteCount(JSON.stringify({ items }).replace(/[<>&\u2028\u2029]/gu, "xxxxxx"));
}
function canAttach(item, headroom = 0) {
  // Cove adds the app guide and metadata when extracting attachment lines.
  return selectionBytes([item]) <= draftLimit - headroom && item.content.split("\n").length <= 3900;
}
const fieldNames = {
  passage: ["Passage", "摘录"],
  note: ["Margin note", "旁注"],
  source: ["Source", "来源"],
};
export function snapshotItems(row, lang) {
  const zh = lang === "zh-CN";
  const title = Array.from(row.title);
  const label = title.length > 76 ? title.slice(0, 75).join("") + "…" : row.title;
  const create = (data, section = "") => ({
    label,
    detail: (section || (zh ? "阅读笺" : "Reading slip")) + " · " + row.revisit,
    content: formatSlip({ title: row.title, revisit: row.revisit, ...data }, lang),
  });
  const full = create(row);
  if (canAttach(full)) return [full];

  const parts = [];
  for (const [key, names] of Object.entries(fieldNames)) {
    if (!row[key]) continue;
    const pieces = [];
    // Splitting by code point preserves line breaks and never cuts a surrogate pair.
    function split(text) {
      const section = names[zh ? 1 : 0];
      if (canAttach(create({ [key]: text, section }, section), 160)) {
        pieces.push(text);
        return;
      }
      const chars = Array.from(text);
      const middle = Math.ceil(chars.length / 2);
      split(chars.slice(0, middle).join(""));
      split(chars.slice(middle).join(""));
    }
    split(row[key]);
    pieces.forEach((piece, i) => {
      const section = names[zh ? 1 : 0] + (pieces.length > 1 ? " " + (i + 1) + "/" + pieces.length : "");
      parts.push(create({ [key]: piece, section }, section));
    });
  }
  return parts;
}
