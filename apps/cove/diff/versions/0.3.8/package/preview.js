import { t, btn, esc, sideName, pressed } from "./ui.js";
import { rangeNeedsReview } from "./workspace.js";
const names = () => ({
  sections: t("Sections", "段落"),
  json: t("JSON paths", "JSON 路径"),
  table: t("Table", "表格"),
  markdown: "Markdown",
  code: t("Code", "代码"),
});
export const formatName = (kind) => names()[kind];
function code(line) {
  const tokens =
    /(\/\/.*|#.*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:let|const|if|else|function|return|var|def|class|public|private|import|from|export|async|await|fn|func|for|in|of|while|true|false|null|int|string|None|True|False|SELECT|WHERE|INSERT|FROM|UPDATE|INTO|AND|OR)\b|\b\d+(?:\.\d+)?\b)/g;
  if (line.length > 2500) return esc(line);
  return line
    .split(tokens)
    .map((text, i) =>
      i % 2
        ? '<span class="' +
          (/^[#/]/.test(text)
            ? "comment"
            : /^["']/.test(text)
              ? "literal"
              : "keyword") +
          '">' +
          esc(text) +
          "</span>"
        : esc(text),
    )
    .join("");
}
export function formatted(view, offset, side) {
  const { kind, rows, key } = view.preview;
  const text = view.doc.texts[side];
  const page = 100;
  const structure = [];
  if (kind === "table" && view.diff.table) {
    const { table, reordered } = view.diff;
    for (const row of reordered) {
      const rank = row.i === row.j;
      structure.push([
        row.key,
        rank
          ? t("Rank among shared records", "共有记录顺位")
          : t("Row number", "行号"),
        String(rank ? row.rank : row.i + 1),
        String(rank ? row.nextRank : row.j + 1),
      ]);
    }
    if (table.a.trailing !== table.b.trailing) {
      const display = (value) =>
        value ? t("Present", "有") : t("Absent", "无");
      structure.push([
        "—",
        t("Final newline", "末尾换行"),
        display(table.a.trailing),
        display(table.b.trailing),
      ]);
    }
  }
  const chunks = rows ? rows.concat(structure) : text.split("\n");
  const range = rangeNeedsReview(view) ? null : view.chatRange;
  if (offset == null)
    offset = range ? Math.floor((rows.length + range.start) / page) : 0;
  offset = Math.max(0, Math.min(offset, Math.ceil(chunks.length / page) - 1));
  const slice = chunks.slice(offset * page, offset * page + page);
  let html = "",
    cells;
  if (rows) {
    const heads = [
      ...(key
        ? [key, t("Field", "字段")]
        : [kind === "sections" ? t("Section", "段落") : t("Path", "路径")]),
      sideName(0),
      sideName(1),
    ];
    html =
      "<p>" +
      (key ? t("Rows matched by ", "按此列匹配行 ") + esc(key) + " · " : "") +
      (structure.length
        ? t(chunks.length + " changes", chunks.length + " 处改动")
        : t(rows.length + " changed values", rows.length + " 处值变动")) +
      (kind === "table" && !view.diff.table
        ? t(
            " · Columns differ. Merge uses text order and saves as TXT.",
            " · 列结构不同。按文本顺序合并，只能导出 TXT。",
          )
        : kind === "json" && !view.doc.options.json
          ? t(
              " · Preview only. Merge edits text and checks JSON on export.",
              " · 路径仅供预览。按文本合并，导出时校验 JSON。",
            )
          : "") +
      "</p>";
    cells =
      "<table><thead><tr>" +
      heads.map((h) => "<th>" + esc(h) + "</th>").join("") +
      "</tr></thead><tbody>" +
      slice
        .map((row, i) => {
          const index = offset * page + i - rows.length;
          const selected = range && index >= range.start && index < range.end;
          return (
            (selected ? '<tr class="inRange">' : "<tr>") +
            row
              .map(
                (v, i) =>
                  '<td class="' +
                  (i === heads.length - 1
                    ? "plus"
                    : i === heads.length - 2
                      ? "minus"
                      : "") +
                  '">' +
                  (v === undefined ? "—" : v === "" ? "∅" : esc(v)) +
                  "</td>",
              )
              .join("") +
            "</tr>"
          );
        })
        .join("") +
      "</tbody></table>";
    html +=
      '<div class="cells" tabindex="0" role="region" aria-label="' +
      esc(formatName(kind)) +
      '">' +
      cells +
      "</div>";
  } else {
    const marked = new Set(
      view.diff.changes.flatMap((c) =>
        (side ? c.right : c.left).map((_, i) => i + (side ? c.j : c.i)),
      ),
    );
    let fence = false;
    const isFence = (s) => /^\s*(?:\x60{3}|~~~)/.test(s);
    for (let i = 0; i < offset * page; i++)
      if (isFence(chunks[i])) fence = !fence;
    html =
      '<div class="strip preview-switch">' +
      [0, 1]
        .map((i) =>
          btn("read-" + i, null, sideName(i), "", pressed(side === i)),
        )
        .join("") +
      "</div><article>" +
      slice
        .map((line, i) => {
          const n = offset * page + i;
          const css = marked.has(n) ? (side ? "plus" : "minus") : "";
          if (kind === "code")
            return (
              '<div class="syntax ' +
              css +
              '"><i>' +
              (n + 1) +
              "</i><code>" +
              code(line) +
              "</code></div>"
            );
          if (isFence(line)) {
            fence = !fence;
            return "";
          }
          if (fence)
            return (
              '<div class="syntax ' +
              css +
              '"><code>' +
              code(line) +
              "</code></div>"
            );
          const heading = line.match(/^(#{1,6})\s+/);
          const tag = heading ? "h" + heading[1].length : "div";
          const escaped = esc(line.slice(heading?.[0].length || 0))
            .replace(/^[-*] /, "• ")
            .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
            .replace(/\x60([^\x60]+)\x60/g, "<code>$1</code>");
          return (
            "<" +
            tag +
            ' class="' +
            css +
            '">' +
            (escaped || "<br>") +
            "</" +
            tag +
            ">"
          );
        })
        .join("") +
      "</article>";
  }
  const pages = Math.max(1, Math.ceil(chunks.length / page));
  const foot =
    pages === 1
      ? ""
      : btn(
          "read-prev",
          "left",
          t("Previous", "上一页"),
          "square",
          offset ? "" : "disabled",
        ) +
        (offset + 1) +
        " / " +
        pages +
        btn(
          "read-next",
          "right",
          t("Next", "下一页"),
          "square",
          offset + 1 < pages ? "" : "disabled",
        );
  return { html, foot, offset, cells };
}
