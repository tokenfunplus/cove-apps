const fontData={};
for (const proto of [Map.prototype,WeakMap.prototype]) {
  if(!proto.getOrInsertComputed) Object.defineProperty(proto,"getOrInsertComputed",{value(key,fn){if(!this.has(key))this.set(key,fn(key));return this.get(key)}});
  if(!proto.getOrInsert) Object.defineProperty(proto,"getOrInsert",{value(key,value){if(!this.has(key))this.set(key,value);return this.get(key)}});
}
if(!Uint8Array.prototype.toHex) Uint8Array.prototype.toHex=function(){return Array.from(this,b=>b.toString(16).padStart(2,"0")).join("")};
if(!Uint8Array.fromBase64) Uint8Array.fromBase64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
if(!Promise.withResolvers) Promise.withResolvers=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject}};
