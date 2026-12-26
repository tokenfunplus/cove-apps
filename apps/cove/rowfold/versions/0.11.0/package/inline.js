import { snapshot, sharedState, readRecord } from "./table.js";
import { language, t, zh } from "./locale.js";
import { comparison } from "./compare.js";

const status = document.getElementById("status");
const next = document.getElementById("continue");
async function start() {
  await cove.ready;
  const ctx = cove.ui.getContext();
  if (ctx.surface !== "inline") throw Error("Open this view from a shared answer.");
  const data = snapshot(ctx.snapshot?.items);
  const initial = sharedState(ctx.snapshot.items);
  let view;
  function draw(code, state) {
    language(code);
    next.disabled = false;
    view = comparison(document.getElementById("comparison"),data,state,null,{
      inline:true, validity(valid) { next.disabled = !valid; }
    });
    status.textContent = t("Local trial · Changes leave the shared rows intact.");
  }
  draw(readRecord(ctx.snapshot.items[0]).language, initial);
  document.getElementById("language").onclick = () => draw(zh() ? "en" : "zh-CN",view.state());
  document.getElementById("restore").onclick = () => draw(document.documentElement.lang,initial);
  next.hidden = !cove.supports("ui.openPanelWithDraft");
  next.onclick = async () => {
    if (!view.valid()) return;
    const {baseline, ...state} = view.state();
    try { await cove.ui.openPanelWithDraft(JSON.stringify({...state, frozen:!!baseline})); }
    catch { status.textContent = t("Unable to continue. Reopen the matching copy in Cove."); }
  };
  if (cove.supports("ui.setInlineHeight")) {
    let last;
    new ResizeObserver(() => {
      const height = Math.min(600, Math.ceil(document.querySelector("main").getBoundingClientRect().height) + 8);
      if (last !== height) cove.ui.setInlineHeight(height).catch(() => {});
      last = height;
    }).observe(document.querySelector("main"));
  }
}
start().catch(error => { status.textContent = t(error.message); });
