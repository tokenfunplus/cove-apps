"use strict";
(async () => {
  const host = window.cove;
  await host.ready;
  const card = document.getElementById("card"),
    items = host.ui.getContext().snapshot?.items || [];
  let index = 0;
  function node(tag, cls, label = "") {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = label;
    return el;
  }
  function key(label, act, cls = "press") {
    const el = node("div", "key " + cls, label);
    el.setAttribute("role", "button");
    el.tabIndex = 0;
    el.onclick = act;
    el.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        el.click();
      }
    };
    return el;
  }
  function show() {
    const row = items[index];
    card.replaceChildren();
    if (!row) {
      card.textContent = "Select a Flick reel to review a shot list.";
      return;
    }
    const text = String(row.content || "");
    card.append(
      node("div", "label", "Flick   /   timing sheet"),
      node("h2", "", row.label),
    );
    const timing = text
      .split("\n")[1]
      ?.match(/^(\d+) frames • (\d+) fps • (loop|once|bounce)/);
    const holds = (text.split("\nHolds in ticks\n")[1] || "")
      .split("\n")[0]
      .split(" ")
      .slice(0, 144)
      .map(Number)
      .filter((v) => v >= 1 && v <= 96);
    let fps = +(timing?.[2] || 8),
      accent = false;
    const info = node("div", "row"),
      speed = node("b", ""),
      total = node("span", ""),
      ruler = node("div", "tickPlot");
    const lines = text
      .split("\n")
      .slice(2)
      .filter((x) => x !== "Holds in ticks" && !/^[0-9 ]+$/.test(x));
    const foot = node("div", "bottom");
    if (holds.length && holds.length === +timing?.[1]) {
      const n = holds.reduce(
        (s, t, i) =>
          s +
          t * (i > 0 && i < holds.length - 1 && timing[3] === "bounce" ? 2 : 1),
        0,
      );
      const update = (v) => {
        fps = Math.max(2, Math.min(24, v));
        speed.textContent = fps + " fps";
        const alt = holds.reduce(
          (sum, h, i) =>
            sum +
            Math.min(
              96,
              Math.round(
                h *
                  (i === 0 || i === holds.length - 1
                    ? 2
                    : i % 5 === 0
                      ? 1.4
                      : 1),
              ),
            ) *
              (timing[3] === "bounce" && i > 0 && i < holds.length - 1 ? 2 : 1),
          0,
        );
        total.textContent =
          ((accent ? alt : n) / fps).toFixed(2) + "s · " + timing[3];
        Array.from(ruler.children).forEach((b, i) => {
          b.style.flex = String(
            accent
              ? Math.min(
                  96,
                  Math.round(
                    holds[i] *
                      (i === 0 || i === holds.length - 1
                        ? 2
                        : i % 5 === 0
                          ? 1.4
                          : 1),
                  ),
                )
              : holds[i],
          );
        });
      };
      info.append(
        key("−", () => update(fps - 1)),
        speed,
        key("+", () => update(fps + 1)),
        node("div", "push"),
        total,
      );
      for (const h of holds) {
        const tick = node("i", "");
        tick.style.flex = h;
        tick.style.height = 18 + Math.min(22, h * 3) + "px";
        ruler.append(tick);
      }
      card.append(ruler, info);
      const btn = key("B · Hold endpoints", () => {
        accent = !accent;
        btn.classList.toggle("hot", accent);
        update(fps);
      });
      card.append(btn);
      update(fps);
    }
    if (lines.length) card.append(node("div", "sheetText", lines.join("\n")));
    card.append(foot);
    if (items.length > 1)
      foot.append(
        key("Next " + (index + 1) + " / " + items.length, () => {
          index = (index + 1) % items.length;
          show();
        }),
      );
    if (host.supports("ui.openPanelWithDraft"))
      foot.append(
        key(
          "Try in Flick",
          () =>
            host.ui
              .openPanelWithDraft(JSON.stringify({ index, fps, accent }))
              .catch(() => {
                foot.textContent = "Reopen Flick in the panel.";
              }),
          "hot",
        ),
      );
  }
  show();
  if (host.supports("ui.setInlineHeight"))
    new ResizeObserver(() =>
      host.ui
        .setInlineHeight(Math.min(590, card.offsetHeight + 4))
        .catch(() => {}),
    ).observe(card);
})();
