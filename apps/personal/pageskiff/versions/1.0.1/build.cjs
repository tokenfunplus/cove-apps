const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
process.chdir(__dirname);
const read=name=>fs.readFileSync("package/"+name,"utf8");
const save=(name,content)=>fs.writeFileSync("package/"+name,content);
if(process.argv.includes("--vendor")){
  const vendors={"pdf-lib":"LICENSE.md","jszip":"LICENSE.markdown","pdfjs-dist":"LICENSE"};
  const dir=lib=>path.dirname(require.resolve(lib+"/package.json"));
  const raw=(lib,file)=>fs.readFileSync(path.join(dir(lib),file));
  const notices=Object.entries(vendors).map(([lib,license])=>lib+" "+require(lib+"/package.json").version+"\n"+raw(lib,license));
  for(const [lib,file] of [["pdf-lib","pdf-lib.min.js"],["jszip","jszip.min.js"]])save(file,raw(lib,"dist/"+file));
  for(const name of ["pdf","pdf.worker"]){
    // Preload both public globals. No module fetch or Worker is needed in a Cove frame.
    const js=raw("pdfjs-dist","build/"+name+".min.mjs").toString().replace(/export\{[^{}]+\};?\s*$/,"").replaceAll("import.meta.url","document.baseURI");
    save(name+".js",'/* PageSkiff adapter: classic script, current document URL. */\n(()=>{"use strict";\n'+js+'\n})();');
  }
  const assets={};
  for(const folder of ["standard_fonts","cmaps"])for(const file of fs.readdirSync(path.join(dir("pdfjs-dist"),folder)).sort()){
    const buf=raw("pdfjs-dist",folder+"/"+file);
    if(file.startsWith("LICENSE")) notices.push("PDF.js "+folder+"/"+file+"\n"+buf);
    else assets[file]=buf.toString("base64");
  }
  // Keep individual resources small for the host.
  const chunks=[{}, {}, {}, {}];
  Object.entries(assets).forEach(([k,v],i)=>chunks[i%4][k]=v);
  chunks.forEach((chunk,i)=>save("fonts"+i+".js","Object.assign(fontData,"+JSON.stringify(chunk)+");"));
  save("licenses.txt",notices.join("\n\n"));
  save("samples.js","const covers="+JSON.stringify(['tidal','light'].map(n=>'data:image/png;base64,'+fs.readFileSync('samples/'+n+'.png').toString('base64')))+";const samples="+JSON.stringify(Object.fromEntries(fs.readdirSync("samples").filter(n=>n.endsWith(".pdf")).sort().reverse().map(n=>[n,fs.readFileSync("samples/"+n).toString("base64") ])))+";");
}
const page=read("index.html"),scripts=Array.from(page.matchAll(/<script src="([^"]+)"[^>]*><\/script>/g),m=>m[1]).filter(n=>n[0]!=="/");
const html=page.replace(/ *<script src=.*\n/g,"").replace('<link rel="stylesheet" href="cove-controls.css">',()=>'<style>'+read('cove-controls.css')+'</style>').replace(/<link rel="stylesheet" href="desk.css">/,()=>'<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; img-src data:; connect-src \'none\'"><style>'+read("desk.css")+'</style>').replace("</body>",()=>scripts.map(n=>"<script>\n"+read(n).replace(/<\/script/gi,"<\\/script")+"\n</script>").join("\n")+'<template id="notices">'+read("licenses.txt").replaceAll("&","&amp;").replaceAll("<","&lt;")+'</template></body>');
fs.writeFileSync("PageSkiff.html",html);
save("PageSkiff.html",html);
if(process.argv.includes("--pack")){
  const pack="PageSkiff-1.0.1.coveapp";
  const stage=fs.mkdtempSync(".packed-");
  const next=path.resolve(stage,pack);
  cp.execFileSync("coveapp",["pack","package",next],{stdio:"inherit"});
  cp.execFileSync("coveapp",["validate",next],{stdio:"inherit"});
  fs.renameSync(next,pack);fs.rmdirSync(stage);
  const size={archive:fs.statSync(pack).size,expanded:fs.readdirSync("package").reduce((s,f)=>s+fs.statSync("package/"+f).size,0),offline:Buffer.byteLength(html)};
  console.log(size);
  if(size.expanded+size.offline>=20000000 || size.archive>=20000000)throw Error("Size limit");
}
