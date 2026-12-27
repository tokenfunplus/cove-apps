import {dictionary} from './dictionary.js';

export const languages=['en','zh-CN','ja','ko'];
const names=['English','简体中文','日本語','한국어'];
let active=0;
export const language=()=>languages[active];
export const local=(...variants)=>variants[active];
export const t=value=>active && Object.hasOwn(dictionary,value) ? dictionary[value][active-1] : value;
export function setLanguage(code) {
  active=Math.max(0,languages.indexOf(code));
  if(typeof document!=='undefined')document.documentElement.lang=language();
}

// Old cards use the original language of the mood in both the detail and
// the dated text. Only these fixed labels may be decoded as a saved mood.
const labels=new Map();
for(const mood of ['Bright','Tender','Calm','Heavy','Quiet']) {
  [mood,...dictionary[mood]].forEach((text,i)=>labels.set(text,{mood,code:languages[i]}));
}
export const localName=label=>labels.get(label)?.mood;
export const labelLocale=label=>labels.get(label)?.code;

// Bind only original, authored nodes, before user data is displayed.
// Never translate input values, drafts, excerpts or saved lettering.
export function labelPage(onChange) {
  const bindings=[];
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()) {
    const node=walker.currentNode;
    const original=node.data;
    const key=original.trim();
    if(Object.hasOwn(dictionary,key))bindings.push(()=>{if(node.isConnected) node.data=original.replace(key,t(key));});
  }
  for(const element of document.querySelectorAll('[title],[aria-label],[alt],[placeholder]')) {
    for(const attr of ['title','aria-label','alt','placeholder']) {
      const key=element.getAttribute(attr);
      if(key && Object.hasOwn(dictionary,key))bindings.push(()=>element.setAttribute(attr,t(key)));
    }
  }
  const title=document.title;
  const toggle=document.querySelector('[data-action=toggle-language]');
  const select=document.createElement('select');
  select.hidden=true;
  select.id='languageChoice';
  languages.forEach((code,i)=>{
    const option=new Option(names[i],code);
    option.lang=code;
    select.add(option);
  });
  toggle.before(select);
  select.onchange=()=>onChange(select.value);
  return ()=>{
    document.title=t(title);
    for(const bind of bindings)bind();
    select.value=language();
    select.setAttribute('aria-label',t('Language'));
    toggle.title=t('Language');
    toggle.lang=language();
    toggle.textContent=names[active];
  };
}
