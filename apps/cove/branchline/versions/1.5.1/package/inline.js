import { readRecord, subgroups } from "./maps.js";
import { $, words, button, element, langLabel, stationCode } from "./words.js";
let records = [],
  index = 0,
  lang = "en",
  signature;
function paint() {
  const r = records[index],
    t = (k) => words(lang, k);
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  $("language").textContent = langLabel(lang);
  $("frozen").textContent = t("frozen");
  document.body.dataset.tone = ((r?.line ?? 1) - 1) % 3;
  $("cardTitle").textContent = r?.title || t("missing");
  $("routes").replaceChildren(
    ...records.map((v, i) => {
      const b = button(
        t("route") + " " + String(v.line).padStart(2, "0") + " · " + v.route,
        () => select(i),
      );
      b.dataset.tone = (v.line - 1) % 3;
      b.setAttribute("aria-pressed", String(i === index));
      return b;
    }),
  );
  $("cardStops").replaceChildren(
    ...subgroups(r?.stops || []).flatMap(({ name, entries }) => [
      ...(name ? [element("div", "subheading", name)] : []),
      ...entries.map(({ stop, index: j }) => {
        const item = element("div", "cardstop", "");
        item.append(
          element("span", "address-chip", stationCode(r.line - 1, j)),
          element("strong", "", stop.label),
          element("p", "", "“" + stop.quote + "”"),
        );
        return item;
      }),
    ]),
  );
  $("address").textContent = r?.url || "";
}
function select(i) {
  index = i;
  paint();
  $("routes").children[i]?.focus({ preventScroll: true });
}
$("routes").onkeydown = (e) => {
  if (["ArrowRight", "ArrowLeft"].includes(e.key) && records.length) {
    e.preventDefault();
    select(
      (index + (e.key === "ArrowRight" ? 1 : -1) + records.length) %
        records.length,
    );
  }
};
$("language").onclick = () => {
  lang = lang === "en" ? "zh" : "en";
  paint();
};
function context(ctx) {
  const items = ctx.snapshot?.items || [];
  const sig = JSON.stringify(items);
  if (sig === signature) return;
  signature = sig;
  records = items.map(readRecord).filter(Boolean);
  index = 0;
  lang = records[0]?.language === "zh" ? "zh" : "en";
  paint();
}
try {
  await cove.ready;
  context(cove.ui.getContext());
  cove.ui.onContextChange(context);
} catch {
  $("cardTitle").textContent = words(lang, "startup");
}
