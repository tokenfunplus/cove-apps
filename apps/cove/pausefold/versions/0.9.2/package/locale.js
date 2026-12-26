(() => {
  "use strict";
  const dictionary=new Map(), listeners=new Set(), labels=[];
  let preference="auto";
  const resolve=value=>value==="auto" ? (/^zh(?:-|$)/i.test(navigator.language)?"zh":"en") : value;
  let language=resolve(preference);
  function t(key,...values){
    const template=language==="zh" ? dictionary.get(key)??key : key;
    return values.length ? template.replace(/\{(\d+)\}/g,(chunk,index)=>values[index]??chunk) : template;
  }
  // Capture only original UI nodes, before transcripts and filenames arrive.
  // Keeping the original nodes preserves icons, focus and event handlers.
  function bind(root){
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    for(let node=walker.nextNode();node;node=walker.nextNode()){
      if(node.parentElement.closest("script,style,#filename,textarea"))continue;
      const original=node.nodeValue,key=original.trim();
      if(key&&dictionary.has(key))labels.push(()=>{
        if(node.isConnected)node.nodeValue=original.replace(key,()=>t(key));
      });
    }
    for(const element of [root,...root.querySelectorAll("[title],[aria-label],[placeholder]")]){
      for(const attribute of ["title","aria-label","placeholder"]){
        const key=element.getAttribute(attribute);
        if(!key||!dictionary.has(key))continue;
        let last=key;
        labels.push(()=>{
          if(element.getAttribute(attribute)===last)element.setAttribute(attribute,last=t(key));
        });
      }
    }
    paint();
  }
  function paint(){
    document.documentElement.lang=language==="zh"?"zh-CN":"en";
    for(const update of labels)update();
    for(const notify of listeners)notify(language);
  }
  function set(value){
    if(!["auto","zh","en"].includes(value))return;
    preference=value;
    if(language!==resolve(value)){
      language=resolve(value);
      paint();
    }
  }
  window.addEventListener("languagechange",()=>set(preference));
  globalThis.PauseLocale=Object.freeze({
    t,bind,set,current:()=>language,onChange:fn=>listeners.add(fn),
    register:strings=>{for(const [key,value] of Object.entries(strings))dictionary.set(key,value)}
  });
})();
