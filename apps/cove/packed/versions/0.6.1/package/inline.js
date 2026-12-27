import {languageMenu} from "./choices.js";
import {t,snapshotLanguage,locale,captureLabels,raw,caption} from "./lang.js";
import {readSnapshot, toggle, count} from "./kit.js";
import {element} from "./tray.js";
import {figure} from "./counter.js";
import {peopleFor,itemLabel} from "./travel.js";

const $ = selector=>document.querySelector(selector);
const picker = $("#kits");
let page, kit, records;
const perPage = 4;
function draw(focus) {
  const {packed,total} = count(kit.items);
  $("#total").textContent = t(packed + " / " + total);
  $("#items").replaceChildren();
  for (let n=page*perPage; n<Math.min(kit.items.length,(page+1)*perPage); n++) {
    const item = kit.items[n], b = element("button");
    const full = item.done === item.qty;
    b.setAttribute("aria-pressed", full ? "true" : item.done ? "mixed" : "false");
    b.append(figure(item.art),element("span",raw(caption(item,peopleFor(kit)))),element("strong",full ? "✓ ×" + item.qty : item.done + "/" + item.qty));
    b.onclick = ()=>{kit.items[n] = item.qty>1?{...item,done:(item.done+1)%(item.qty+1)}:toggle(item);draw(n);};
    $("#items").append(b);
    if (focus === n) b.focus({preventScroll:true});
  }
  const pages = Math.ceil(kit.items.length/perPage);
  $("nav").hidden = pages === 1;
  $("#page").textContent = t((page+1) + " / " + pages);
  $("#prev").onclick = ()=>{page=(page+pages-1)%pages;draw();};
  $("#next").onclick = ()=>{page=(page+1)%pages;draw();};
  $("#note").textContent = t("Try packing here. The saved list stays unchanged.");
}
function reset() {
  kit = readSnapshot(records[Number(picker.value)]);
  page = 0;
  draw();
}
async function start() {
  await cove.ready;
  captureLabels();
  records = structuredClone(cove.ui.getContext().snapshot?.items);
  const change=$("[data-action=toggle-language]");
  change.onclick=()=>languageMenu(change,code=>{locale(code);if(kit)draw()});
  locale(snapshotLanguage(records?.[0]?.detail));
  if (!Array.isArray(records)) throw new Error();
  records.forEach((record,index)=>{
    const source = readSnapshot(record);
    if (source) picker.append(new Option(source.name,String(index)));
  });
  if (!picker.length) throw new Error();
  picker.onchange = reset;
  $("#reset").hidden = false;
  $("#reset").onclick = reset;
  reset();
  const next = $("#continue");
  if (cove.supports?.("ui.openPanelWithDraft")) {
    next.hidden = false;
    next.onclick = async()=>{
      const text = JSON.stringify({version:1,index:Number(picker.value),done:kit.items.map(i=>i.done)});
      try {
        const result = await cove.ui.openPanelWithDraft(text);
        if (!result?.ok) throw new Error();
      } catch {$("#note").textContent = t("Could not open the panel. Your trial is still here.");}
    };
  }
  if (cove.supports?.("ui.setInlineHeight")) {
    let last;
    new ResizeObserver(()=>{
      const height = Math.ceil($("main").getBoundingClientRect().height);
      if (height === last) return;
      last = height;
      cove.ui.setInlineHeight(height).catch(()=>{});
    }).observe($("main"));
  }
}
start().catch(()=>{
  $("#head").hidden = true;
  $("#note").textContent = t("No readable kit here. View the saved text in Chat.");
});
