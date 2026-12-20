"use strict";

// Snapshot content is untrusted. Keep this independent of live SQL and drafts.
function savedBlocks(snapshot) {
  return (Array.isArray(snapshot?.items) ? snapshot.items.map(x=>x?.content) : [snapshot?.text])
    .filter(value=>typeof value==="string" && value.trim());
}
function watchSelection() {
  const view = $("savedSelection");
  let last;
  function receive(ctx) {
    const h = ctx.handoff;
    if (ctx.surface!=="panel" || !h || h.id===last) return;
    last = h.id;
    const lines = savedBlocks(h.snapshot);
    const meal=mealHandoff(h.text);
    view.innerHTML = (meal ? '<div class="card"><h2>Log a meal today</h2><p translate="no">'+esc(meal)+
      '</p>'+btn("reviewRequest","Review meal","primary wide",meal)+'</div>' : "") +
      '<div class="card"><h2>Saved in Chat</h2>' +
      reminder("These values reflect the original message.") +
      lines.map(line=>'<p class="subtotal">'+esc(line)+'</p>').join("") +
      btn("returnLive","Back to live diary","primary wide") + '</div>';
    view.hidden = false;
    document.body.classList.add("viewingSaved");
    if (!$("sheet").open) window.scrollTo(0,0);
  }
  cove.ui.onContextChange(receive);
  receive(cove.ui.getContext());
}
act.returnLive = () => {
  $("savedSelection").hidden = true;
  $("savedSelection").replaceChildren();
  document.body.classList.remove("viewingSaved");
  window.scrollTo(0,0);
  $("bar").querySelector(".active")?.focus();
};

function mealHandoff(text) {
  if (typeof text!=="string" || text.length>4096) return "";
  try {
    const trial=JSON.parse(text);
    return trial?.version===1 && typeof trial.meal==="string" && trial.meal.length<=120 ?
      trial.meal.trim() : "";
  } catch { return ""; }
}
act.reviewRequest = text => {
  if ($("sheet").open) return;
  act.returnLive();
  day=date();
  act.tab("Today");
  return reviewRequest(text);
};
