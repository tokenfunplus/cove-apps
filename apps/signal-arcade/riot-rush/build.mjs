// Self-contained edition for a desktop browser. The installed edition uses the host SDK.
import { readFileSync, writeFileSync } from "node:fs";
const folder = new URL("./versions/3.0.0/package/",import.meta.url);
const read = path => readFileSync(new URL(path,folder),"utf8");
const asData = (path, mime) => "data:"+mime+";base64," + readFileSync(new URL(path,folder)).toString("base64");
const images = Object.fromEntries(read("graphics.js").match(/const ids="([^"]+)"/)[1].split(" ").map(id=>[id,asData(id+".webp","image/webp")]));
const css = read("arcade.css").replace('display.woff2',asData("display.woff2","font/woff2"));
const html=read("index.html")
  .replace('<link rel="stylesheet" href="arcade.css">',()=>'<style>'+css+'</style>')
  .replace('<script src="/cove-sdk.js"></script>',()=>'<script>const Embedded='+JSON.stringify(images)+'</script>')
  .replace(/<script src="([a-z-]+\.js)"><\/script>/g,(_,file)=>'<script>'+read(file).replace('im.src=id+".webp"','im.src=Embedded[id]')+'</script>');
if(!process.argv[2])throw Error("Choose an output HTML path");
const result=html.replace("</body>",()=>'<script type="text/plain" id="font-license">'+read("font.txt")+"</script></body>");
if(Buffer.byteLength(result)>25_000_000)throw Error("The standalone build exceeds 25 MB");
writeFileSync(process.argv[2],result);
