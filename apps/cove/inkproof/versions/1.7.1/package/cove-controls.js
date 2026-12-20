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
      const {get,set}=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value");
      Object.defineProperty(slider,"value",{configurable:true,get,set(value){set.call(this,value);paint(this)}});
    }
  }
  attach(document.documentElement);
  new MutationObserver(records=>{
    for(const record of records){
      if(record.type==="attributes")attach(record.target);
      else record.addedNodes.forEach(attach);
    }
  }).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:["value","min","max","type"]});
})();
