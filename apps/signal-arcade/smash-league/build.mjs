// Only the portable edition accepts the arcade's optional launch preset.
const arcadePreset=`<script>
if(!globalThis.ArcadeStart && location.hash){
  const args=new URLSearchParams(location.hash.slice(1));
  const language=['en','zh-CN','ja'].indexOf(args.get('lang'));
  if(language!==-1||args.has('pro')||args.has('comic')||args.get('event')==='1'){
    globalThis.ArcadeStart={language,comic:args.get('comic')==='1',pro:args.get('pro')==='1',event:args.get('event')==='1'};
    try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
  }
}
</script>`;
// Produce a single portable arcade cabinet, with the same physics as the Cove edition.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
const dir=new URL('./versions/2.1.0/package/',import.meta.url);
const read=f=>readFileSync(new URL(f,dir),'utf8');
const data=(file,type)=>'data:'+type+';base64,'+readFileSync(new URL(file,dir)).toString('base64');
const embedded=Object.fromEntries(readdirSync(dir).filter(f=>f.endsWith('.webp')&&f!=='badge.webp').map(f=>[f.slice(0,-5),data(f,'image/webp')]));
const html=read('index.html').replace('<head>',()=>'<head>'+arcadePreset).replace('<link rel="stylesheet" href="cabinet.css">',()=>'<style>'+read('cabinet.css').replace('display.woff2',data('display.woff2','font/woff2'))+'</style>')
  .replace('<script src="/cove-sdk.js"></script>',()=>'<script>globalThis.embedded='+JSON.stringify(embedded)+'</script>')
  .replace(/<script src="([a-z]+\.js)"><\/script>/g,(_,path)=>'<script>'+read(path).replace(/\p{Script=Han}/gu,char=>char.split('').map(unit=>'\\u'+unit.charCodeAt(0).toString(16).padStart(4,'0')).join(''))+'</script>')
  .replace('</body>',()=>'<script type="text/plain" id="font-license">'+read('font.txt')+'</script></body>');
if(Buffer.byteLength(html)>=25_000_000)throw Error('Standalone exceeds 25 MB');
if(!process.argv[2])throw Error('Specify an output .html path');
writeFileSync(process.argv[2],html);
