const { esc, icon, brand, button, notify } = UI;
let savedKey = "",
  initialized = false;
const expanded = new Set();
function snapshotLanguage(content) {
  return Object.keys(languages).find((code) =>
    content.startsWith(Language.text(code, "Name: ", "姓名：")),
  );
}
function record(item) {
  const code = snapshotLanguage(item.content);
  const keys = [
    ["Name: ", "姓名："],
    ["People: ", "人数："],
    ["Session: ", "场次："],
    ["Source: ", "来源："],
    ["Quote: ", "原句："],
  ];
  const labels = keys.map((pair) => Language.text(code, ...pair));
  const index = item.content.indexOf("\n" + labels[4]);
  if (!code || index < 0)
    return {
      name: item.label,
      summary: item.detail || "",
      source: "",
      quote: item.content,
    };
  const lines = item.content.slice(0, index).split("\n");
  const value = (i) => (lines[i] || "").slice(labels[i].length);
  return {
    name: item.label,
    people: value(1),
    session:
      value(2) === Language.text(code, "Unspecified", "未指定") ? "" : value(2),
    source: value(3),
    quote: item.content.slice(index + 1 + labels[4].length),
  };
}
function paint(ctx) {
  const snap = ctx.snapshot || {},
    key = JSON.stringify(snap);
  if (key !== savedKey) {
    expanded.clear();
    savedKey = key;
  }
  const items =
    snap.items ||
    (snap.text
      ? [{ label: L("Saved excerpt", "保存的原文"), content: snap.text }]
      : []);
  if (!initialized && items.length) {
    Language.set(snapshotLanguage(items[0].content));
    initialized = true;
  }
  const rows = items
    .map((item, i) => {
      const r = record(item),
        open = expanded.has(i);
      const summary =
        r.summary ??
        r.people +
          L(" attending · ", " 人 · ") +
          (r.session || L("Unspecified", "未指定"));
      return (
        '<article class="snap-row"><button type="button" class="snap-toggle" data-row="' +
        i +
        '" aria-expanded="' +
        open +
        '"><span class="serial">' +
        String(i + 1).padStart(2, "0") +
        '</span><span class="snap-name">' +
        esc(r.name) +
        '</span><span class="snap-value">' +
        esc(summary) +
        "</span>" +
        icon("next") +
        "</button>" +
        (open
          ? '<div class="snap-detail"><small>' +
            esc(r.source || L("Original excerpt", "来源原句")) +
            "</small><blockquote>" +
            esc(r.quote) +
            "</blockquote></div>"
          : "") +
        "</article>"
      );
    })
    .join("");
  document.querySelector("#card").innerHTML =
    '<div class="ticket"><header>' +
    brand() +
    '<span class="ticket-type">' +
    icon("chat") +
    L("Chat snapshot", "聊天快照") +
    "</span>" +
    langButton() +
    '</header><div class="ticket-title"><h1>' +
    L("Signup roster", "报名名单") +
    "</h1><span>" +
    items.length +
    L(items.length === 1 ? " row" : " rows", " 条记录") +
    "</span></div>" +
    (rows ||
      '<p class="no-results">' +
        L("No rows were attached to this answer.", "此回答没有附带记录。") +
        "</p>") +
    "<footer><span>" +
    icon("check") +
    L("Saved with this reply", "随此回答保存") +
    "</span>" +
    (cove.supports("ui.openPanel")
      ? button("open", L("Open workspace", "打开工作台"), "share", "link")
      : "") +
    "</footer></div>";
}
document.querySelector("#card").onclick = (e) => {
  const row = e.target.closest("[data-row]");
  if (row) {
    const i = Number(row.dataset.row);
    if (expanded.has(i)) expanded.delete(i);
    else expanded.add(i);
    paint(cove.ui.getContext());
    document
      .querySelector('[data-row="' + i + '"]')
      .focus({ preventScroll: true });
    return;
  }
  if (e.target.closest('[data-action="open"]'))
    cove.ui
      .openPanel()
      .catch(() =>
        notify(
          L("Open Rowmark from the chat sidebar.", "请从聊天侧栏打开 Rowmark。"),
        ),
      );
};
bindLanguageMenu((code) => {
  Language.set(code);
  initialized = true;
  paint(cove.ui.getContext());
});
cove.ready.then(() => {
  paint(cove.ui.getContext());
  cove.ui.onContextChange(paint);
});
