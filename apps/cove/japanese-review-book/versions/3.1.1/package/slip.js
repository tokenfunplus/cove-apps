const fields = [
  ["title", "Title", "标题"],
  ["passage", "Passage", "摘录"],
  ["note", "Margin note", "旁注"],
  ["source", "Source", "来源"],
  ["revisit", "Revisit", "回访"],
  ["portion", "Selected part", "所选部分"],
  ["excerpt", "Excerpt", "所选原文"],
  ["question", "Question", "问题"],
  ["answer", "Answer", "答案"],
  ["due", "Due", "复习日"],
  ["reviews", "Successful recalls", "连续记住次数"],
];
export function formatSlip(row, lang) {
  return fields
    .filter(([key]) => row[key] !== undefined && row[key] !== "")
    .map(([key, en, zh]) => {
      const label = lang === "zh-CN" ? zh : en;
      return (
        label +
        "\n" +
        String(row[key])
          .split("\n")
          .map((line) => "  " + line)
          .join("\n")
      );
    })
    .join("\n\n");
}
export function parseSlip(content) {
  const row = {};
  let key = null;
  for (const line of content.split("\n")) {
    if (line.startsWith("  ") && key) {
      row[key].push(line.slice(2));
      continue;
    }
    if (!line) {
      key = null;
      continue;
    }
    const field = fields.find(([, en, zh]) => en === line || zh === line);
    if (!field) return null;
    key = field[0];
    row.language = line === field[2] ? "zh-CN" : "en";
    row[key] = [];
  }
  for (const [key] of fields) if (row[key]) row[key] = row[key].join("\n");
  return row.title || row.question ? row : null;
}
