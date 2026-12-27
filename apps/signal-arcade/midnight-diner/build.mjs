// Only the portable edition accepts the arcade's optional launch preset.
const arcadePreset=`<script>
if(!globalThis.ArcadeStart && location.hash){
  const args=new URLSearchParams(location.hash.slice(1));
  const language=['en','zh-CN','ja'].indexOf(args.get('lang'));
  const rush=args.get('rush')==='1';
  if(language!==-1||rush||args.get('event')==='1'){
    globalThis.ArcadeStart={language,rush,event:args.get('event')==='1'};
    try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
  }
}
</script>`;
// Self-contained edition for a desktop browser. The installed edition uses the host SDK.
import { readFileSync, writeFileSync } from "node:fs";
const folder = new URL("./versions/2.1.0/package/",import.meta.url);
const read = path => readFileSync(new URL(path,folder),"utf8");
const asData = (path, mime) => "data:"+mime+";base64," + readFileSync(new URL(path,folder)).toString("base64");
const images = Object.fromEntries(read("paint.js").match(/const assetNames="([^"]+)"/)[1].split(" ").map(id=>[id,asData(id+".webp","image/webp")]));
images.panels=asData("panels.webp","image/webp");
const css = read("diner.css").replace('display.woff2',asData("display.woff2","font/woff2"));
const html=read("index.html").replace('<head>',()=>'<head>'+arcadePreset)
  .replace('<link rel="stylesheet" href="diner.css">',()=>'<style>'+css+'</style>')
  .replace('<script src="/cove-sdk.js"></script>',()=>'<script>window.Embedded='+JSON.stringify(images)+'</script>')
  .replace(/<script src="([a-z]+\.js)"><\/script>/g,(_,file)=>'<script>'+read(file).replace(/\p{Script=Han}/gu,char=>char.split('').map(unit=>'\\u'+unit.charCodeAt(0).toString(16).padStart(4,'0')).join(''))+'</script>');
if(!process.argv[2])throw Error("Choose an output HTML path");
const result=html.replace("</body>",()=>'<script type="text/plain" id="font-license">'+read("font.txt")+"</script></body>");
if(Buffer.byteLength(result)>25_000_000)throw Error("The standalone build exceeds 25 MB");
writeFileSync(process.argv[2],result);
