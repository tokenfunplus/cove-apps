import {t} from './locale.js';

// The hidden select holds the stable value for existing change handlers.
// All interaction happens in the illustrated list inside this app.
const bindings=new Map();
export function syncPickers() {
  for(const [select,trigger] of bindings) {
    const name=select.getAttribute('aria-label')||document.querySelector('label[for="'+trigger.id+'"]')?.textContent||'';
    const text=select.selectedOptions[0]?.textContent || '';
    trigger.textContent=text;
    trigger.setAttribute('aria-label',name+' · '+text);
  }
}
export function bindPickers() {
  const dialog=document.querySelector('#chooser');
  const title=document.querySelector('#chooserTitle');
  const list=document.querySelector('#choicesList');
  const cancel=document.querySelector('#leaveChoice');
  let owner,trigger,options,index,prefix='',lastKey=0;
  function close(confirm=false) {
    if(!dialog.open)return;
    const target=owner, changed=confirm&&target.value!==options[index].value;
    dialog.close();
    trigger.setAttribute('aria-expanded','false');
    trigger.focus({preventScroll:true});
    if(changed) {
      target.value=options[index].value;
      syncPickers();
      target.dispatchEvent(new Event('change',{bubbles:true}));
    }
    list.replaceChildren();
  }
  function move(next) {
    if(next<0||next>=options.length)return;
    list.children[index]?.classList.remove('cursor');
    index=next;
    const row=list.children[index];
    list.setAttribute('aria-activedescendant',row.id);
    row.classList.add('cursor');
    row.scrollIntoView({block:'nearest'});
  }
  function open(select,button) {
    if(dialog.open)return;
    owner=select;trigger=button;
    options=Array.from(select.options).filter(o=>!o.disabled);
    if(!options.length)return;
    title.textContent=select.getAttribute('aria-label')||document.querySelector('label[for="'+button.id+'"]').textContent;
    cancel.textContent=t('Cancel');
    button.setAttribute('aria-expanded','true');
    index=Math.max(0,options.findIndex(o=>o.selected));prefix='';
    const content=document.createDocumentFragment();
    for(const [n,option] of options.entries()) {
      const item=document.createElement('div');
      item.id='item-'+n;
      item.dataset.value=option.value;
      item.setAttribute('role','option');
      item.setAttribute('aria-selected',String(option.selected));
      item.textContent=option.textContent;
      if(option.lang)item.lang=option.lang;
      item.onclick=()=>{move(n);close(true);};
      content.append(item);
    }
    list.replaceChildren(content);
    dialog.showModal();
    list.focus({preventScroll:true});
    move(index);
    list.children[index].scrollIntoView({block:'center'});
  }
  dialog.oncancel=e=>{e.preventDefault();close();};
  cancel.onclick=()=>close();
  dialog.onkeydown=e=>{
    if(e.key==='Tab'){
      e.preventDefault();
      (document.activeElement===list?cancel:list).focus();
      return;
    }
    if(e.target!==list || e.isComposing)return;
    const keys={ArrowUp:index-1,ArrowDown:index+1,ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:options.length-1,PageDown:Math.min(index+8,options.length-1),PageUp:Math.max(index-8,0)};
    if(Object.hasOwn(keys,e.key))move(keys[e.key]);
    else if(e.key==='Enter'||e.key===' ')close(true);
    else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey) {
      const now=performance.now();
      prefix=(now-lastKey<900?prefix:'')+e.key.toLowerCase();lastKey=now;
      move(options.findIndex(o=>o.textContent.toLowerCase().startsWith(prefix)));
    } else return;
    e.preventDefault();e.stopPropagation();
  };
  for(const select of document.querySelectorAll('select')) {
    const locale=select.id==='languageChoice';
    const button=locale?select.nextElementSibling:document.createElement('button');
    button.type='button';
    if(!locale) {
      button.className='inlay';
      button.id=select.id+'Button';
    }
    button.setAttribute('aria-haspopup','listbox');
    button.setAttribute('aria-controls',list.id);
    button.setAttribute('aria-expanded','false');
    const label=document.querySelector('label[for="'+select.id+'"]');
    if(label)label.htmlFor=button.id;
    button.onclick=()=>open(select,button);
    button.onkeydown=e=>{
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault();e.stopPropagation();open(select,button);
      }
    };
    select.hidden=true;
    if(!locale)select.after(button);
    bindings.set(select,button);
    select.addEventListener('change',syncPickers);
  }
  syncPickers();
}
