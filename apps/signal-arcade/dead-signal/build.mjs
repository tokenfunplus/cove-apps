// Only the portable edition accepts the arcade's optional launch preset.
const arcadePreset=`<script>
if(!globalThis.ArcadeStart && location.hash){
  const args=new URLSearchParams(location.hash.slice(1));
  const language=['en','zh-CN','ja'].indexOf(args.get('lang'));
  const nightline=args.get('nightline')==='1';
  if(language!==-1||args.get('event')==='1'||nightline){
    globalThis.ArcadeStart={language,nightline,event:args.get('event')==='1'};
    try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
  }
}
</script>`;
// The portable edition inlines the same local artwork, audio, engine and fonts.
import { readFileSync, writeFileSync } from "node:fs";
const root=new URL("versions/2.1.0/package/",import.meta.url);
const file=name=>readFileSync(new URL(name,root)),read=name=>file(name).toString("utf8");
const assets=read("art.js").match(/const assets="([^"]+)"/)[1].split(" ");
const packed=Object.fromEntries(assets.map(id=>[id,"data:image/webp;base64,"+file(id+".webp").toString("base64")]));
packed.panels="data:image/webp;base64,"+file("panels.webp").toString("base64");
let html=read("index.html").replace('<head>',()=>'<head>'+arcadePreset)
  .replace('<link rel="stylesheet" href="stage.css">',()=>'<style>'+read("stage.css").replace("display.woff2","data:font/woff2;base64,"+file("display.woff2").toString("base64"))+'</style>')
  .replace('<script src="/cove-sdk.js"></script>',()=>'<script>window.Packed='+JSON.stringify(packed)+'</script>')
  .replace(/<script src="([a-z]+\.js)"><\/script>/g,(_,name)=>'<script>'+read(name).replace(/\p{Script=Han}/gu,char=>char.split('').map(unit=>'\\u'+unit.charCodeAt(0).toString(16).padStart(4,'0')).join(''))+'</script>')
  .replace("</body>",()=>'<script type="text/plain" id="font-license">'+read("font.txt")+'</script></body>');
if(!process.argv[2])throw Error("Supply an output filename");
if(Buffer.byteLength(html)>25_000_000)throw Error("Standalone edition exceeds 25 MB");
writeFileSync(process.argv[2],html);
