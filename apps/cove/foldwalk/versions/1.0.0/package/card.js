import { t, tr, locale, useLanguage, localize, languageLabel } from "./i18n.js";
const $ = (id) => document.getElementById(id);
const make = (tag, text) => {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
};
let item = null,
  rain = false,
  signature;
function render() {
  $("card-data").replaceChildren();
  $("pages").replaceChildren();
  $("front").setAttribute("aria-pressed", String(!rain));
  $("back").setAttribute("aria-pressed", String(rain));
  if (!item) {
    $("card-title").textContent = t("口袋路线");
    $("detail").textContent = "";
    $("card-data").append(make("p", t("这次没有保存路线。")));
    return;
  }
  $("card-title").textContent = item.label;
  $("detail").textContent = item.city
    ? item.city +
      " · " +
      tr(
        item.count + " selected stop" + (item.count === 1 ? "" : "s"),
        "已选 " + item.count + " 站",
      )
    : "";
  for (const block of item.content.split("\n\n")) {
    const [heading, meta, ...notes] = block.split("\n"),
      split = heading.indexOf(" · ");
    if (split < 0) {
      if (!rain) $("card-data").append(make("p", heading));
      continue;
    }
    const backup = notes.find(
      (n) => n.startsWith("雨备：") || n.startsWith("Rain: "),
    );
    if (rain && !backup) continue;
    const row = make("div", "");
    row.className = "card-row";
    const body = make("div", heading.slice(split + 3));
    body.append(
      make(
        "small",
        rain ? backup.replace(/^(雨备：|Rain: )/, "") : (meta ?? ""),
      ),
    );
    if (!rain) {
      const field = notes.find((n) => /^(Note: |笔记：)/.test(n));
      if (field)
        body.append(make("small", field.replace(/^(Note: |笔记：)/, "")));
    }
    row.append(make("time", heading.slice(0, split)), body);
    $("card-data").append(row);
  }
  if (!$("card-data").children.length)
    $("card-data").append(make("p", t("这版折页没有雨天备选。")));
}
$("front").onclick = () => {
  rain = false;
  render();
};
$("back").onclick = () => {
  rain = true;
  render();
};
$("open").onclick = async () => {
  try {
    const r = await cove.ui.openPanel();
    if (!r.ok) throw Error();
  } catch {
    $("open").textContent = t("请从聊天工具打开侧栏");
  }
};
function update(ctx) {
  $("open").hidden = !cove.supports("ui.openPanel");
  const data = ctx.snapshot;
  const id = JSON.stringify(data ?? null);
  if (id === signature) return;
  signature = id;
  const selected = data?.items ?? [];
  if (selected.length) {
    const city = selected[0].content.split("\n")[0];
    item = {
      label: selected[0].detail ?? t("口袋路线"),
      city,
      count: selected.length,
      content: selected
        .map((stop) => stop.content.split("\n").slice(1).join("\n"))
        .join("\n\n"),
    };
    document
      .querySelector(".pocket")
      .classList.toggle(
        "suzhou",
        ["Shanghai", "上海"].includes(city) &&
          selected.some((s) =>
            /Shanghai Postal Museum|Zhapu Road Bridge|Garden Bridge|邮政博物馆|乍浦路桥|外白渡桥/.test(
              s.label,
            ),
          ),
      );
  } else
    item = data?.text ? { label: t("口袋路线"), content: data.text } : null;
  rain = false;
  render();
}
function applyLanguage() {
  localize();
  languageLabel($("language"));
  render();
}
$("language").onclick = () => {
  useLanguage(locale() === "en" ? "zh" : "en");
  applyLanguage();
};
useLanguage("en");
applyLanguage();
cove.ready
  .then(() => {
    update(cove.ui.getContext());
    cove.ui.onContextChange(update);
  })
  .catch(() => {
    $("detail").textContent = t("请重新打开这张折页。");
  });
