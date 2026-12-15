import { insight, brief, subject } from "./insights.js";
import { parseItem } from "./engine.js";
import {
  root,
  btn,
  esc,
  focus,
  sideName,
  language,
  t,
  zh,
  toggleLang,
  notice,
  pair,
  pressed,
  supports,
  startupError,
} from "./ui.js";
let records = [],
  pos = 0,
  mode = "both";
function draw() {
  const c = records[pos];
  if (!c) {
    root.innerHTML =
      "<p>" +
      t("No changes were shared with this answer.", "这条回答没有附带改动。") +
      "</p>" +
      toggleLang();
    return;
  }
  const choices = [
    ["both", t("Changes", "对比")],
    ["summary", t("Summary", "摘要")],
    ["before", sideName(0)],
    ["after", sideName(1)],
  ];
  const data = insight(c, zh);
  const rows = [[], []];
  for (let k = 0; k < Math.max(c.left.length, c.right.length); k++) {
    const p = pair(c.left[k], c.right[k]);
    for (const i of [0, 1])
      if ([c.left, c.right][i][k] !== undefined) rows[i].push(p[i]);
  }
  root.innerHTML =
    '<header><div class="clip"><strong>' +
    esc(c.label) +
    "</strong><small>" +
    esc(c.detail) +
    "</small></div><nav>" +
    btn(
      "prev",
      "left",
      t("Previous", "上一处"),
      "square",
      records.length < 2 ? "disabled" : "",
    ) +
    '<output aria-live="polite">' +
    (pos + 1) +
    " / " +
    records.length +
    "</output>" +
    btn(
      "next",
      "right",
      t("Next", "下一处"),
      "square",
      records.length < 2 ? "disabled" : "",
    ) +
    "</nav>" +
    toggleLang() +
    "</header>" +
    '<div class="strip">' +
    choices
      .map(([key, label]) => btn(key, null, label, "", pressed(mode === key)))
      .join("") +
    "</div>" +
    '<section id="excerpt" tabindex="0">' +
    (mode === "summary"
      ? '<div class="summary">' +
        records
          .map((row, i) => {
            const data = insight(row, zh);
            return (
              '<button type="button" data-act="item-' +
              i +
              '" ' +
              pressed(pos === i) +
              "><small>" +
              (i + 1) +
              "</small><span>" +
              esc(
                [subject(row, zh), brief(row, zh)].filter(Boolean).join(" · "),
              ) +
              "</span>" +
              (data ? "<em>" + esc(data.delta) + "</em>" : "") +
              "</button>"
            );
          })
          .join("") +
        "</div>"
      : ((data || c.record) && mode === "both"
          ? '<div class="insight"><strong>' +
            esc(c.record || data.label) +
            "</strong>" +
            (data ? "<em>" + esc(data.delta) + "</em>" : "") +
            "</div>"
          : "") +
        rows
          .map((html, i) => {
            if (mode === (i ? "before" : "after")) return "";
            return (
              '<div class="sample ' +
              (i ? "plus" : "minus") +
              '" ' +
              pressed(pos === i) +
              "><small>" +
              sideName(i) +
              "</small>" +
              (html.join("") || "<p>" + t("No lines", "无内容") + "</p>") +
              "</div>"
            );
          })
          .join("")) +
    "</section><footer>" +
    '<div class="grow">' +
    t("Saved selection", "分享时的快照") +
    " · " +
    records.length +
    "</div>" +
    (supports("ui.requestExpand")
      ? btn("expand", "expand", t("Toggle height", "切换高度"), "square")
      : "") +
    (supports("ui.openPanel")
      ? btn("open", "arrow", t("Open Diff", "打开 Diff"), "border reverse")
      : "") +
    "</footer>";
  root
    .querySelector('.summary [aria-pressed="true"]')
    ?.scrollIntoView({ block: "nearest" });
}
root.onclick = async (e) => {
  const a = e.target.closest("button")?.dataset.act;
  if (!a) return;
  try {
    if (a === "open") return await cove.ui.openPanel();
    if (a === "expand") return await cove.ui.requestExpand();
    if (a === "language") language(!zh);
    else if (a === "next" || a === "prev")
      pos = (pos + (a === "next" ? 1 : -1) + records.length) % records.length;
    else if (a.startsWith("item-")) {
      pos = Number(a.slice(5));
      mode = "both";
      draw();
      focus("both");
      return;
    } else mode = a;
    draw();
    focus(a);
  } catch {
    notice(t("Reopen this view to try again.", "请重新打开此视图后再试。"));
  }
};
root.onkeydown = (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    const keys = ["both", "summary", "before", "after"],
      i = keys.indexOf(e.target.dataset.act);
    const next = e.key === "ArrowRight";
    const action =
      i < 0 ? (next ? "next" : "prev") : keys[(i + (next ? 1 : 3)) % 4];
    root.querySelector('[data-act="' + action + '"]')?.click();
    e.preventDefault();
  }
};
async function start() {
  await cove.ready;
  const snapshot = cove.ui.getContext().snapshot;
  const data = Array.isArray(snapshot?.items) ? snapshot.items : [];
  records = data.map(parseItem).filter(Boolean);
  language(/^(?:行号 |记录 |记录顺序|文件格式)/.test(records[0]?.detail ?? ""));
  draw();
}
start().catch(startupError);
