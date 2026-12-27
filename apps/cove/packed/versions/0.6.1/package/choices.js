import {t,languages,currentLanguage} from "./lang.js";

// The styled field remains the form binding. Only the package listbox opens.
function choose(select,delta=0,opener=select){
  if(select.disabled||document.querySelector(".choice-book"))return;
  const list=document.createElement("dialog"),head=document.createElement("h2"),group=document.createElement("div");
  const opts=[...select.options].filter(option=>!option.disabled);
  if(!opts.length)return;
  const title=select.getAttribute("aria-label")||t("Select an option");
  head.textContent=title;
  const exit=document.createElement("button");
  exit.type="button";
  exit.setAttribute("aria-label",t("Close choices"));
  exit.textContent="×";
  const label=document.createElement("div");
  label.append(head,exit);
  list.className="choice-book";
  list.setAttribute("aria-label",title);
  group.setAttribute("role","listbox");
  group.setAttribute("aria-label",title);
  list.append(label,group);
  opener.setAttribute("aria-expanded","true");
  function close(chosen){
    list.close();
    list.remove();
    opener.setAttribute("aria-expanded","false");
    opener.focus({preventScroll:true});
    if(!chosen||chosen.selected)return;
    select.value=chosen.value;
    select.dispatchEvent(new Event("input",{bubbles:true}));
    select.dispatchEvent(new Event("change",{bubbles:true}));
    if(!opener.isConnected){
      const field=[...document.querySelectorAll("select")].find(s=>s.getAttribute("aria-label")===title);
      field?.focus({preventScroll:true});
    }
  }
  exit.onclick=()=>close();
  list.oncancel=event=>{event.preventDefault();close();};
  list.onclick=event=>{if(event.target===list)close();};
  let index=Math.max(0,opts.findIndex(o=>o.selected));
  const buttons=opts.map((option,n)=>{
    const b=document.createElement("button");
    b.type="button";
    b.setAttribute("role","option");
    b.setAttribute("aria-selected",String(option.selected));
    b.textContent=option.text;
    if(opener!==select){
      b.dataset.language=option.value;
      b.dataset.locale=option.value;
      b.lang=option.value;
    }
    b.tabIndex=-1;
    b.onclick=()=>close(option);
    b.onfocus=()=>{index=n;};
    group.append(b);
    return b;
  });
  function move(n){
    buttons[index].tabIndex=-1;
    index=(n+opts.length)%opts.length;
    buttons[index].tabIndex=0;
    buttons[index].focus({preventScroll:true});
    buttons[index].scrollIntoView({block:"nearest"});
  }
  list.onkeydown=event=>{
    event.stopPropagation();
    const step={ArrowDown:1,ArrowUp:-1,ArrowLeft:-1,ArrowRight:1}[event.key];
    if(step||event.key==="Home"||event.key==="End"){
      event.preventDefault();
      move(step?index+step:event.key==="Home"?0:opts.length-1);
    }else if(event.key==="Tab"){
      event.preventDefault();
      if(document.activeElement===exit)move(index);
      else exit.focus();
    }
  };
  document.body.append(list);
  list.showModal();
  move(index+delta);
}
export function languageMenu(button,onSelect){
  const select=document.createElement("select");
  for(const [code,name] of Object.entries(languages))select.add(new Option(name,code));
  select.value=currentLanguage();
  select.setAttribute("aria-label",button.title);
  select.onchange=()=>onSelect(select.value);
  choose(select,0,button);
}
function intercept(e){
  if(!(e.target instanceof HTMLSelectElement)||e.target.disabled)return;
  if(e.type==="keydown"&&![" ","Enter","ArrowDown","ArrowUp","ArrowLeft","ArrowRight","Home","End","F4"].includes(e.key))return;
  if(e.type==="pointerdown"&&e.button!==0)return;
  e.preventDefault();
  e.stopPropagation();
  if(e.type==="mousedown")return;
  choose(e.target,e.key==="ArrowDown"?1:e.key==="ArrowUp"?-1:0);
}
for(const type of ["pointerdown","mousedown","click","keydown"])document.addEventListener(type,intercept,true);
