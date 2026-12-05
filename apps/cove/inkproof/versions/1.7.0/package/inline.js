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
function paintCard() {
  const p = records[selected];
  if (!p) return;
  const image = byId("saved-print"),
    canvas = byId("card-art");
  const snapshot = p.prints?.[proof === "A" ? 0 : 1];
  image.hidden = !snapshot;
  canvas.hidden = Boolean(snapshot);
  if (snapshot) {
    image.alt = p.title + " · " + snapshot.label;
    image.src = snapshot.image;
  } else {
    image.removeAttribute("src");
    Press.draw(canvas, p, { proof, refresh: paintCard });
  }
}
function show() {
  const p = records[selected];
  if (!p) return;
  const t = (key) => InkLocale.text(p.language, key);
  document.documentElement.lang = InkLocale.languages[p.language].tag;
  document.title = "Inkproof · " + t("frozen");
  byId("frozen-label").textContent = t("frozen");
  byId("card-name").textContent = p.name;
  byId("card-tabs").replaceChildren(
    ...["A", "B"].map((k) => {
      const btn = makeButton(
        t("proof") + " " + k,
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
  paintCard();
  const colors = p.proofs[proof],
    names = t("roles");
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
    t("contrast") +
    " " +
    InkLocale.ratio(p.language, Ink.contrast(colors[0], colors[2]));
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
    back.setAttribute("aria-label", t("prev"));
    next.setAttribute("aria-label", t("next"));
    back.disabled = selected === 0;
    next.disabled = selected === records.length - 1;
    pages.append(
      back,
      document.createTextNode(selected + 1 + " / " + records.length),
      next,
    );
  }
  const open = byId("open-panel");
  open.textContent = t("openPanel") + " ↗";
  open.hidden = !cove.supports("ui.openPanel");
  open.onclick = async () => {
    try {
      await cove.ui.openPanel();
    } catch {
      open.textContent = t("noPanel");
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
      if (!p) return [];
      if (
        item.previews?.length === 2 &&
        item.previews.every((view) => Artwork.isSavedPrint(view.image))
      ) {
        p.prints = item.previews;
      }
      return [p];
    } catch {
      return [];
    }
  });
  byId("print-card").hidden = !records.length;
  byId("empty-card").hidden = !!records.length;
  if (!records.length) {
    byId("empty-card").textContent = InkLocale.text(
      document.documentElement.lang,
      "noSelection",
    );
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
