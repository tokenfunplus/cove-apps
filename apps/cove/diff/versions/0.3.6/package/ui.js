import { highlights } from "./engine.js";
export const $ = (s) => document.querySelector(s);
export const root = $("#app");
export let zh = false;
export function language(flag) {
  zh = flag;
  document.documentElement.lang = flag ? "zh-Hans" : "en";
}
export const t = (a, b) => (zh ? b : a);
export const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const paths = {
  search: "M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5",
  redo: "M15 5l6 6-6 6M20 11H9a6 6 0 0 0-6 6v2",
  copy: "M8 8h13v13H8zM16 8V3H3v13h5",
  merge: "M6 4v5q0 3 3 3h10m-4-4 4 4-4 4M6 20v-5q0-3 3-3",
  more: "M5 12h1m5 0h1m5 0h1",
  add: "M5 12h14M12 5v14",
  close: "M6 6l12 12M6 18 18 6",
  history: "M3 5v5h5M3 10a9 9 0 1 1 1 7M12 7v5l3 2",
  file: "M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8m-8 4h5",
  language: "M2 5h12M8 3v2m4 0Q11 14 3 17M5 9q2 5 6 6m1 6 5-13 5 13m-8-4h6",
  export: "M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4",
  split: "M4 4h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V5q0-1 1-1M12 4v16",
  unified: "M4 4h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V5q0-1 1-1M3 12h18",
  options: "M3 6h5m4 0h9M3 18h9m4 0h5M8 3v6m8 6v6M3 12h12m4 0h2M15 9v6",
  edit: "M14 6l4 4M4 20l4-1L20 7q1-1 0-2l-1-1q-1-1-2 0L5 16z",
  up: "M6 15l6-6 6 6",
  down: "M6 9l6 6 6-6",
  left: "M15 6l-6 6 6 6",
  right: "M9 6l6 6-6 6",
  check: "M4 13l5 5L20 6",
  swap: "M3 8h17l-4-4M21 16H4l4 4",
  spark: "M10 4q0 9 8 9-8 0-8 9 0-9-8-9 8 0 8-9ZM19 2v6m-3-3h6",
  chat: "M20 16a3 3 0 0 1-3 3H9l-5 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3zM8 9h8m-8 4h5",
  scan: "M8 3H3v5m13-5h5v5M8 21H3v-5m13 5h5v-5M3 12h18M9 8h6m-6 8h6",
  folder: "M3 19V6a2 2 0 0 1 2-2h5l3 3h6q2 0 2 2v1M3 19h16l3-8H6z",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  trash: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3",
  bookmark: "M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z",
  undo: "M9 5 3 11l6 6M4 11h11a6 6 0 0 1 6 6v2",
  expand: "M4 10V4h6m10 10v6h-6M4 4l6 6m10 10-6-6",
  filter: "M3 6h18M6 12h12m-9 6h6",
};
export const icon = (name) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
  paths[name] +
  '"/></svg>';
export function btn(action, name, label, cls = "", attrs = "") {
  return (
    '<button type="button" data-act="' +
    action +
    '" class="' +
    cls +
    '" title="' +
    esc(label) +
    '" aria-label="' +
    esc(label) +
    '" ' +
    attrs +
    ">" +
    (name ? icon(name) : "") +
    "<span>" +
    esc(label) +
    "</span></button>"
  );
}
export const pressed = (on) => 'aria-pressed="' + !!on + '"';
export const sideName = (i) =>
  i ? t("Revised", "新版") : t("Original", "原版");
export const kind = (c) =>
  c.link !== undefined
    ? t("Moved", "移动")
    : !c.left.length
      ? t("Added", "新增")
      : !c.right.length
        ? t("Removed", "删除")
        : t("Modified", "修改");
export const num = (n) => n.toLocaleString(zh ? "zh-CN" : "en");
export const count = (n) =>
  t(num(n) + (n === 1 ? " change" : " changes"), num(n) + " 处改动");
export const toggleLang = () =>
  btn("language", "language", t("简体中文", "English"), "square");
let timer;
export function notice(message) {
  const el = $("#notice");
  clearTimeout(timer);
  el.textContent = message;
  el.hidden = false;
  timer = setTimeout(() => (el.hidden = true), 4200);
}
export function focus(action, container = document) {
  const item = container.querySelector('[data-act="' + action + '"]');
  if (item?.getClientRects().length) item.focus({ preventScroll: true });
}
export function line(text, runs, side, number, showSpace = false) {
  if (text === undefined) return '<div class="line blank"></div>';
  const html = (runs ?? [[text, false]])
    .map(([s, mark]) => {
      const part = esc(
        showSpace ? s.replaceAll(" ", "·").replaceAll("\t", "→   ") : s,
      );
      return mark ? "<mark>" + part + "</mark>" : part;
    })
    .join("");
  return (
    '<div class="line ' +
    (side < 0 ? "same" : side ? "plus" : "minus") +
    '">' +
    (number ? "<i>" + number + "</i>" : "") +
    '<b aria-hidden="true">' +
    (side < 0 ? "" : side ? "+" : "−") +
    '</b><code dir="auto">' +
    (html || "<em>↵</em>") +
    "</code></div>"
  );
}
export function pair(a, b, i, j, showSpace = false) {
  const runs = highlights(a, b);
  return [line(a, runs[0], 0, i, showSpace), line(b, runs[1], 1, j, showSpace)];
}
export const supports = (key) => window.cove?.supports?.(key) === true;
export function startupError() {
  root.textContent = t(
    "Could not open Diff. Reopen it in Cove.",
    "无法启动 Diff，请在 Cove 中重新打开。",
  );
}
