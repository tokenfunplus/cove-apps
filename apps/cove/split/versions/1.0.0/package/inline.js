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
  const at = lines.lastIndexOf("Suggested transfers");
  el.innerHTML = `<strong>${esc(lines[0])}</strong><p style="margin:8px 0">${esc(lines.slice(at < 0 ? 1 : at).join("\n"))}</p>${at > 0 ? `<button id="details" class="outline">${focus ? "Hide breakdown" : "Show breakdown"}</button>` : ""}${focus && at > 0 ? `<p>${esc(lines.slice(1, at).join("\n"))}</p>` : ""}`;
  bind("#details", () => update(!focus));
}
