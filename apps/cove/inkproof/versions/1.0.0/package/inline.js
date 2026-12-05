"use strict";
const byId = (id) => document.getElementById(id);
let records = [],
  selected = 0,
  proof = "A",
  signature = "";
const makeButton = (label, handler, style) => {
  const el = document.createElement("button");
  el.type = "button";
  el.textContent = label;
  el.className = style;
  el.onclick = handler;
  return el;
};
function show() {
  const p = records[selected];
  if (!p) return;
  const zh = p.language === "zh";
  document.documentElement.lang = zh ? "zh-CN" : "en";
  byId("frozen-label").textContent = zh ? "已选校样" : "Saved proof";
  byId("card-name").textContent = p.name;
  byId("card-tabs").replaceChildren(
    ...["A", "B"].map((k) => {
      const btn = makeButton(
        (zh ? "打样 " : "Proof ") + k,
        () => {
          proof = k;
          show();
          byId("card-tabs")
            .querySelector("[aria-pressed=true]")
            .focus({ preventScroll: true });
        },
        "",
      );
      btn.setAttribute("aria-pressed", String(k === proof));
      return btn;
    }),
  );
  Press.draw(byId("card-art"), p, { proof });
  const colors = p.proofs[proof],
    names = zh
      ? ["底色", "强调色", "标题色", "纸色"]
      : ["Ground", "Accent", "Text", "Paper"];
  byId("card-swatches").replaceChildren(
    ...colors.map((color, i) => {
      const row = document.createElement("div");
      row.className = "card-sw";
      const ink = document.createElement("i");
      ink.style.backgroundColor = color;
      const code = document.createElement("span");
      code.textContent = color;
      row.append(ink, document.createTextNode(names[i]), code);
      return row;
    }),
  );
  byId("card-ratio").textContent =
    (zh ? "标题对比度 " : "Headline contrast ") +
    Ink.contrast(colors[0], colors[2]).toFixed(2) +
    ":1";
  const pages = byId("pages");
  pages.replaceChildren();
  if (records.length > 1) {
    const move = (delta) => {
      selected += delta;
      proof = records[selected].active;
      show();
    };
    const back = makeButton("‹", () => move(-1), "plain"),
      next = makeButton("›", () => move(1), "plain");
    back.setAttribute("aria-label", zh ? "上一个校样" : "Previous edition");
    next.setAttribute("aria-label", zh ? "下一个校样" : "Next edition");
    back.disabled = selected === 0;
    next.disabled = selected === records.length - 1;
    pages.append(
      back,
      document.createTextNode(selected + 1 + " / " + records.length),
      next,
    );
  }
  const open = byId("open-panel");
  open.textContent = zh ? "在侧栏打开 ↗" : "Open studio ↗";
  open.hidden = !cove.supports("ui.openPanel");
  open.onclick = async () => {
    try {
      await cove.ui.openPanel();
    } catch {
      open.textContent = zh ? "无法打开侧栏" : "Panel unavailable";
    }
  };
}
function load(ctx) {
  const key = JSON.stringify(ctx.snapshot ?? null);
  if (signature === key) return;
  signature = key;
  records = (ctx.snapshot?.items || []).flatMap((item) => {
    try {
      const p = Ink.fromAttachment(item);
      return p ? [p] : [];
    } catch {
      return [];
    }
  });
  byId("print-card").hidden = !records.length;
  byId("empty-card").hidden = !!records.length;
  if (!records.length) {
    byId("empty-card").textContent =
      "No palette was included in this selection.";
    return;
  }
  selected = 0;
  proof = records[0].active;
  show();
}
Promise.all([cove.ready, Press.ready]).then(() => {
  load(cove.ui.getContext());
  cove.ui.onContextChange(load);
});
