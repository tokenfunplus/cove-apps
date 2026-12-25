let onLeave=null,pending=null;
const thumbObserver=new IntersectionObserver(entries=>{
  for(const {target:img,isIntersecting} of entries)if(isIntersecting){
    thumbObserver.unobserve(img);
    const p=pages.find(item=>item.id===img.dataset.page);
    if(!p)continue;
    p.loading??=miniature(p,files.get(p.source)?.doc).then(url=>p.thumb=url);
    p.loading.then(url=>{if(img.isConnected)img.src=url}).catch(()=>img.alt=t("Unsupported page"));
  }
},{rootMargin:"250px"});
const labelFor=id=>toolStrings[id][0][language];
const baseName=s=>s.trim().replace(/\.pdf$/i,"").replace(/[^\p{L}\p{N} _.-]/gu,"_").slice(0,64).replace(/^\.+/,"")||"PageSkiff";
const sizeText=n=>n.toLocaleString()+" B";
function field(name,value="",type="text",min,max){
  const wrap=element("label","field",t(name)),entry=element(type==="textarea"?"textarea":"input");
  if(type!=="textarea")entry.type=type;
  if(min!=null)entry.min=min;if(max!=null)entry.max=max;
  entry.value=value;entry.required=true;wrap.append(entry);
  if(type==="number")stepControl(entry,name);
  body.append(wrap);return entry;
}
function stepControl(input,label) {
  const wrap=element("span","cv-step");
  const shift=delta=>e=>{
    e.preventDefault();
    if(input.disabled||input.readOnly)return;
    if(delta>0)input.stepUp();else input.stepDown();
    input.dispatchEvent(new Event("input",{bubbles:true}));
    input.dispatchEvent(new Event("change",{bubbles:true}));
  };
  const less=button("−",shift(-1)),more=button("+",shift(1));
  less.setAttribute("aria-label",t("Decrease")+" · "+t(label));
  more.setAttribute("aria-label",t("Increase")+" · "+t(label));
  input.setAttribute("aria-label",t(label));
  input.before(wrap);wrap.append(less,input,more);
}
function message(key){
  let el=$("issue");
  if(!el){el=element("p","issue");el.id="issue";el.setAttribute("role","alert");body.append(el)}
  el.textContent=t(key);el.scrollIntoView({block:"nearest"});
}
function endJob(){
  epoch++;const stop=onLeave;onLeave=null;stop?.();
}
function busy(label,work){
  open(label);
  const progress=element("progress"),line=element("p","scope",t("Working…"));
  body.append(progress,line);
  action(t("Cancel"),close);
  const stamp=epoch;
  const active=(i,n)=>{
    if(epoch!==stamp||!dialog.open)throw new DOMException("Cancelled","AbortError");
    if(n){progress.max=n;progress.value=i;line.textContent=t("Working…")+" "+i+" / "+n}
  };
  Promise.resolve().then(()=>work(active)).catch(e=>{
    if(stamp!==epoch||!dialog.open)return;
    progress.remove();line.remove();message(e.userKey||"Could not process this file.");
  });
}
async function saveLanguage(){
  try{
    if(hosted)await cove.sql.execute("INSERT OR REPLACE INTO ui(id,locale) VALUES (1,?)",[languages[language]]);
    else localStorage.setItem("pageskiff.language",languages[language]);
  }catch{}
}
function clearWorkspace(){
  endJob();
  for(const f of files.values()){f.doc.destroy().catch(()=>{});delete sources[f.source]}
  files.clear();pages=[];edits=new Map();past.length=future.length=0;
  draft=numbering=properties=null;demo=false;selected.clear();show("all");
}
function confirmReset(then){
  open(t("Clear workspace"));info(t("Close all files and discard unsaved edits?"));
  action(t("Cancel"),close);
  action(t("Clear workspace"),()=>{close();then()},true);
}
function chooseFiles(id=null){
  const start=()=>{pending=id;$("input").value="";$("input").click()};
  start();
}
function loadFiles(incoming,next=null,sample=false,replaceDemo=false){
  if(!incoming.length)return;
  if(demo&&!sample&&!replaceDemo)return confirmReset(()=>loadFiles(incoming,next,false,true));
  if(!hosted&&incoming.length===1&&incoming[0].name.endsWith(".json")){
    if(incoming[0].size>1050000)return feedback(t("File too large"),null);
    return incoming[0].text().then(receive);
  }
  busy(t("Add files"),async active=>{
    const loaded=[],skipped=[];
    let used=[...files.values()].reduce((sum,f)=>sum+f.data.length,0);
    try{
      for(const file of incoming){
        active();
        try{
          if(used+file.size>145000000)fail("File too large");
          const f=await inspectFile(file,active,(i,n)=>{active(i,n);$("title").textContent=file.name});
          loaded.push(f);used+=f.data.length;
        }catch(e){active();skipped.push(file.name+" · "+t(e.userKey||"Could not process this file."))}
      }
      active();
    }catch(e){for(const f of loaded)f.doc.destroy();throw e}
    if(replaceDemo&&loaded.length)clearWorkspace();
    for(const f of loaded){
      files.set(f.source,f);
      const base=f.name.replace(/\.pdf$/i,"");
      let label=base,n=1;
      while(Object.values(sources).includes(label))label=base+" ("+(++n)+")";
      sources[f.source]=label;
    }
    const added=loaded.flatMap(f=>f.list);
    if(added.length){
      demo=sample;
      if(pages.length)edit([...pages,...added],[],t("Added")+" · "+plural(added.length));
      else{pages=added;show("all")}
    }
    const resume=()=>{
      close();
      if(!added.length)return;
      if(next==="16")selected=new Set(added.filter(p=>files.get(p.source)?.isImage));
      if(next){render();tool(next)}
    };
    if(skipped.length){
      open(t("Files skipped"));for(const text of skipped)info(text);
      action(t("Done"),resume,true);
    }else resume();
  });
}
function startDesk(){
  $("cover1").src=covers[0];$("cover2").src=covers[1];
  $("pick").onclick=$("add").onclick=()=>chooseFiles();
  $("sample").onclick=()=>loadFiles(Object.entries(samples).map(([name,s])=>new File([un64(s)],name)),null,true);
  $("input").onchange=e=>loadFiles([...e.target.files],pending);
  document.ondragover=e=>{
    if(dragged||dialog.open)return;
    e.preventDefault();$("desk").classList.add("dropping");
  };
  document.ondragleave=e=>{if(!e.relatedTarget)$("desk").classList.remove("dropping")};
  document.ondrop=e=>{
    $("desk").classList.remove("dropping");e.preventDefault();
    if(dialog.open||dragged)return;
    const raw=e.dataTransfer.getData("text/plain");
    if(!hosted&&raw.startsWith('{"pageskiff":1,'))return receive(raw);
    loadFiles([...e.dataTransfer.files]);
  };
  if(!hosted){
    $("importBox").hidden=false;
    $("input").accept+=",.json";
    document.onpaste=e=>{
      if(dialog.open||e.target.matches("input,textarea"))return;
      const raw=e.clipboardData.getData("text/plain").trim();
      if(raw.startsWith('{"pageskiff":1,')){e.preventDefault();receive(raw)}
    };
  }
  setLanguage(language);
  const initial=language;
  (async()=>{
    let pref;
    if(hosted){
      await cove.ready;
      await cove.sql.migrate([[{sql:"CREATE TABLE IF NOT EXISTS ui(id INTEGER PRIMARY KEY,locale TEXT)"}]]);
      pref=(await cove.sql.query("SELECT locale FROM ui WHERE id=1"))[0]?.locale;
    }else pref=localStorage.getItem("pageskiff.language");
    if(languages.includes(pref)&&initial===language&&!dialog.open)setLanguage(languages.indexOf(pref));
  })().catch(()=>{});
}
async function zip(files){
  if(files.length===1)return files[0];
  const archive=new JSZip();
  for(const f of files)archive.file(f.name,f.data);
  return {name:"PageSkiff.zip",data:await archive.generateAsync({type:"uint8array",compression:"STORE"})};
}
const formats={pdf:"application/pdf",zip:"application/zip",png:"image/png",jpg:"image/jpeg",txt:"text/plain",md:"text/markdown",csv:"text/csv"};
function saveDirect(name,data){
  const a=element("a");a.href=URL.createObjectURL(new Blob([data],{type:formats[name.split(".").at(-1)]}));
  a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
function receive(raw){
  try{
    const {pageskiff,name,base64}=JSON.parse(raw);
    if(pageskiff!==1||typeof name!=="string"||!/^[\p{L}\p{N} _.-]{1,100}\.(?:pdf|jpg|png|zip|md|txt|csv)$/u.test(name)||base64.length>200000000)throw Error();
    const data=un64(base64),ext=name.split(".").at(-1);
    const prefix={pdf:[37,80,68,70],zip:[80,75,3,4],png:[137,80,78,71],jpg:[255,216]};
    if(prefix[ext]?.some((byte,i)=>data[i]!==byte))throw Error();
    readyFile(name,data);
  }catch{feedback(t("Invalid transfer"),null)}
}
function readyFile(name,data,extra){
  open(t("New copy"),"review");info(name+" · "+sizeText(data.length),"scope");
  extra?.();
  action(t("Done"),close);
  if(!hosted){
    action(t("Save file"),()=>saveDirect(name,data),true);return;
  }
  if(data.length<=1048576&&/\.(txt|csv|md)$/.test(name)){
    action(t("Save file"),()=>saveText(name,decode(data)),true);return;
  }
  if(data.length>145000000)return info(t("Use the offline page for large outputs."));
  const raw=JSON.stringify({pageskiff:1,name,base64:b64(data)});
  info(t("Open PageSkiff.html in your browser. Drag the file below onto it, or copy here and paste there. The clipboard will contain your document."));
  const tile=button(name,()=>copy.select(),"transfer");tile.draggable=true;
  tile.ondragstart=e=>{e.dataTransfer.effectAllowed="copy";e.dataTransfer.setData("text/plain",raw)};
  body.append(tile);
  const copy=field("Transfer data",raw,"textarea");copy.readOnly=true;copy.className="payload";
  if(raw.length<=1048576&&encode(raw).length<=1048576){
    info(t("Or save JSON and open it in PageSkiff.html."),"note");
    action(t("Save JSON"),()=>saveText("PageSkiff.json",raw));
  }
  action(t("Copy"),()=>{
    copy.focus();copy.select();
    try{if(document.execCommand("copy"))return message("Copied. Paste in PageSkiff.html.")}catch{}
    message(keyPrefix==="⌘ "?"Press ⌘ C":"Press Ctrl + C");
  },true);
}
async function saveText(name,text){
  try{const r=await cove.files.save({name,text});if(r?.downloaded)close()}
  catch{message("Check Cove permissions and try again.")}
}
function outputPDF(list,name="PageSkiff"){
  busy(t("Create PDF"),async active=>{
    const bytes=await createPDF(list,active);active();
    readyFile(name+".pdf",bytes,()=>pageStrip(list));
  });
}
function splitTool(list){
  const count=select(t("Pages per PDF"),list.map((p,i)=>String(i+1)));
  const cuts=field("Or split after positions","");cuts.placeholder="2, 5";
  const show=element("div","copy");body.append(show);
  let chunks;
  const run=action(t("Create PDF"),()=>busy(labelFor("02"),async active=>{
    const parts=[];
    for(const {name,part} of chunks){active(parts.length+1,chunks.length);parts.push({name,data:await createPDF(part,()=>active())})}
    const {name,data}=await zip(parts);active();readyFile(name,data);
  }),true);
  function update(){
    const fixed=count.selectedIndex+1;
    const indexes=cuts.value.trim()?cuts.value.split(/[, \u3001\uff0c]+/).map(Number):Array.from({length:Math.floor((list.length-1)/fixed)},(_,i)=>(i+1)*fixed);
    run.disabled=indexes.some((x,i)=>!Number.isInteger(x)||x<1||x>=list.length||x<=(indexes[i-1]||0))||!indexes.length;
    if(run.disabled){show.textContent=t("Check split positions");return}
    chunks=[...indexes,list.length].map((end,i)=>({name:"Part-"+String(i+1).padStart(2,"0")+".pdf",part:list.slice(indexes[i-1]||0,end)}));
    show.textContent=chunks.map(({name,part})=>name+" · "+plural(part.length)+"\n"+part.map(fileLabel).join(", ")).join("\n\n");
  }
  cuts.oninput=count.onchange=update;update();
}
function changePages(list,fn){
  const map=new Map(edits);
  busy(t("Apply"),async active=>{
    for(const [i,p] of list.entries()){
      active(i+1,list.length);
      const opt={...settings(p),...fn(p)};
      opt.thumb=await miniature(p,files.get(p.source)?.doc,opt);
      map.set(p,opt);
    }
    active();close();edit(pages,chosen(),t("Updated"),{edits:map,stay:true});
  });
}
function imageTool(){
  const list=scope().filter(p=>files.get(p.source)?.isImage);
  action(t("Add files"),()=>chooseFiles("16"),!list.length);
  if(list.length){pageStrip(list);geometryTool("16",list)}
}
function geometryTool(id,list){
  const selectPage=select(t("Preview"),list.map(fileLabel));
  const dims=[];
  let patch;
  if(id==="11"){
    for(const side of ["Left","Top","Right","Bottom"])dims.push(field(side,5,"number",0,48));
    info(t("Margins in percent"));
    patch=()=>({crop:dims.map(e=>+e.value)});
  }else{
    const size=select(t("Paper"),["A4","A3","Letter",t("Custom"),t("Original")]);
    const width=field("Width (mm)",210,"number",20,1400),height=field("Height (mm)",297,"number",20,1400);
    const pad=field("Margin (mm)",id==="16"?10:0,"number",0,70);dims.push(width,height,pad);
    patch=()=>{
      const i=size.selectedIndex;
      width.closest("label").hidden=height.closest("label").hidden=i!==3;pad.closest("label").hidden=i===4;
      return {size:i===4?null:[...(sizes[i]||[+width.value*72/25.4,+height.value*72/25.4]),pad.value*72/25.4]};
    };
  }
  const img=element("img","sheetPreview");body.append(img);
  const run=action(t("Apply"),()=>changePages(list,patch),true);
  let tick=0;
  function update(){
    const stamp=++tick,p=list[selectPage.selectedIndex],opt={...settings(p),...patch()};
    run.disabled=dims.some(e=>!e.closest("label").hidden&&!e.checkValidity());
    try{
      const {W,H}=layout(p,opt);
      picture(p,list,Math.min(580/W,680/H),opt).then(c=>{if(stamp===tick)img.src=c.toDataURL()}).catch(()=>{run.disabled=true});
    }catch{run.disabled=true}
  }
  body.querySelectorAll("select,input").forEach(e=>e.oninput=update);update();
}
function cols(...items){
  const box=element("div","columns");
  for(const item of items)box.append(item.closest("label"));
  body.append(box);
}
function asText(list,md){
  return list.map(p=>{
    const header=(md?"## ":"")+fileLabel(p)+"\n\n";
    if(!md||!p.lines.length||settings(p).ocr!=null)return header+(transcript(p)||"["+t("These pages contain no text.")+"]");
    const fonts=p.lines.map(l=>l.h).sort((a,b)=>a-b),normal=fonts[Math.floor(fonts.length/2)];
    return header+p.lines.map(row=>(row.h>normal*1.25?"### ":"")+row.text.replace(/^[•●▪]\s*/,"- ")).join("\n");
  }).join("\n\n");
}
function convertTool(id,list){
  if(id==="17"||id==="18"){
    const editor=field("Review text",asText(list,id==="18"),"textarea");
    info(t("Check inferred reading order."),"note");
    action(t("Save file"),()=>readyFile(id==="17"?"Pages.txt":"Pages.md",encode(editor.value)),true);
  }else if(id==="15"){
    const format=select(t("Format"),["PNG","JPEG"]),dpi=select("DPI",["96","144","216","300"]);
    cols(format,dpi);
    const dimensions=element("div","copy");body.append(dimensions);
    const run=action(t("Create images"),()=>busy(labelFor(id),async active=>{
      const images=[];
      for(const [i,p] of list.entries()){
        active(i+1,list.length);
        const c=await picture(p,list,[96,144,216,300][dpi.selectedIndex]/72);
        images.push({name:"Page-"+String(i+1).padStart(3,"0")+(format.selectedIndex?".jpg":".png"),data:await pixels(c,format.selectedIndex?"jpeg":"png")});
        files.get(p.source)?.doc.getPage(p.num).then(page=>page.cleanup());
      }
      const out=await zip(images);active();readyFile(out.name,out.data);
    }),true);
    dpi.onchange=()=>{
      const r=[96,144,216,300][dpi.selectedIndex]/72;
      run.disabled=false;
      dimensions.textContent=list.map(p=>{
        const {W,H}=layout(p);
        if(W*H*r*r>18000000||Math.max(W,H)*r>12000){run.disabled=true;return t("Image too large. Lower the resolution.")}
        return fileLabel(p)+" · "+Math.round(W*r)+" × "+Math.round(H*r);
      }).join("\n");
    };dpi.onchange();
  }else if(id==="19"){
    action(t("Extract"),()=>busy(labelFor(id),async active=>{
      const {found,repeats,masks}=await extractImages(list,active);active();
      open(labelFor(id),"review");
      info(t("{n} images",found.length)+" · "+t("{n} repeated",repeats)+" · "+t("{n} masks or unsupported",masks),"scope");
      action(t("Done"),close);
      if(!found.length)return;
      for(const item of found){
        const row=element("label","row"),check=element("input"),img=element("img");img.src=item.thumb;
        check.type="checkbox";check.checked=true;item.check=check;
        row.append(check,img,element("span",null,item.label));body.append(row);
      }
      action(t("Save file"),async()=>{
        const items=found.filter(i=>i.check.checked);if(!items.length)return message("Select at least one image.");
        const stamp=epoch,out=await zip(items);if(stamp===epoch&&dialog.open)readyFile(out.name,out.data);
      },true);
    }),true);
  }else if(id==="20")csvTool(list);
  else{
    const quality=select(t("Quality"),["High quality","Balanced","Small"].map(k=>t(k)));quality.selectedIndex=1;
    const focus=select(t("Preview"),list.map(fileLabel));
    action(t("Compare"),()=>busy(labelFor(id),async active=>{
      const a=await createPDF(list,active),b=await createPDF(list,active,quality.selectedIndex);
      const chosen=b.length<a.length?b:a;
      const crops=[];
      for(const data of [a,b]){
        active();
        const doc=await reader(data);
        try{
          const page=await doc.getPage(focus.selectedIndex+1),v=page.getViewport({scale:2});
          const c=surface(360,240);
          await page.render({canvasContext:c.getContext("2d"),viewport:v,transform:[1,0,0,1,(360-v.width)/2,(240-v.height)/2]}).promise;
          crops.push(c);
        }finally{await doc.destroy()}
      }
      active();open(labelFor(id),"review");
      info(sizeText(a.length)+" → "+sizeText(b.length),"scope");
      const box=element("div","compare");box.append(...crops);body.append(box);
      info(t(chosen===a?"No smaller result. Keep the original.":"Smaller copy"));
      action(t("Back to pages"),close);
      action(t("Save file"),()=>readyFile("PageSkiff.pdf",chosen),true);
    }),true);
  }
}
function csvTool(list){
  const entries=[];
  for(const p of list){
    const rows=settings(p).ocr!=null?transcript(p).split("\n").map(text=>({text,cells:[]})):p.lines;
    for(const row of rows)entries.push({p,row});
  }
  if(!entries.length){info(t("These pages contain no text."));return}
  const mode=select(t("Columns"),[t("Layout"),",",";",t("Tab"),t("Spaces")]);
  const from=field("From row",1,"number",1,entries.length),to=field("To row",Math.min(250,entries.length),"number",1,entries.length);
  cols(from,to);
  const box=element("div","cells");body.append(box);
  info(t("Formula prefixes are escaped. Import as text to keep leading zeros."),"note");
  const exportCSV=action(t("Save file"),()=>{
    const escape=s=>'"'+(/^\s*[=+@-]/.test(s)?"'":"")+s.replaceAll('"','""')+'"';
    const csv=Array.from(box.querySelectorAll("tr"),tr=>Array.from(tr.querySelectorAll("input"),el=>escape(el.value)).join(",")).join("\r\n");
    readyFile("Table.csv",encode("\ufeff"+csv));
  },true);
  const rebuild=()=>{
    const start=+from.value-1,end=+to.value;
    if(!from.checkValidity()||!to.checkValidity()||start>=end||end-start>500){box.textContent=t("Choose up to 500 rows.");exportCSV.disabled=true;return}
    const lines=entries.slice(start,end),table=element("table"),anchors=[];
    if(!mode.selectedIndex)for(const {row} of lines)for(const cell of row.cells){
      if(anchors.length<24&&!anchors.some(x=>Math.abs(cell.x-x)<12))anchors.push(cell.x);
    }
    anchors.sort((a,b)=>a-b);
    const rows=lines.map(({row})=>{
      if(mode.selectedIndex||!row.cells.length)return row.text.split([/\t| {2,}/,",",";","\t",/\s+/][mode.selectedIndex]);
      const vals=anchors.map(()=>"");
      for(const c of row.cells){
        const i=anchors.map(x=>Math.abs(x-c.x)).reduce((a,d,i,arr)=>d<arr[a]?i:a,0);
        vals[i]=(vals[i]+" "+c.text).trim();
      }
      return vals;
    });
    const cols=Math.max(...rows.map(r=>r.length));
    if(cols>60){box.textContent=t("Check inferred reading order.");exportCSV.disabled=true;return}
    rows.forEach((values,i)=>{
      const tr=element("tr");tr.append(element("th",null,i+start+1));
      tr.title=fileLabel(lines[i].p);
      for(let j=0;j<cols;j++){
        const cell=element("td"),el=element("input");el.value=values[j]||"";
        el.setAttribute("aria-label",(i+start+1)+" / "+(j+1));cell.append(el);tr.append(cell);
      }
      table.append(tr);
    });
    exportCSV.disabled=false;box.replaceChildren(table);
  };
  mode.onchange=from.oninput=to.oninput=rebuild;rebuild();
}
function metadataTool(id,list){
  const doc=files.get(list[0].source)?.src,meta=doc?readMeta(doc):{values:{},fields:[],xmp:false};
  const fields={};
  info((meta.fields.join(", ")||"—")+" · XMP "+(meta.xmp?"✓":"—"),"scope");
  if(id==="35")for(const k of refKeys)fields[k]=field(k,properties?.values?.[k]??meta.values[k]??"");
  else{
    fields.info=field("Document info","","checkbox");fields.xmp=field("XMP","","checkbox");
    fields.info.checked=fields.xmp.checked=true;
  }
  const props=()=>id==="35"?{values:Object.fromEntries(refKeys.map(k=>[k,fields[k].value]))}:{info:fields.info.checked,xmp:fields.xmp.checked};
  action(t("Apply"),()=>{close();edit(pages,chosen(),t("Updated"),{properties:props(),stay:true})});
  action(t("Create PDF"),()=>{
    const override=props();
    busy(labelFor(id),async active=>{
      const bytes=await createPDF(list,active,null,override),after=readMeta(await readPDF(bytes));active();
      if(override.xmp&&after.xmp||override.info&&after.fields.length)fail("Verification failed");
      readyFile("PageSkiff.pdf",bytes,()=>{
        info((after.fields.join(", ")||"—")+" · XMP "+(after.xmp?"✓":"—"));
        if(id==="35")for(const k of refKeys)info(t(k)+" · "+after.values[k]);
      });
    });
  },true);
}
