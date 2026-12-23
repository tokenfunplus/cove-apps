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
  el.innerHTML = `<button id="zoom" class="outline">${focus ? "Standard size" : "Aa · Larger type"}</button><p style="font:${focus ? 25 : 19}px/1.7 Georgia;margin-top:8px">${esc(lines.slice(1).join("\n"))}</p>`;
  bind("#zoom", () => update(!focus));
}
