import {translate} from './translate.js';

const tr=value=>translate(value,document.documentElement.lang.startsWith('zh')?'zh':'en');

export function syncPicker(select){
 const trigger=select.nextElementSibling;
 if(!trigger||trigger.id!==select.id+'-picker')return;
 const value=select.selectedOptions[0]?.text||'';
 trigger.textContent=value;
 trigger.disabled=select.disabled;
 trigger.setAttribute('aria-label',tr(select.dataset.picker)+' · '+value);
}

// Keep the select as the value source; the visible picker stays within Cove's app frame.
export function mountPicker(select,label){
 const trigger=document.createElement('button');
 trigger.type='button';trigger.className='picker-trigger '+select.className;
 trigger.id=select.id+'-picker';trigger.setAttribute('aria-haspopup','dialog');
 trigger.setAttribute('aria-expanded','false');
 if(select.hasAttribute('data-language-control'))trigger.setAttribute('data-language-control','');
 select.dataset.picker=label;select.hidden=true;select.after(trigger);
 syncPicker(select);
 trigger.onclick=()=>{
  const sheet=document.createElement('dialog'),heading=document.createElement('h2');
  const list=document.createElement('div'),cancel=document.createElement('button');
  sheet.className='picker-sheet';heading.id=select.id+'-choices';heading.textContent=tr(label);
  sheet.setAttribute('aria-labelledby',heading.id);
  list.setAttribute('role','listbox');list.setAttribute('aria-labelledby',heading.id);
  const choices=[...select.options].map((option,index)=>{
   const button=document.createElement('button');
   button.type='button';button.setAttribute('role','option');button.textContent=option.text;
   if(option.lang)button.lang=option.lang;
   button.setAttribute('aria-selected',String(option.selected));button.tabIndex=option.selected?0:-1;
   button.onclick=()=>{
    const changed=select.selectedIndex!==index;
    sheet.close();trigger.focus({preventScroll:true});
    if(changed){
     select.selectedIndex=index;syncPicker(select);
     select.dispatchEvent(new Event('change',{bubbles:true}));
    }
   };
   list.append(button);return button;
  });
  cancel.type='button';cancel.textContent='×';cancel.setAttribute('aria-label',tr('关闭'));
  cancel.onclick=()=>sheet.close();sheet.append(heading,cancel,list);document.body.append(sheet);
  sheet.addEventListener('close',()=>{
   trigger.setAttribute('aria-expanded','false');sheet.remove();
   if(document.activeElement===document.body&&trigger.isConnected)trigger.focus({preventScroll:true});
  },{once:true});
  sheet.addEventListener('keydown',e=>{
   e.stopPropagation();
   const index=choices.indexOf(document.activeElement);
   if(index<0||!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
   e.preventDefault();
   const target=e.key==='Home'?0:e.key==='End'?choices.length-1:
    (index+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length;
   choices[index].tabIndex=-1;choices[target].tabIndex=0;choices[target].focus();
  });
  trigger.setAttribute('aria-expanded','true');sheet.showModal();choices[select.selectedIndex]?.focus();
 };
}
