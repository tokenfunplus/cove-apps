"use strict";
async function card() {
  await cove.ready;
  const root = document.querySelector("#card");
  const text = cove.ui.getContext().snapshot?.items?.[0]?.content || "";
  const lines = text.split("\n");
  function add(tag, cls, value) {
    let n = document.createElement(tag);
    n.className = cls;
    n.textContent = value;
    root.append(n);
    return n;
  }
  add("h2", "accent", "Gather");
  add("b", "", lines[0] || "No seating snapshot.");
  add("small", "", lines[1] || "");
  const thumb = cove.ui.getContext().snapshot?.items?.[0]?.thumbnail;
  if (/^data:image\/(png|webp);base64,/.test(thumb || "")) {
    const img = add("img", "stamp", "");
    img.src = thumb;
    img.alt = "Numbered table occupancy map";
    img.style.cssText = "max-height:164px;object-fit:contain";
  }
  let box = add("div", "pair", "");
  box.style.cssText = "overflow:auto;max-height:165px";
  for (let s of lines.slice(2, 42)) {
    let n = document.createElement("div");
    n.className = "flag";
    n.textContent = s;
    n.style.whiteSpace = "pre";
    box.append(n);
  }
  if (cove.supports("ui.openPanel")) {
    let b = add("button", "btn solid", "Open Gather");
    b.type = "button";
    b.onclick = () => cove.ui.openPanel();
  }
  if (cove.supports("ui.setInlineHeight"))
    new ResizeObserver(() =>
      cove.ui.setInlineHeight(Math.min(590, root.offsetHeight + 4)).catch(() => {}),
    ).observe(root);
}
card().catch(() => (document.querySelector("#card").textContent = "Reopen the seating snapshot."));
