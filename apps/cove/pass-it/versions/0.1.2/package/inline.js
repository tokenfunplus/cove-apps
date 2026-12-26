(() => {
  "use strict";
  const { $, t, el, notice } = UI;
  let items = [], index = 0, matrix, revealed = false;
  function stamp(direction = 0) {
    if (!UI.motion() || document.hidden) return;
    const card = $("card");
    card.style.setProperty("--step-x", (direction * 9) + "px");
    // Reapply the ink even when the previous pagination gesture has not ended.
    card.classList.remove("imprint");
    void card.offsetWidth;
    card.classList.add("imprint");
  }
  function paint() {
    if (!matrix || $("content").hidden) return;
    const size = UI.paint(matrix,$("code"),$("face"));
    $("code").hidden = size < 3;
    $("zoomHint").hidden = size >= 3;
    $("zoomHint").textContent = t("oversize") + " ↗";
  }
  function render() {
    matrix = null;
    const data = PassPayload.describe(items[index]);
    const masked = data.sensitive && !revealed;
    $("content").hidden = !data.valid;
    $("fallback").hidden = data.valid;
    $("domain").classList.toggle("private",masked);
    if (!data.valid) return;
    $("domain").textContent = masked ? t("sensitive") : PassPayload.destination(data,items) || t("text");
    $("domain").title = $("domain").textContent;
    $("text").textContent = t(masked ? "reveal" : "details");
    $("pager").hidden = items.length === 1;
    $("index").textContent = (index+1)+" / "+items.length;
    $("code").hidden = masked;
    $("zoomHint").hidden = !masked;
    $("zoomHint").textContent = t("print");
    $("face").setAttribute("aria-label",t(masked?"print":"enlarge"));
    if (!masked) {
      try {
        matrix = PassQR.encode(data.text);
        paint();
      } catch {
        $("code").hidden = true;
        $("zoomHint").hidden = false;
        $("zoomHint").textContent = t("error");
      }
    }
    const forward = PassBridge.supports("ui.openPanelWithDraft");
    $("openPanel").hidden = !forward && !PassBridge.supports("ui.openPanel");
    $("openPanel").textContent = t(forward ? "forward":"open") + " ↗";
  }
  function flip(delta) {
    index = (index+delta+items.length)%items.length;
    revealed = false;
    render();
    stamp(delta);
  }
  $("previous").onclick = () => flip(-1);
  $("next").onclick = () => flip(1);
  function confirmReveal(next) {
    const selected = index;
    const body = UI.modal(t("check"));
    body.append(el("p",t("sensitive")),UI.btn(t(next ? "reveal" : "print"),()=>{
      UI.close();
      if (selected !== index) return;
      revealed = true;
      render();
      next?.();
    },"key primary"));
  }
  $("text").onclick = function details() {
    if (!revealed && PassPayload.describe(items[index]).sensitive) return confirmReveal(details);
    const body = UI.modal(t("details"));
    const value = el("div",items[index],"original");
    value.dir = "auto";
    value.tabIndex = 0;
    body.append(value,UI.btn(t("selectText"),()=>UI.select(value)));
  };
  $("face").onclick = () => {
    if (matrix) UI.zoom(matrix,t("scan"),$("domain").textContent);
    else if (PassPayload.describe(items[index]).sensitive && !revealed) confirmReveal();
  };
  $("openPanel").onclick = async () => {
    $("openPanel").disabled = true;
    try { await PassBridge.openPanel(PassBridge.supports("ui.openPanelWithDraft") ? index : undefined); }
    catch (e) { notice(t(e.code || "failed")); }
    finally { $("openPanel").disabled = false; }
  };
  const syncHeight = () => {
    if (PassBridge.supports("ui.setInlineHeight")) {
      PassBridge.setHeight($("card").getBoundingClientRect().height).catch(()=>{});
    }
  };
  new ResizeObserver(syncHeight).observe($("card"));
  new ResizeObserver(paint).observe($("face"));
  PassBridge.start({onContext(ctx) {
    if (ctx.surface !== "inline" || !ctx.readOnly) return;
    $("card").classList.toggle("fixed",!PassBridge.supports("ui.setInlineHeight"));
    const selected = PassBridge.snapshot(ctx.snapshot);
    const changed = items.length !== selected.length || items.some((text,i)=>text!==selected[i]);
    if (changed) {
      UI.close();
      items = selected;
      index = 0;
      revealed = false;
    }
    render();
    syncHeight();
    if (changed && items.length) stamp();
  }});
})();
