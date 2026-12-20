import { bytes, jsonLines, invalidAssignment } from "./engine.js";
import { parseTable } from "./formats.js";
import { output, status } from "./review.js";

export function inspect(v) {
  const text = output(v),
    size = bytes(text);
  const stats = { new: 0, old: 0, custom: 0, both: 0, pending: 0, flagged: 0 };
  for (const c of v.diff.changes) {
    const d = status(v, c.id);
    stats[d.pick || "pending"]++;
    if (d.flag) stats.flagged++;
  }
  const names = v.doc.names ?? [];
  const suffix = names
    .map((name) => name.match(/\.(txt|md|csv|tsv|json)$/i)?.[1]?.toLowerCase())
    .reverse()
    .find(Boolean);
  let ext = suffix || "txt",
    issue = "";
  const kind = v.preview?.kind;
  if (kind === "json" || suffix === "json") {
    ext = "json";
    try {
      jsonLines(text);
    } catch {
      issue = "json";
    }
  } else if (v.table || suffix === "csv" || suffix === "tsv") {
    const separator = v.table?.sep ?? (suffix === "tsv" ? "\t" : ",");
    ext = v.diff.table ? (separator === "\t" ? "tsv" : "csv") : "txt";
    try {
      const { header, data } = parseTable(text, separator);
      if (!v.table) issue = "schema";
      else {
        const { a, b } = v.table;
        if (
          JSON.stringify(header) !== JSON.stringify(a.header) ||
          JSON.stringify(header) !== JSON.stringify(b.header)
        )
          issue = "schema";
        else if ([...a.data.keys()].some((k) => b.data.has(k) && !data.has(k)))
          issue = "missing";
      }
    } catch {
      issue = "table";
    }
  } else if (invalidAssignment(v.diff, text)) issue = "assignment";
  return { stats, text, size, ext, issue, tooLarge: size > 1048576 };
}
