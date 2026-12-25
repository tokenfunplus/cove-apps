// The model writes unescaped Japanese on two labeled lines per card.
// Only complete pairs become editable candidates. They are never saved here.
export function parseReviewCandidates(text) {
  const cards = [];
  let pending = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw
      .trim()
      .replace(/^(?:[-*•]|\d+[.)])\s+/, "")
      .replace(/\*\*/g, "");
    const field = /^(Q(?:uestion)?|A(?:nswer)?)\s*[:：]\s*(.+)$/i.exec(line);
    if (!field) continue;
    const value = field[2].trim();
    if (!value || value.length > 4096) return [];
    if (field[1][0].toUpperCase() === "Q") {
      if (pending !== null) return [];
      pending = value;
    } else {
      if (pending === null) return [];
      cards.push({ question: pending, answer: value });
      pending = null;
    }
    if (cards.length > 10) return [];
  }
  return pending === null ? cards : [];
}
