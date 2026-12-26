// Bundle a self-contained local editor. Only the standalone page can download a WAV directly.
import { readFileSync,writeFileSync } from "node:fs";
const asset=(file,encoding="utf8")=>readFileSync(new URL("./versions/0.9.2/package/"+file,import.meta.url),encoding);
const png=file=>"data:image/png;base64,"+asset(file,"base64");

function browser() {
  globalThis.PauseBrowser={
    download(blob,name) {
      const anchor=document.createElement("a");
      anchor.href=URL.createObjectURL(blob);
      anchor.download=name;
      anchor.click();
      setTimeout(()=>URL.revokeObjectURL(anchor.href),60000);
    }
  };
}

const html=asset("index.html")
  .replace('href="icon.png"',()=> 'href="'+png("icon.png")+'"')
  .replace(/<link rel="stylesheet" href="(cove-controls|style)\.css">/g,(_,name)=>'<style>'+asset(name+".css")+'</style>')
  .replace('<script src="/cove-sdk.js"></script>',"")
  .replace(/<script defer src="[^"]+"><\/script>/g,"")
  .replace("</body>",()=>'<script>('+browser.toString()+')();\n'+
    ["locale.js","zh-editor.js","zh-speech.js","settings.js","audio.js","host.js","demo.js","fallback.js","membrane.js","lens.js","scenes.js","dormant.js","sensing.js",
      "aberration.js","rebirth.js","awareness.js","wave.js","sample.js","disfluency.js","speech.js","app.js"].map(file=>asset(file)).join("\n")
      .replace(/<\/script/gi,"<\\/script")+
    "</script></body>");
writeFileSync(process.argv[2]||"Pausefold.html",html);
