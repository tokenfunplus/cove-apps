'use strict';
// Keep option values in the form. Only expose the in-app chooser to users.
(()=>{
  function choose(select,trigger){
    const box=document.createElement('dialog');
    box.className='choiceBox';
    const label=select.getAttribute('aria-label')||select.labels?.[0]?.firstChild?.textContent.trim()||trigger.textContent;
    box.setAttribute('aria-label',label);
    const list=document.createElement('div');
    list.setAttribute('role','listbox');
    list.setAttribute('aria-label',label);
    box.append(list);
    const options=[];
    for(const option of select.options){
      if(option.disabled)continue;
      const b=document.createElement('button');
      b.type='button';
      b.setAttribute('role','option');
      b.setAttribute('aria-selected',String(option.selected));
      b.textContent=option.text;
      b.dataset.value=option.value;
      b.tabIndex=option.selected?0:-1;
      b.onclick=()=>{
        box.close();
        if(select.value===option.value)return;
        select.value=option.value;
        trigger.textContent=option.text;
        select.dispatchEvent(new Event('change',{bubbles:true}));
      };
      options.push(b);list.append(b);
    }
    if(!options.length)return;
    box.onkeydown=e=>{
      e.stopPropagation();
      const index=options.indexOf(e.target),n=options.length;
      const next={Home:0,End:n-1,ArrowDown:(index+1)%n,ArrowUp:(index+n-1)%n}[e.key];
      if(next!=null){e.preventDefault();e.target.tabIndex=-1;options[next].tabIndex=0;options[next].focus()}
    };
    box.onclick=e=>{if(e.target===box)box.close()};
    box.onclose=()=>{
      box.remove();
      trigger.setAttribute('aria-expanded','false');
      if(trigger.isConnected)trigger.focus({preventScroll:true});
    };
    trigger.setAttribute('aria-expanded','true');
    document.body.append(box);
    box.showModal();
    (options.find(b=>!b.tabIndex)||options[0]).focus();
  }
  const mounted=new WeakMap();
  function update(select){
    let trigger=mounted.get(select);
    if(!trigger){
      trigger=document.createElement('button');
      trigger.type='button';trigger.className='choice';
      trigger.setAttribute('aria-haspopup','listbox');
      trigger.setAttribute('aria-expanded','false');
      trigger.onclick=()=>choose(select,trigger);
      trigger.onkeydown=e=>{
        if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();trigger.click()}
      };
      select.hidden=true;
      select.after(trigger);mounted.set(select,trigger);
    }
    const text=select.selectedOptions[0]?.text||'';
    if(trigger.textContent!==text)trigger.textContent=text;
    trigger.disabled=select.disabled;
    const label=select.getAttribute('aria-label');
    if(label)trigger.setAttribute('aria-label',label+' · '+text);
  }
  function refresh(){document.querySelectorAll('select').forEach(update)}
  new MutationObserver(records=>{
    if(records.some(r=>r.target instanceof HTMLSelectElement||[...r.addedNodes].some(n=>n.querySelector?.('select')||n instanceof HTMLSelectElement)))refresh();
  }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','aria-label']});
  refresh();
})();
