"use strict";

// Some small models return one JSON array per question. Parse balanced arrays
// without evaluating code, and apply the same bounds to the combined result.
function parseReviewCandidates(text) {
  const rows = [];
  for (let start = text.indexOf("["); start >= 0; ) {
    let depth = 0,
      quoted = false,
      escaped = false,
      end = -1;
    for (let index = start; index < text.length; index++) {
      const character = text[index];
      if (quoted) {
        if (escaped) escaped = false;
        else if (character === "\\") escaped = true;
        else if (character === '"') quoted = false;
      } else if (character === '"') quoted = true;
      else if (character === "[") depth++;
      else if (character === "]" && --depth === 0) {
        end = index;
        break;
      }
    }
    if (end < 0)
      throw new Error(
        "The model returned incomplete question JSON. Try again.",
      );
    rows.push(...JSON.parse(text.slice(start, end + 1)));
    if (rows.length > 10)
      throw new Error(
        "The model returned too many questions. Try a shorter passage.",
      );
    start = text.indexOf("[", end + 1);
  }
  if (
    !rows.length ||
    rows.some(
      (row) =>
        !row ||
        typeof row.question !== "string" ||
        typeof row.answer !== "string" ||
        !row.question.trim() ||
        !row.answer.trim() ||
        row.question.length > 4096 ||
        row.answer.length > 4096,
    )
  ) {
    throw new Error(
      "The model returned invalid questions. Review the saved AI result in App settings.",
    );
  }
  return rows;
}
