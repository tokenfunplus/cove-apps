"use strict";
const saved = document.getElementById("saved"), button = document.getElementById("open");
const toggle = document.getElementById("toggle");
let snapshot, cn = false;
const copy = (en,zh) => cn ? zh : en;
function add(parent,tag,text,cls="") {
  const el = document.createElement(tag);
  el.className=cls;
  el.textContent=text;
  parent.append(el);
  return el;
}
const trial=document.getElementById("trial"), request=document.getElementById("request");
const reviewButton=document.getElementById("tryMeal");
request.onkeydown=e=>{if(e.key==="Enter" && !e.isComposing) reviewButton.click()};
reviewButton.onclick=async event=>{
  event.preventDefault();
  const meal=request.value.trim();
  if (!meal) return request.focus();
  const result=document.getElementById("trialResult");
  try {
    await cove.ui.openPanelWithDraft(JSON.stringify({version:1,meal}));
    result.textContent=copy("Review in the panel. Nothing saved yet.","请到侧栏确认，尚未保存。");
  } catch {
    result.textContent=copy("Open the diary and try again.","请打开日记重试。");
  }
};
function display() {
  trial.hidden=!cove.supports("ui.openPanelWithDraft");
  document.getElementById("trialLabel").textContent=copy("Log a meal today","记录今天的一餐");
  request.placeholder=copy("Breakfast: an apple","早餐吃了一个苹果");
  document.getElementById("tryMeal").textContent=copy("Review in panel","在侧栏确认");
  document.documentElement.lang=cn?"zh-CN":"en";
  document.getElementById("caption").textContent=copy("Saved summary","历史汇总");
  toggle.textContent=copy("简中","EN");
  button.textContent=copy("Open live diary","打开当前日记");
  saved.replaceChildren();
  const lines = Array.isArray(snapshot?.items) ? snapshot.items.map(x=>x?.content) : [snapshot?.text];
  for (const text of lines) {
    if (typeof text!=="string" || !text.trim()) continue;
    const parts = text.split(" · ");
    // Keep older snapshots readable without changing their original text.
    if (parts[1]) parts[1]=parts[1].replace(/^Total energy logged /,"");
    if (parts.length!==6 || !/^[\d,.]+ kcal$/.test(parts[1]) ||
        !["protein","carbs","fat"].every((key,i)=>parts[i+2].endsWith(" g "+key))) {
      add(saved,"p",text,"subtotal");
      continue;
    }
    const row=add(saved,"article","","snapshotDay");
    add(row,"span",parts[0]+" · "+(cn ? parts[5].replace(/ meals?$/," 餐") : parts[5]));
    add(row,"strong",cn ? parts[1].replace("kcal","千卡") : parts[1]);
    const grid=add(row,"div","","snapshotGrid");
    const labels=cn?["蛋白质","碳水","脂肪"]:["Protein","Carbs","Fat"];
    labels.forEach((label,i)=>{
      const cell=add(grid,"div",label);
      add(cell,"b",parts[i+2].split(" ")[0]+copy(" g"," 克"));
    });
    const source = add(saved,"details","");
    add(source,"summary",copy("Original record","原始记录"));
    add(source,"p",text);
  }
  if (!saved.childNodes.length) saved.textContent=copy("No records in this snapshot.","此快照没有记录。");
  button.hidden=!cove.supports("ui.openPanel");
}
toggle.onclick=()=>{cn=!cn;display()};
button.onclick=()=>cove.ui.openPanel();
cove.ready.then(()=>{
  cove.ui.onContextChange(ctx=>{
    if (snapshot && JSON.stringify(ctx.snapshot)===JSON.stringify(snapshot)) return;
    snapshot=ctx.snapshot;
    display();
  });
  new ResizeObserver(()=>{
    if (cove.supports("ui.setInlineHeight")) cove.ui.setInlineHeight(Math.ceil(document.querySelector("main").getBoundingClientRect().height)).catch(()=>{});
  }).observe(document.querySelector("main"));
}).catch(()=>{saved.textContent="Reopen this saved view."});
