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
      host.ui.openPanelWithDraft(
        JSON.stringify({
          index,
          focus,
          pace: Number($("input")?.value) || null,
        }),
      ),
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

function renderTrial(el, lines) {
  const text = lines.slice(2).join("\n"),
    { count } = analyze(text, 0);
  if (!count) {
    el.textContent = lines.join("\n");
    return;
  }
  el.innerHTML = `<div class="mono hot">${esc(lines[1])}</div><p style="margin:10px 0">${esc(text)}</p><label>Try a pace · <output></output><input type="range" style="display:block;width:100%" min="60" max="320" step="5" value="135"></label>`;
  function update() {
    const pace = Number($("input").value);
    $("output").textContent =
      pace + " units/min ≈ " + clock(Math.round((count * 60) / pace));
  }
  bind("input", update, "input");
  update();
}
