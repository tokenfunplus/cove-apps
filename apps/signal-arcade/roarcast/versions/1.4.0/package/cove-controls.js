// Local widgets for Cove frames. Original fields keep form values, validation and event handlers.
(() => {
  "use strict";
  const selector = 'select,input[type="color"],input[type="time"],input[type="date"],input[type="range"],input[list],input[type="file"]:not([hidden])';
  const slots = new WeakMap();
  const labels = {
    en: ["Choose file","Apply","Clear","Previous month","Next month","Hour","Minute","Choose","Today","Choose a color","Check this value"],
    zh: ["\u9009\u62e9\u6587\u4ef6","\u5e94\u7528","\u6e05\u9664","\u4e0a\u4e2a\u6708","\u4e0b\u4e2a\u6708","\u5c0f\u65f6","\u5206\u949f","\u9009\u62e9","\u4eca\u5929","\u9009\u62e9\u989c\u8272","\u8bf7\u68c0\u67e5\u8f93\u5165\u503c"],
    ja: ["\u30d5\u30a1\u30a4\u30eb\u3092\u9078\u629e","\u9069\u7528","\u30af\u30ea\u30a2","\u524d\u306e\u6708","\u6b21\u306e\u6708","\u6642","\u5206","\u9078\u629e","\u4eca\u65e5","\u8272\u3092\u9078\u629e","\u5165\u529b\u3092\u78ba\u8a8d\u3057\u3066\u304f\u3060\u3055\u3044"],
    ko: ["\ud30c\uc77c \uc120\ud0dd","\uc801\uc6a9","\uc9c0\uc6b0\uae30","\uc774\uc804 \ub2ec","\ub2e4\uc74c \ub2ec","\uc2dc","\ubd84","\uc120\ud0dd","\uc624\ub298","\uc0c9\uc0c1 \uc120\ud0dd","\uac12\uc744 \ud655\uc778\ud558\uc138\uc694"],
    es: ["Elegir archivo","Aplicar","Borrar","Mes anterior","Mes siguiente","Hora","Minuto","Elegir","Hoy","Elegir color","Revisa este valor"]
  };
  const locale = () => document.documentElement.lang || navigator.language || "en";
  const word = i => (labels[locale().split("-")[0]] || labels.en)[i];
  const make = (tag,cls,text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  const btn = (text,fn,cls) => {
    const el = make("button",cls,text);
    el.type = "button";
    el.onclick = e => { e.stopPropagation(); fn(e); };
    return el;
  };
  const pad = n => String(n).padStart(2,"0");
  let active = null, serial = 0;
  function dismiss(focus = false) {
    if (!active) return;
    const {box,anchor} = active;
    active = null;
    box.remove();
    anchor.setAttribute("aria-expanded","false");
    anchor.removeAttribute("aria-controls");
    anchor.removeAttribute("aria-activedescendant");
    if (focus && anchor.isConnected) anchor.focus({preventScroll:true});
  }
  function place() {
    if (!active) return;
    const {box,anchor} = active;
    const r = anchor.getBoundingClientRect();
    if (!anchor.isConnected || !r.width || r.bottom<0 || r.top>innerHeight) return dismiss();
    const gap = 6, top = r.top-gap-8, bottom = innerHeight-r.bottom-gap-8;
    const above = bottom < Math.min(300,box.scrollHeight) && top > bottom;
    box.style.maxHeight = Math.min(390,Math.max(105,above?top:bottom))+"px";
    box.style.left = Math.max(8,Math.min(innerWidth-8-box.offsetWidth,r.left))+"px";
    box.style.top = Math.max(8,Math.min(innerHeight-8-box.offsetHeight,above?r.top-gap-box.offsetHeight:r.bottom+gap))+"px";
  }
  function popup(anchor,role,width) {
    dismiss();
    const box = make("div","cv-popup");
    box.id = "cv-options-"+ ++serial;
    box.setAttribute("role",role);
    box.setAttribute("aria-label",anchor.getAttribute("aria-label") || word(7));
    box.style.width = Math.max(anchor.getBoundingClientRect().width,width)+"px";
    const rgb = getComputedStyle(anchor).color.match(/\d+/g)?.map(Number);
    if (rgb && rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722>150) box.dataset.dark="";
    // Popovers sit outside clipping containers and remain descendants of the active dialog.
    if (box.showPopover) box.popover="manual";
    (anchor.closest("dialog[open]") || document.body).append(box);
    if (box.showPopover) box.showPopover();
    anchor.setAttribute("aria-expanded","true");
    anchor.setAttribute("aria-controls",box.id);
    active = {anchor,box};
    return box;
  }
  function send(model) {
    model.dispatchEvent(new Event("input",{bubbles:true}));
    model.dispatchEvent(new Event("change",{bubbles:true}));
  }
  function commit(model,value) {
    dismiss(true);
    if (model.value!==value) {
      model.value=value;
      send(model);
    }
    slots.get(model)?.sync();
  }
  function choose(model,anchor,list=model) {
    const box=popup(anchor,"listbox",180);
    const options=Array.from(list.options);
    let selected=model===list?model.selectedIndex:options.findIndex(opt=>opt.value===model.value);
    const usable=[],nodes=[];
    let lastGroup, cursor=-1, prefix="", time=0;
    function highlight(i) {
      if (i===-1) return;
      nodes[cursor]?.removeAttribute("data-active");
      cursor=i;
      const el=nodes[i];
      el.dataset.active="";
      anchor.setAttribute("aria-activedescendant",el.id);
      if (el.offsetTop < box.scrollTop) box.scrollTop=el.offsetTop;
      else if (el.offsetTop+el.offsetHeight>box.scrollTop+box.clientHeight)
        box.scrollTop=el.offsetTop+el.offsetHeight-box.clientHeight;
    }
    function submit(i) {
      if (!usable.includes(i)) return;
      if (model!==list) return commit(model,options[i].value);
      dismiss(true);
      if (model.selectedIndex!==i) { model.selectedIndex=i; send(model); }
      slots.get(model)?.sync();
    }
    options.forEach((opt,i)=>{
      const group=opt.parentElement?.closest("optgroup");
      if (opt.hidden || group?.hidden) return;
      if (group && lastGroup!==group) box.append(make("small","cv-group",group.label));
      lastGroup=group;
      const row=make("div",null,opt.label||opt.text||opt.value||"—");
      row.id=box.id+"-"+i;
      row.setAttribute("role","option");
      row.setAttribute("aria-selected",String(i===selected));
      nodes[i]=row;
      if (opt.disabled || group?.disabled) row.setAttribute("aria-disabled","true");
      else {
        usable.push(i);
        row.onpointermove=e=>{if(e.pointerType!=="touch")highlight(i)};
        row.onclick=e=>{e.stopPropagation();submit(i)};
      }
      box.append(row);
    });
    box.onmousedown=e=>e.preventDefault();
    active.key = e => {
      const pos=usable.indexOf(cursor);
      if (e.key==="ArrowDown" || e.key==="ArrowUp") {
        const d=e.key==="ArrowUp"?-1:1;
        highlight(usable[(pos+d+usable.length)%usable.length]??-1);
      } else if (e.key==="Home" || e.key==="End") highlight(usable.at(e.key==="Home"?0:-1)??-1);
      else if (e.key==="PageDown"||e.key==="PageUp") highlight(usable[Math.max(0,Math.min(usable.length-1,pos+(e.key==="PageUp"?6*-1:6)))]??-1);
      else if (e.key===" " || e.key==="Enter") submit(cursor);
      else if (e.key.length===1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const now=performance.now();
        prefix=(now-time>650?"":prefix)+e.key.toLocaleLowerCase();
        time=now;
        const i=usable.find(i=>nodes[i].textContent.trim().toLocaleLowerCase().startsWith(prefix));
        if (i!=null) highlight(i);
      } else return false;
      return true;
    };
    place(); highlight(usable.includes(selected)?selected:usable[0]??-1);
  }
  function tools(model,box,apply) {
    const bar=make("div","cv-row");
    if (!model.required) bar.append(btn(word(2),()=>commit(model,"")));
    if (apply) bar.append(btn(word(1),apply,"cv-save"));
    box.append(bar);
  }
  function color(model,anchor) {
    const box=popup(anchor,"dialog",264);
    const grid=make("div","cv-grid");
    const field=make("input");
    field.setAttribute("aria-label",word(9)+" HEX");
    field.maxLength=7;
    field.spellcheck=false;
    field.value=model.value;
    function apply(){
      const hex=field.value.trim().replace(/^#/,"");
      if (!/^[0-9a-f]{6}$/i.test(hex)) {field.setAttribute("aria-invalid","true");field.focus();return}
      commit(model,"#"+hex.toLowerCase());
    }
    for (const hex of ["172622","126656","2161ac","6846ab","b93863","bb3b25","ac6e0b","64736e","30a085","399de0","ac70d4","e95985","f87539","f3bb30","ffffff","abe6d5","bbdffc","e0c6ff","ffc4de","ffd4b1","fff19b","000000","123d36","2e4462","51355d","7c2d42","ff0000","ffd300"]) {
      const b=btn("",()=>commit(model,"#"+hex),"cv-color");
      b.setAttribute("aria-label","#"+hex);
      b.style.backgroundColor="#"+hex;
      b.setAttribute("aria-pressed",String(model.value==="#"+hex));
      grid.append(b);
    }
    const bar=make("div","cv-row");
    bar.append(field,btn(word(1),apply,"cv-save"));
    field.oninput=()=>field.removeAttribute("aria-invalid");
    field.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();apply()}};
    box.append(grid,bar);
    place();field.focus({preventScroll:true});field.select();
  }
  function clock(model,anchor) {
    const box=popup(anchor,"dialog",218), grid=make("div","cv-clock");
    const value=(model.value||"09:00").split(":").map(Number);
    const columns=[];
    [24,60].forEach((n,c)=>{
      const col=make("div");
      col.setAttribute("role","group");
      col.setAttribute("aria-label",word(5+c));
      const set=i=>{
        value[c]=i;
        for(const [j,el] of Array.from(col.children).entries()){
          el.setAttribute("aria-pressed",String(j===i));el.tabIndex=j===i?0:-1;
        }
      };
      for(let i=0;i<n;i++) {
        const b=btn(pad(i),()=>set(i));
        b.setAttribute("aria-label",word(5+c)+" "+i);
        b.onkeydown=e=>{
          if(!["ArrowUp","ArrowDown"].includes(e.key))return;
          e.preventDefault();
          const next=(i+(e.key==="ArrowUp"?-1:1)+n)%n;
          set(next);col.children[next].focus();
        };
        col.append(b);
      }
      set(value[c]);grid.append(col);columns.push(col);
    });
    box.append(grid);
    tools(model,box,()=>commit(model,value.slice(0,2).map(pad).join(":")));
    place();
    columns.forEach((col,i)=>col.scrollTop=Math.max(0,(value[i]-2)*34));
    columns[0].children[value[0]].focus({preventScroll:true});
  }
  function calendar(model,anchor) {
    const box=popup(anchor,"dialog",288);
    const today=new Date();
    const key=d=>String(d.getFullYear()).padStart(4,"0")+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
    const date=s=>new Date(s+"T12:00:00");
    const allowed=s=>(!model.min||s>=model.min)&&(!model.max||s<=model.max)&&s.length===10;
    const cur=model.value||key(today);
    let view=date(allowed(cur)?cur:model.min&&cur<model.min?model.min:model.max||cur);
    const fmt=opts=>new Intl.DateTimeFormat(locale(),opts);
    function render(focus=true) {
      box.replaceChildren();
      const y=view.getFullYear(),m=view.getMonth(),start=new Date(y,m,1),count=new Date(y,m+1,0).getDate();
      const nav=make("div","cv-row cv-nav");
      const shift=n=>{
        const next=new Date(y,m+n,1);
        next.setDate(Math.min(view.getDate(),new Date(y,m+n+1,0).getDate()));
        view=next;render();
      };
      const prev=btn("‹",()=>shift(-1)),next=btn("›",()=>shift(1));
      prev.disabled=y<=1&&m===0||!!model.min&&key(start)<=model.min;
      next.disabled=y>=9999&&m===11||!!model.max&&key(new Date(y,m,count))>=model.max;
      prev.setAttribute("aria-label",word(3));next.setAttribute("aria-label",word(4));
      nav.append(prev,make("strong",null,fmt({month:"long",year:"numeric"}).format(view)),next);
      const grid=make("div","cv-grid");
      for(let i=0;i<7;i++)grid.append(make("span",null,fmt({weekday:"short"}).format(new Date(2024,8,1+i))));
      let first;
      for(let i=1;i<=count;i++) {
        const day=new Date(y,m,i),value=key(day);
        const b=btn(i,()=>commit(model,value));
        b.setAttribute("aria-label",fmt({dateStyle:"full"}).format(day));
        b.setAttribute("aria-pressed",String(model.value===value));
        if(i===1)b.style.gridColumnStart=String(start.getDay()+1);
        b.disabled=!allowed(value);
        if(!b.disabled&&(!first||i===view.getDate()))first=b;
        b.tabIndex=-1;
        b.onkeydown=e=>{
          const n={ArrowUp:-7,ArrowDown:7,ArrowLeft:-1,ArrowRight:1}[e.key];
          if(!n)return;
          e.preventDefault();
          const target=new Date(y,m,i+n);
          if(allowed(key(target))){view=target;render()}
        };
        grid.append(b);
      }
      const bar=make("div","cv-row");
      if(!model.required)bar.append(btn(word(2),()=>commit(model,"")));
      if(allowed(key(today)))bar.append(btn(word(8),()=>commit(model,key(today)),"cv-save"));
      box.append(nav,grid,bar);place();
      if(first){first.tabIndex=0;if(focus)first.focus({preventScroll:true})}
    }
    render();
  }
  function translatedLabel(model) {
    const label=model.labels?.[0];
    const child=label && Array.from(label.childNodes).find(n=>
      n!==model && n.nodeType===Node.TEXT_NODE && n.textContent.trim());
    return model.getAttribute("aria-label") || child?.textContent.trim() ||
      label?.querySelector("span:not(.cv-value)")?.textContent.trim() || model.title || model.name || word(7);
  }
  // Form owners often assign values without firing input events.
  function observeProperty(el,name,sync) {
    if (Object.hasOwn(el,name)) return;
    const spec=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),name);
    if(!spec?.set || !spec.get) return;
    Object.defineProperty(el,name,{
      configurable:true,
      get(){return spec.get.call(this)},
      set(v){spec.set.call(this,v);sync()}
    });
  }
  function bind(model) {
    if (slots.has(model)) return slots.get(model).sync();
    if (model.hidden) return;
    if (model.type==="range") {
      const fader=make("span","fader"), dial=make("span","dial"), value=make("span","dialValue");
      fader.dataset.for=model.id;
      dial.setAttribute("aria-hidden","true");
      value.setAttribute("aria-hidden","true");
      model.before(fader);
      fader.append(dial);
      dial.append(model);
      if(model.id!=="grit")fader.append(value);
      const sync=()=>{
        const lo=+(model.min||0),hi=+(model.max||100);
        const pct=(+model.value-lo)*100/(hi-lo||1)+"%";
        if(fader.style.getPropertyValue("--cv-pct")!==pct)fader.style.setProperty("--cv-pct",pct);
        if(value.textContent!==pct)value.textContent=pct;
      };
      slots.set(model,{sync});
      model.addEventListener("input",sync);
      observeProperty(model,"value",sync);
      observeProperty(model,"valueAsNumber",sync);
      return sync();
    }
    if (model.list) {
      const list=model.list;
      model.removeAttribute("list");
      model.setAttribute("role","combobox");
      model.setAttribute("aria-autocomplete","list");
      model.setAttribute("aria-expanded","false");
      model.addEventListener("click",()=>choose(model,model,list));
      model.addEventListener("keydown",e=>{
        if(e.key==="ArrowDown"&&!active){e.preventDefault();choose(model,model,list)}
      });
      model.addEventListener("input",()=>{if(active?.anchor===model)dismiss()});
      return;
    }
    const kind=model.localName==="select"?"choice":model.type;
    if (kind==="file") {
      const s=getComputedStyle(model);
      if (s.opacity==="0"||s.display==="none"||s.visibility==="hidden")return;
    }
    const anchor=btn("",toggle,"cv-choice");
    anchor.dataset.kind=kind;
    const display=make("span","cv-value");
    let chip;
    if (kind==="color") {
      chip=make("span","cv-chip");
      anchor.append(chip);
    }
    anchor.append(display);
    if(kind!=="file") {
      anchor.setAttribute("aria-haspopup",kind==="choice"?"listbox":"dialog");
      anchor.setAttribute("aria-expanded","false");
    }
    if(kind==="choice")anchor.setAttribute("role","combobox");
    function toggle(){
      if (model.matches(":disabled") || model.hidden) return;
      if (active?.anchor===anchor) return dismiss(true);
      if (kind==="file") {model.click();return}
      anchor.focus({preventScroll:true});
      if (kind==="choice") choose(model,anchor);
      if (kind==="time") clock(model,anchor);
      if (kind==="date") calendar(model,anchor);
      if (kind==="color") color(model,anchor);
    }
    function sync() {
      if (!model.isConnected) return;
      if (model.nextElementSibling!==anchor) model.after(anchor);
      if (anchor.hidden!==model.hidden) anchor.hidden=model.hidden;
      const disabled=model.matches(":disabled");
      if (anchor.disabled!==disabled) anchor.disabled=disabled;
      const option=kind==="choice"?model.selectedOptions[0]:null;
      let value=option?.label || option?.text || model.value;
      if (kind==="file") value=Array.from(model.files||[],f=>f.name).join(", ")||word(0);
      if (kind==="color") chip.style.backgroundColor=model.value;
      if (kind==="date"&&value) value=new Intl.DateTimeFormat(locale(),{dateStyle:"medium"}).format(new Date(value+"T12:00:00"));
      if (!value) value=model.getAttribute("placeholder")||"—";
      if (display.textContent!==value) display.textContent=value;
      const label=translatedLabel(model);
      anchor.setAttribute("aria-label",kind==="choice"?label:label+" · "+value);
      if(model.hasAttribute("aria-describedby"))anchor.setAttribute("aria-describedby",model.getAttribute("aria-describedby"));
      if (kind==="choice" && model.required) anchor.setAttribute("aria-required","true");
      else anchor.removeAttribute("aria-required");
      if (active?.anchor===anchor && (model.hidden||model.disabled)) dismiss();
    }
    model.dataset.cvModel=kind;
    slots.set(model,{anchor,sync});
    if (model.id) anchor.dataset.for=model.id;
    anchor.addEventListener("keydown",e=>{
      if (kind!=="choice" || active || e.ctrlKey || e.metaKey || e.isComposing) return;
      if (["ArrowUp","ArrowDown","Home","End"].includes(e.key) || (e.key.length===1&&e.key!==" ")) {
        e.preventDefault();e.stopPropagation();toggle();active?.key?.(e);
      }
    });
    model.addEventListener("click",e=>{
      if (kind!=="file"){e.preventDefault();toggle()}
    });
    model.addEventListener("change",sync);
    model.addEventListener("input",sync);
    model.focus=opts=>anchor.focus(opts);
    observeProperty(model,"value",sync);
    if (kind==="choice")observeProperty(model,"selectedIndex",sync);
    sync();
  }
  function enhance(root){
    if(root.nodeType!==1||root.closest(".cv-popup,.cv-choice"))return;
    if(root.matches(selector)) bind(root);
    root.querySelectorAll(selector).forEach(bind);
  }
  function observe(records){
    const dirty=new Set();
    for(const record of records) {
      const el=record.target;
      if (record.type==="attributes") {
        if (el.closest(".cv-choice,.cv-popup")) continue;
        if (el.matches("fieldset") && record.attributeName==="disabled") el.querySelectorAll(selector).forEach(m=>dirty.add(m));
        else if (el===document.documentElement)document.querySelectorAll("[data-cv-model]").forEach(m=>dirty.add(m));
        else if (slots.has(el))dirty.add(el);
        else if (el.matches(selector))bind(el);
        else if(el.closest("select"))dirty.add(el.closest("select"));
        continue;
      }
      const select=el.closest?.("select");
      if(select)dirty.add(select);
      // Keep triggers in sync when translations edit a text node in place.
      if (record.type==="characterData") {
        const parent=el.parentElement?.closest("select");
        if(parent)dirty.add(parent);
        continue;
      }
      for(const node of record.removedNodes){
        if (node.nodeType===1 && !node.isConnected)slots.get(node)?.anchor?.remove();
      }
      for(const node of record.addedNodes)enhance(node);
    }
    for(const el of dirty)slots.get(el)?.sync();
    if (active && (!active.anchor.isConnected || !active.box.isConnected || active.anchor.closest("[hidden],dialog:not([open])")))dismiss();
  }
  document.addEventListener("reset",e=>setTimeout(()=>e.target.querySelectorAll(selector).forEach(bind)));
  document.addEventListener("close",e=>{if(active&&e.target.contains(active.anchor))dismiss()},true);
  document.addEventListener("pointerdown",e=>{
    if(active && !active.box.contains(e.target) && !active.anchor.contains(e.target))dismiss();
  },true);
  document.addEventListener("focusin",e=>{
    if(active&&!active.box.contains(e.target)&&active.anchor!==e.target)dismiss();
  },true);
  window.addEventListener("keydown",e=>{
    if(!active||e.isComposing)return;
    if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();dismiss(true);return}
    if(e.key==="Tab"&&active.key){dismiss();return}
    if (active.key && active.anchor.localName==="input" && e.key.length===1) return;
    if(active.key && active.key(e)){e.preventDefault();e.stopImmediatePropagation()}
  },true);
  document.addEventListener("scroll",e=>{
    if(active&&!active.box.contains(e.target))place();
  },true);
  window.addEventListener("resize",place);
  document.addEventListener("invalid",e=>{
    if(!(e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement))return;
    e.preventDefault();
    if(active?.box.classList.contains("cv-invalid"))return;
    const target=slots.get(e.target)?.anchor||e.target;
    if (!target.getClientRects().length)return;
    target.focus();
    const box=popup(target,"alert",235);
    box.classList.add("cv-invalid");
    box.textContent=e.target.validationMessage||word(10);
    place();
    e.target.addEventListener("input",()=>{if(active?.box===box)dismiss()},{once:true});
  },true);
  function init(){
    enhance(document.documentElement);
    new MutationObserver(observe).observe(document.documentElement,{
      subtree:true,childList:true,characterData:true,attributes:true,
      attributeFilter:["disabled","hidden","value","selected","min","max","lang","label","list","required","aria-label","title","type"]
    });
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();

// Tooltips use the same ink and paper as the arena, including inside modal panels.
(() => {
  const bubble=document.createElement("span");
  bubble.className="hintBubble";
  bubble.setAttribute("aria-hidden","true");
  let timer;
  function close(){clearTimeout(timer);bubble.remove();}
  function open(event){
    const anchor=event.target.closest?.("[data-tip]");
    if(!anchor||anchor.disabled||anchor.contains(event.relatedTarget))return;
    close();
    timer=setTimeout(()=>{
      if(!anchor.isConnected||!anchor.dataset.tip||!anchor.matches(":hover,:focus-visible")||
        document.querySelector(".cv-popup")||document.querySelector("#game[data-charging]"))return;
      const panel=anchor.closest("dialog[open]");
      if(!panel&&document.querySelector("dialog[open]"))return;
      bubble.textContent=anchor.dataset.tip;
      (panel||document.body).append(bubble);
      const r=anchor.getBoundingClientRect();
      const x=Math.max(8,Math.min(innerWidth-bubble.offsetWidth-8,r.left+(r.width-bubble.offsetWidth)/2));
      bubble.style.left=x+"px";
      bubble.style.top=(r.top>bubble.offsetHeight+14?r.top-bubble.offsetHeight-8:r.bottom+8)+"px";
    },535);
  }
  document.addEventListener("pointerover",e=>{if(e.pointerType==="mouse")open(e);});
  document.addEventListener("focusin",open);
  for(const type of ["pointerout","focusout","pointerdown","keydown","scroll","click"])
    document.addEventListener(type,close,true);
  window.addEventListener("resize",close);
})();
