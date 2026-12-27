import {locale, languageNames} from './language.js';

// A separate control per surface. Inline cards never request a database write.
export function bindLanguage(onSelect) {
  const trigger=document.getElementById('language');
  const shell=trigger.closest('main');
  const menu=document.createElement('div');
  const inline=!!shell.classList.contains('parchment');
  menu.id='language-menu';
  menu.hidden=true;
  menu.setAttribute('role','menu');
  menu.setAttribute('aria-labelledby','language');
  trigger.setAttribute('aria-haspopup','menu');
  trigger.setAttribute('aria-controls',menu.id);
  trigger.setAttribute('aria-expanded','false');
  if (inline) document.getElementById('number').after(menu);
  else trigger.parentElement.after(menu);

  const choices=Object.entries(languageNames).map(([code,name])=>{
    const option=document.createElement('button');
    option.type='button';
    option.lang=code;
    option.textContent=name;
    option.dataset.language=code;
    option.setAttribute('role','menuitemradio');
    option.tabIndex=-1;
    option.addEventListener('click',()=>{
      close(true);
      if (code!==locale) onSelect(code);
    });
    menu.append(option);
    return option;
  });
  function align() {
    if (inline || menu.hidden) return;
    const box=trigger.getBoundingClientRect(), outer=shell.getBoundingClientRect();
    menu.style.left=Math.max(5,box.left-outer.left)+'px';
    menu.style.top=box.bottom-outer.top+7+'px';
  }
  function close(restore=false) {
    if (menu.hidden) return;
    menu.hidden=true;
    trigger.setAttribute('aria-expanded','false');
    if (restore) trigger.focus({preventScroll:true});
  }
  function open() {
    for (const option of choices) option.setAttribute('aria-checked',String(option.lang===locale));
    menu.hidden=false;
    trigger.setAttribute('aria-expanded','true');
    align();
    choices.find(o=>o.lang===locale).focus({preventScroll:true});
  }
  trigger.onclick=()=>menu.hidden?open():close(true);
  trigger.addEventListener('keydown',event=>{
    if (event.key==='ArrowDown'||event.key==='ArrowUp') {
      event.preventDefault();
      open();
    }
  });
  menu.addEventListener('keydown',event=>{
    if (event.key==='Tab') return close(true);
    if (event.key==='Escape') {
      event.preventDefault();
      event.stopPropagation();
      return close(true);
    }
    const n=choices.indexOf(document.activeElement), size=choices.length;
    const index={Home:0,End:size-1,ArrowUp:(n+size-1)%size,ArrowDown:(n+1)%size,
      ArrowLeft:(n+size-1)%size,ArrowRight:(n+1)%size}[event.key];
    if (!Number.isInteger(index)) return;
    event.preventDefault();
    choices[index].focus();
  });
  document.addEventListener('pointerdown',e=>{
    if (!menu.contains(e.target)&&!trigger.contains(e.target)) close();
  },true);
  document.addEventListener('focusin',e=>{
    if (!menu.contains(e.target)&&!trigger.contains(e.target)) close();
  });
  if (!inline) new ResizeObserver(align).observe(shell);
}
