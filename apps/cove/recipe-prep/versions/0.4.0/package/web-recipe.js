// Store only an address explicitly included with a selection or read by the user.
export function sourceLink(raw) {
  if (typeof raw !== "string" || raw.length > 2048) return "";
  try {
    const url = new URL(raw);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return "";
    const cleaned = url.origin + url.pathname;
    return cleaned.length <= 2048 ? cleaned : "";
  } catch { return ""; }
}

export const practiceSource = [
  "Tomato basil spaghetti",
  "Serves 2",
  "Ingredients",
  "180 g spaghetti",
  "300 g cherry tomatoes",
  "2 cloves garlic",
  "8 leaves basil",
  "Steps",
  "1. Simmer the tomatoes with garlic for 10 minutes.",
  "2. Boil the spaghetti until tender. Drain.",
  "3. Toss the hot pasta with the tomato sauce. Top with basil.",
].join("\n");
