import { scenes, cropStyle } from "./scenes.js";
import {
  photosForStop,
  landmarkPostcard,
  landmarkThumb,
  photoURL,
} from "./landmarks.js";
import { snapshotEdition, artwork } from "./cities.js";
import { t, tr, locale, useLanguage, localize, languageLabel } from "./i18n.js";
const $ = (id) => document.getElementById(id);
const make = (tag, text) => {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
};
let item = null,
  rain = false,
  signature,
  compact = false;
function render() {
  const plate = document.querySelector(".card-print");
  const city = snapshotEdition(
    item?.city,
    item?.printedTitle ?? item?.label,
    item?.stops,
  );
  $("street-credit").hidden = !city?.points || city.illustration === true;
  const selectedPhotos = item?.stops
    ?.map((name) => photosForStop(city, name))
    .find(Boolean);
  const scene = scenes[city?.id],
    detail = $("saved-print");
  detail.hidden = true;
  detail.replaceChildren();
  if (
    scene &&
    !selectedPhotos &&
    !compact &&
    !rain &&
    item?.content
      .split("\n")
      .some((line) => scene.subject.some((name) => line.endsWith(" · " + name)))
  ) {
    const sample = make("span", "");
    sample.className = "saved-cut";
    sample.setAttribute("aria-hidden", "true");
    const [x, y] = scene.point;
    Object.assign(
      sample.style,
      cropStyle(artwork(city), [
        Math.min(x - 14, 69),
        Math.min(y - 17, 62),
        30,
        37,
      ]),
    );
    detail.append(
      sample,
      make(
        "figcaption",
        tr("Print detail · ", "版画局部 · ") + tr(...scene.subject),
      ),
    );
    detail.hidden = false;
  }
  plate.hidden = !item;
  plate.replaceChildren(
    ...Array.from({ length: 4 }, (_, i) => {
      const face = document.createElement("i");
      face.style.backgroundImage =
        'url("' +
        (selectedPhotos ? photoURL(selectedPhotos[0]) : artwork(city)) +
        '")';
      face.style.backgroundPosition = (i * 100) / 3 + "% center";
      return face;
    }),
  );
  plate.classList.add("turn");
  $("card-data").replaceChildren();
  $("card-data").hidden = compact;
  $("expand-stops").textContent = tr("Unfold stops →", "展开站点 →");
  $("collapse-stops").textContent = tr("Fold away stops", "收起站点");
  $("pocket-fold").setAttribute("aria-expanded", String(!compact));
  $("pocket-fold").hidden = !item;
  document.querySelector(".pocket").classList.toggle("compact", compact);
  document.querySelector(".tabs").hidden = compact;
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
  let firstPictured = true;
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
    const field = notes.find((n) => /^(Note: |笔记：)/.test(n));
    const stopName = heading.slice(split + 3);
    const photos = !rain && photosForStop(city, stopName);
    const expandable = !rain && (field || photos);
    const body = make(expandable ? "details" : "div", "");
    const title = make(expandable ? "summary" : "b", stopName);
    title.append(
      make(
        "small",
        rain ? backup.replace(/^(雨备：|Rain: )/, "") : (meta ?? ""),
      ),
    );
    if (photos) {
      title.prepend(landmarkThumb(photos[0]));
      row.classList.add("pictured-stop");
      body.open = firstPictured;
      firstPictured = false;
    }
    body.append(title);
    if (photos) body.append(landmarkPostcard(photos, city, stopName));
    if (field && !rain)
      body.append(make("p", field.replace(/^(Note: |笔记：)/, "")));
    row.append(make("time", heading.slice(0, split)), body);
    $("card-data").append(row);
  }
  if (!$("card-data").children.length)
    $("card-data").append(make("p", t("这版折页没有雨天备选。")));
}
$("pocket-fold").onclick = () => {
  compact = !compact;
  render();
};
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
      printedTitle: selected[0].content
        .split("\n")
        .slice(3)
        .find((line) => /^(Atlas edition: |图集原版：)/.test(line))
        ?.replace(/^(Atlas edition: |图集原版：)/, ""),
      label: selected[0].detail ?? t("口袋路线"),
      city,
      count: selected.length,
      stops: selected.map((s) =>
        s.content.split("\n")[1]?.split(" · ").slice(1).join(" · "),
      ),
      content: selected
        .map((stop) => stop.content.split("\n").slice(1).join("\n"))
        .join("\n\n"),
    };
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
