"use strict";
async function show() {
  await host.ready;
  setBayLanguage(bayLanguage);
  const items = ctx().snapshot?.items || [];
  if (!items.length) {
    root.textContent = tr("Choose a saved Bay layout to view it here.");
    return;
  }
  root.style.padding = "14px";
  let index = 0,
    iso = true;
  function paint() {
    const item = items[index];
    let room;
    try {
      room = unpackRoom(item.content);
    } catch {
      root.textContent = item.content;
      return;
    }
    const check = issues(room);
    const gap = bayClearances(room)[0];
    root.innerHTML = `<div class="row"><strong>${esc(item.label)}</strong>${languageMenu()}<button id="angle" class="outline push">${iso ? tr("Plan") : "3D"}</button></div>
 <div id="trial">${scene(room, iso)}<div class="row"><b>${room.w} × ${room.d} cm</b><small class="${check.length ? "error" : ""}">${esc(check[0]?.msg || tr("Clear footprint"))}</small></div>${gap ? `<small>${tr("Clearance")} · ${esc(gap.names.join(" / "))} · ${gap.width} cm</small>` : ""}</div>
 <div class="row" style="margin-top:12px">${items.length > 1 ? `<button class="outline" id="next">${tr("Compare")} · ${index + 1} / ${items.length} →</button>` : ""}${can("ui.openPanelWithDraft") ? `<button class="primary push" id="transfer">${tr("Continue in Bay")}</button>` : ""}</div>`;
    bindLanguage(root, paint, false);
    bind("#angle", () => {
      iso = !iso;
      paint();
    });
    bind("#next", () => {
      index = (index + 1) % items.length;
      paint();
    });
    bind("#transfer", () =>
      host.ui.openPanelWithDraft(JSON.stringify({ index, iso })),
    );
  }
  paint();
  if (can("ui.setInlineHeight"))
    new ResizeObserver(() =>
      host.ui
        .setInlineHeight(Math.min(595, root.offsetHeight + 4))
        .catch(() => {}),
    ).observe(root);
}
show().catch(fail);
