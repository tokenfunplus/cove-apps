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
      const b = button(t("route") + " " + String(v.line).padStart(2, "0") + " · " + v.route, () =>
        select(i),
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
        if (cove.supports?.("ui.openPanelWithDraft")) {
          const show = button(
            lang === "zh" ? "\u5728\u5bfc\u56fe\u4e2d\u6253\u5f00" : "Open in map",
            async () => {
              show.disabled = true;
              try {
                await cove.ui.openPanelWithDraft(JSON.stringify({ version: 1, route: index, stop: j }));
              } catch {
                $("cardStatus").textContent = t("error");
              } finally {
                show.disabled = false;
              }
            },
            "open-point",
          );
          show.setAttribute("aria-label", show.textContent + " · " + stop.label);
          item.append(show);
        }
        const source = r.sources?.find((s) => s.id === stop.sourceId);
        if (source && r.sources.length > 1)
          item.append(element("p", "address", [source.title, source.url].filter(Boolean).join(" · ")));
        return item;
      }),
    ]),
  );
  $("address").textContent = [
    r?.sources?.length === 1 && r.sources[0].title !== r.title && r.sources[0].title,
    r?.url,
  ]
    .filter(Boolean)
    .join(" · ");
  $("cardStatus").textContent = "";
}
function select(i) {
  index = i;
  paint();
  $("routes").children[i]?.focus({ preventScroll: true });
}
$("routes").onkeydown = (e) => {
  if (["ArrowRight", "ArrowLeft"].includes(e.key) && records.length) {
    e.preventDefault();
    select((index + (e.key === "ArrowRight" ? 1 : -1) + records.length) % records.length);
  }
};
$("language").onclick = () => {
  lang = lang === "en" ? "zh" : "en";
  paint();
};
function context(ctx) {
  const items = Array.isArray(ctx.snapshot?.items) ? ctx.snapshot.items : [];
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
