// Keep the painted track in sync with keyboard, drag and programmatic changes.
(() => {
  const ranges=new WeakSet();
  const paint = slider => {
    const low=Number(slider.min||0), high=Number(slider.max||100);
    slider.style.setProperty("--cv-pct",100*(slider.valueAsNumber-low)/(high-low||1)+"%");
  };
  function attach(node) {
    if (!(node instanceof Element)) return;
    for (const slider of node.matches('input[type="range"]') ? [node] : node.querySelectorAll('input[type="range"]')) {
      paint(slider);
      if (ranges.has(slider)) continue;
      ranges.add(slider);
      slider.addEventListener("input",()=>paint(slider));
      for (const name of ["value","valueAsNumber"]) {
        if (Object.hasOwn(slider,name)) continue;
        const {get,set}=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,name);
        Object.defineProperty(slider,name,{configurable:true,get,set(value){set.call(this,value);paint(this)}});
      }
    }
  }
  document.addEventListener("reset",event=>setTimeout(()=>attach(event.target)));
  attach(document.documentElement);
  new MutationObserver(records=>{
    for(const record of records){
      if(record.type==="attributes")attach(record.target);
      else record.addedNodes.forEach(attach);
    }
  }).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:["value","min","max","type"]});
})();
