async function showSaved() {
  await host.ready;
  const rows = ctx().snapshot?.items || [];
  let index = 0,
    focus = false;
  if (!rows.length) {
    root.textContent = "Open a saved selection to review it here.";
    return;
  }
  const paint = () => {
    const r = rows[index],
      name = document.title;
    root.innerHTML = `<div class="row"><strong>${esc(r.label)}</strong><small class="push">${index + 1} / ${rows.length}</small></div>
      <div id="trial"></div>
      <div class="row">${rows.length > 1 ? '<button class="outline" id="prev" aria-label="Previous record">‹</button><button class="outline" id="next" aria-label="Next record">›</button>' : ""}
      ${can("ui.openPanelWithDraft") ? `<button class="primary push" id="transfer">Continue in ${name}</button>` : ""}</div>`;
    const trial = $("#trial"),
      lines = r.content.split("\n");
    trial.style.cssText =
      "max-height:310px;overflow:auto;margin-block:14px;white-space:pre-wrap;overflow-wrap:anywhere";
    renderTrial(trial, lines, focus, (v) => {
      focus = v;
      paint();
    });
    bind("#prev", () => {
      index = (index + rows.length - 1) % rows.length;
      paint();
    });
    bind("#next", () => {
      index = (index + 1) % rows.length;
      paint();
    });
    bind("#transfer", () =>
      host.ui.openPanelWithDraft(JSON.stringify({ index, focus })),
    );
  };
  root.style.padding = "16px";
  paint();
  if (can("ui.setInlineHeight"))
    new ResizeObserver(() =>
      host.ui
        .setInlineHeight(Math.min(595, Math.ceil(root.offsetHeight) + 3))
        .catch(() => {}),
    ).observe(root);
}
showSaved().catch(fail);

function renderTrial(el, lines, focus, update) {
  el.innerHTML = `<div class="stub"><div><span class="mono">Marquee</span><h2>${esc(lines[0])}</h2><small>${esc(lines[1])}</small></div><div><i></i></div></div><button id="flip">${focus ? "Hide notes" : "Show notes"}</button>${focus ? `<p>${esc(lines.slice(2).join("\n"))}</p>` : ""}`;
  bind("#flip", () => update(!focus));
}
