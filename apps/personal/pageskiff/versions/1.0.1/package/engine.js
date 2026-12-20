// The source objects stay immutable. Undo stores edit maps and page references.
const files=new Map(),sources={blank:"Blank page"}, sizes=[[595.28,841.89],[841.89,1190.55],[612,792]];
const {PDFDocument,PDFName,PDFDict,PDFRawStream,PDFNumber,PDFArray}=PDFLib;
const key=PDFName.of,encode=text=>new TextEncoder().encode(text),decode=data=>new TextDecoder().decode(data);
const b64=data=>{let s="";for(let i=0;i<data.length;i+=32768)s+=String.fromCharCode(...data.subarray(i,i+32768));return btoa(s)};
const un64=s=>Uint8Array.fromBase64(s);
const readPDF=data=>PDFDocument.load(data,{updateMetadata:false});
const hosted=window.parent!==window && !!window.cove;
const fail=key=>{const e=new Error(key);e.userKey=key;throw e};
const pause=()=>new Promise(r=>setTimeout(r,0));
let edits=new Map(), properties=null, demo=false, epoch=0;
const settings=p=>edits.get(p)||{};
const transcript=p=>settings(p).ocr ?? p.text;
function surface(w,h,limit=18000000){
  if(!Number.isFinite(w+h)||w<1||h<1||w*h>limit||Math.max(w,h)>12000)fail("Image too large. Lower the resolution.");
  const canvas=document.createElement("canvas");
  canvas.width=Math.round(w);canvas.height=Math.round(h);return canvas;
}
function imageOf(url){
  const image=new Image();image.src=url;return image.decode().then(()=>image);
}
async function raster(bytes){
  const bitmap=await createImageBitmap(new Blob([bytes]),{imageOrientation:"from-image"});
  try{
    const c=surface(bitmap.width,bitmap.height,32000000);
    c.getContext("2d").drawImage(bitmap,0,0);
    return c;
  }finally{bitmap.close()}
}
const pixels=(c,type="png",quality=.91)=>new Promise((resolve,reject)=>c.toBlob(async b=>b?resolve(new Uint8Array(await b.arrayBuffer())):reject(new Error("Encode failed")),"image/"+type,quality));
async function imagePDF(bytes){
  const c=await raster(bytes);
  const doc=await PDFDocument.create(),jpg=bytes[0]===255;
  const img=jpg?await doc.embedJpg(await pixels(c,"jpeg",.96)):await doc.embedPng(await pixels(c));
  const width=c.width*.75,height=c.height*.75;
  doc.addPage([width,height]).drawImage(img,{x:0,y:0,width,height});
  return doc.save();
}
class PackedData {
  async fetch({filename}){
    if(!Object.hasOwn(fontData,filename))throw new Error("Missing resource");
    return un64(fontData[filename]);
  }
}
async function reader(data){
  const task=pdfjsLib.getDocument({data:data.slice(),disableFontFace:true,isEvalSupported:false,
    useSystemFonts:false,useWorkerFetch:false,useWasm:false,isOffscreenCanvasSupported:false,
    isImageDecoderSupported:false,BinaryDataFactory:PackedData,maxImageSize:32000000,verbosity:0});
  task.onPassword=()=>task.destroy();
  return task.promise;
}
function textLines(items,view){
  const rows=[];
  for(const it of items){
    if(!it.str?.trim())continue;
    const [a,b,c,d,x,y]=pdfjsLib.Util.transform(view.transform,it.transform);
    const size=Math.hypot(c,d)||it.height||10;
    const line={text:it.str.trim(),x,y,w:it.width,h:size,straight:Math.abs(b)<.01&&a>0};
    let row=rows.at(-1);
    if(!row||Math.abs(row.y-y)>Math.max(2,size*.32)){row={y,cells:[]};rows.push(row)}
    row.cells.push(line);
  }
  return rows.map(row=>{
    const cells=[];
    for(const cell of row.cells.sort((a,b)=>a.x-b.x)){
      const last=cells.at(-1);
      const gap=last?cell.x-last.x-last.w:0;
      if(last&&gap>=-1&&gap<cell.h*.7&&cell.straight&&last.straight){
        last.text+=(gap>cell.h*.1?" ":"")+cell.text;
        last.w=cell.x+cell.w-last.x;last.h=Math.max(cell.h,last.h);
      }else cells.push({...cell});
    }
    return {cells,h:Math.max(...cells.map(c=>c.h)),text:cells.map(c=>c.text).join("\t")};
  });
}
async function inspectFile(file,active,report){
  if(file.size>96000000)fail("File too large");
  let data=new Uint8Array(await file.arrayBuffer());
  const isImage=data[0]===255&&data[1]===216||data[0]===137&&data[1]===80;
  if(isImage)data=await imagePDF(data);
  const src=await readPDF(data).catch(()=>fail("Invalid or encrypted PDF"));
  if(src.catalog.has(key("Perms")) || src.context.enumerateIndirectObjects().some(([,obj])=>obj instanceof PDFDict && (obj.has(key("ByteRange")) || String(obj.get(key("FT")))==="/Sig"&&obj.has(key("V")))))fail("Signed PDF");
  const hasForm=!!src.catalog.get(key("AcroForm")) && (src.catalog.lookup(key("AcroForm"))?.lookup(key("Fields"))?.size()>0 || src.catalog.lookup(key("AcroForm"))?.has(key("XFA")));
  if(src.getPageCount()>500)fail("File too large");
  const doc=await reader(data);
  const source="file"+(++serial),list=[];
  try{
    for(let n=1;n<=doc.numPages;n++){
      active();report(n,doc.numPages);
      const pg=await doc.getPage(n),view=pg.getViewport({scale:1});
      if(!view.width||!view.height||pg.userUnit!==1)fail("Unsupported page");
      // WebKit supports readers on streams even where async iteration is absent.
      const stream=pg.streamTextContent().getReader(),items=[];
      try{
        for(;;){
          const {done,value}=await stream.read();
          if(done)break;
          items.push(...value.items);
        }
      }finally{stream.releaseLock()}
      const lines=textLines(items,view);
      const p={id:source+"-"+n,source,num:n,w:view.width,h:view.height,rotation:view.rotation,lines,text:lines.map(r=>r.text).join("\n")};
      list.push(p);
      if(n<=8)p.thumb=await miniature(p,doc);
      pg.cleanup();
    }
    return {data,doc,src,source,name:file.name,isImage,hasForm,list};
  }catch(e){await doc.destroy();throw e}
}
async function renderSource(p,scale,doc=files.get(p.source)?.doc){
  const c=surface(p.w*scale,p.h*scale),ctx=c.getContext("2d");
  if(!doc){ctx.fillStyle="white";ctx.fillRect(0,0,c.width,c.height);return c}
  const page=await doc.getPage(p.num);
  await page.render({canvasContext:ctx,viewport:page.getViewport({scale}),annotationMode:pdfjsLib.AnnotationMode.ENABLE}).promise;
  return c;
}
function layout(p,opt=settings(p)){
  const [l,top,r,b]=opt.crop||[0,0,0,0];
  const x=l*p.w/100,y=top*p.h/100,w=p.w*(100-l-r)/100,h=p.h*(100-top-b)/100;
  const [W,H,pad=0]=opt.size||[w,h];
  const k=Math.min((W-2*pad)/w,(H-2*pad)/h);
  if(k<=0||Math.min(w,h)<.1)fail("Unsupported page");
  return {x,y,w,h,W,H,k,dx:(W-k*w)/2,dy:(H-k*h)/2};
}
function numberString(p,list,config=numbering){
  if(!config)return "";
  const targets=list.filter(q=>config.targets.includes(q)),i=targets.indexOf(p)-Number(config.skip);
  if(i<0)return "";
  return String(config.start+i)+(config.total?" / "+(targets.length-Number(config.skip)):"");
}
function overlays(ctx,p,list,opt,scale,numbers=true){
  const {x,y,w,h,k,dx,dy,W,H}=layout(p,opt);
  ctx.save();ctx.scale(scale,scale);
  ctx.save();ctx.translate(dx,dy);ctx.scale(k,k);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();ctx.translate(-x,-y);
  for(const mark of opt.marks||[])drawMark(ctx,p,mark);
  ctx.restore();
  const n=numbers?numberString(p,list):"";
  if(n){
    ctx.fillStyle="#17201e";ctx.font="12px sans-serif";ctx.textAlign=numbering.placement;
    ctx.fillText(n,numbering.placement==="left"?W*.05:numbering.placement==="center"?W/2:W*.95,H-Math.min(20,H*.05));
  }
  ctx.restore();
}
async function picture(p,list,scale,opt=settings(p),numbers=true,doc){
  const {x,y,w,h,W,H,k,dx,dy}=layout(p,opt);
  const out=surface(W*scale,H*scale),ctx=out.getContext("2d");
  const mul=Math.min(scale*k,Math.sqrt(17000000/(p.w*p.h)),11000/Math.max(p.w,p.h));
  const original=await renderSource(p,mul,doc);
  ctx.fillStyle="white";ctx.fillRect(0,0,out.width,out.height);
  ctx.drawImage(original,x*mul,y*mul,w*mul,h*mul,dx*scale,dy*scale,w*k*scale,h*k*scale);
  overlays(ctx,p,list,opt,scale,numbers);
  return out;
}
async function miniature(p,doc,opt={}){
  const {W,H}=layout(p,opt);
  return (await picture(p,[p],Math.min(420/W,520/H),opt,false,doc)).toDataURL("image/jpeg",.88);
}
const refKeys=["Title","Author","Subject","Keywords"];
function readMeta(doc){
  const info=doc.context.lookup(doc.context.trailerInfo.Info);
  const values=Object.fromEntries(refKeys.map(field=>[field,info?.lookup(key(field))?.decodeText?.()||""]));
  return {values,fields:(info?.keys()||[]).map(k=>k.decodeText()),xmp:doc.catalog.has(key("Metadata"))};
}
function writeMeta(doc,props){
  if(!props)return;
  if(props.info){
    const ref=doc.context.trailerInfo.Info;
    if(ref)doc.context.delete(ref);
    delete doc.context.trailerInfo.Info;
  }
  if(props.xmp){
    const ref=doc.catalog.get(key("Metadata"));
    if(ref)doc.context.delete(ref);
    doc.catalog.delete(key("Metadata"));
  }
  if(props.values)for(const field of refKeys)doc["set"+field](field==="Keywords"?props.values[field].split(/\s*,\s*/):props.values[field]);
}
function transformPage(page,p,opt){
  const {x,y,w,h,W,H,k,dx,dy}=layout(p,opt);
  const {x:ox,y:oy}=page.getCropBox();
  const flip=p.rotation%180!==0;
  const [left,bottom]=({0:[x,p.h-y-h],90:[y,x],180:[p.w-x-w,y],270:[p.h-y-h,p.w-x-w]})[p.rotation];
  const X=ox+left,Y=oy+bottom;
  if(opt.size){
    if(page.node.Annots()?.size())fail("Resize annotations separately");
    page.scaleContent(k,k);page.translateContent((flip?dy:dx)-X*k,(flip?dx:dy)-Y*k);
    // Clip the scaled source before restoring PDF graphics state. Later marks
    // are already expressed in output space and must not inherit the fit matrix.
    const {pushGraphicsState,popGraphicsState,rectangle,clip,endPath}=PDFLib;
    const group=(...ops)=>page.doc.context.register(page.createContentStream(...ops));
    page.node.wrapContentStreams(group(pushGraphicsState(),rectangle(flip?dy:dx,flip?dx:dy,(flip?h:w)*k,(flip?w:h)*k),clip(),endPath()),group(popGraphicsState()));
    page.resetPosition();
    page.setMediaBox(0,0,flip?H:W,flip?W:H);
    page.setCropBox(0,0,flip?H:W,flip?W:H);
  }else if(opt.crop)page.setCropBox(X,Y,flip?h:w,flip?w:h);
}
async function createPDF(list,active=()=>{},compress=null,props=properties){
  const ref=files.get(list[0].source);
  const complete=ref&&ref.list.length===list.length&&list.every((p,i)=>ref.list[i]===p);
  if(!complete&&list.some(p=>files.get(p.source)?.hasForm))fail("Keep the complete form in original order");
  if(complete&&!props&&compress==null&&!list.some(p=>settings(p).size||settings(p).crop||settings(p).marks?.length||numberString(p,list)))return ref.data;
  const doc=complete?await readPDF(ref.data):await PDFDocument.create({updateMetadata:false});
  const copied=new Map();
  if(!complete)for(const id of new Set(list.map(p=>p.source))){
    const file=files.get(id);if(!file)continue;
    const subset=list.filter(p=>p.source===id);
    const copies=await doc.copyPages(file.src,subset.map(p=>p.num-1));
    subset.forEach((p,i)=>copied.set(p,copies[i]));
  }
  for(const [i,p] of list.entries()){
    active(i+1,list.length);
    const page=complete?doc.getPage(i):doc.addPage(copied.get(p)||[p.w,p.h]);
    const opt=settings(p);
    transformPage(page,p,opt);
    if(opt.marks?.length||numberString(p,list)){
      const {W,H}=layout(p,opt),scale=Math.min(2.5,Math.sqrt(9000000/(W*H)),10000/Math.max(W,H));
      const c=surface(W*scale,H*scale);
      overlays(c.getContext("2d"),p,list,opt,scale);
      const img=await doc.embedPng(await pixels(c));
      const box=page.getCropBox(),r=p.rotation||0;
      page.drawImage(img,{x:box.x+([90,180].includes(r)?box.width:0),y:box.y+([180,270].includes(r)?box.height:0),width:W,height:H,rotate:PDFLib.degrees(r)});
    }
    if(i%8===0)await pause();
  }
  if(compress!=null)await shrink(doc,compress,active);
  writeMeta(doc,props);
  const bytes=await doc.save({useObjectStreams:true,updateFieldAppearances:false});
  const check=await readPDF(bytes);
  if(check.getPageCount()!==list.length)fail("Verification failed");
  return bytes;
}
// Restrict image replacement to simple opaque 8-bit RGB streams. Preserve text and vector paths.
async function shrink(doc,quality,active){
  for(const [ref,obj] of doc.context.enumerateIndirectObjects()){
    if(!(obj instanceof PDFRawStream))continue;
    const dict=obj.dict,get=k=>dict.lookup(key(k));
    if(String(get("Subtype"))!=="/Image"||String(get("ColorSpace"))!=="/DeviceRGB"||String(get("BitsPerComponent"))!=="8"||["SMask","Mask","Decode","DecodeParms"].some(k=>get(k)))continue;
    const w=get("Width").asNumber(),h=get("Height").asNumber();
    if(w*h>18000000||w*h<2500)continue;
    active();
    let c;
    try{
      const f=String(get("Filter"));
      if(f==="/DCTDecode")c=await raster(obj.contents);
      else if(f==="/FlateDecode"&&w*h<8000000){
        const raw=PDFLib.decodePDFRawStream(obj).getBytes();
        if(raw.length!==3*w*h)continue;
        c=surface(w,h);const ctx=c.getContext("2d"),img=ctx.createImageData(w,h);
        for(let i=0,j=0;i<raw.length;){for(let k=0;k<3;k++)img.data[j++]=raw[i++];img.data[j++]=255}
        ctx.putImageData(img,0,0);
      }else continue;
      if(c.width!==w||c.height!==h)continue;
      const s=Math.min(1,[3200,2100,1250][quality]/Math.max(w,h));
      const dst=surface(w*s,h*s);dst.getContext("2d").drawImage(c,0,0,dst.width,dst.height);
      const data=await pixels(dst,"jpeg",[.89,.68,.42][quality]);
      if(data.length>=obj.contents.length)continue;
      const next=dict.clone();
      next.set(key("Width"),PDFNumber.of(dst.width));next.set(key("Height"),PDFNumber.of(dst.height));
      next.set(key("Filter"),key("DCTDecode"));doc.context.assign(ref,PDFRawStream.of(next,data));
    }catch{continue}
  }
}
async function extractImages(list,active){
  const found=[],seen=new Set();let masks=0,repeats=0;
  for(const [i,p] of list.entries()){
    active(i+1,list.length);
    if(!files.has(p.source))continue;
    const page=await files.get(p.source).doc.getPage(p.num);
    const {fnArray,argsArray}=await page.getOperatorList(),ops=pdfjsLib.OPS;
    for(const [j,fn] of fnArray.entries()){
      if([ops.paintImageMaskXObject,ops.paintImageMaskXObjectRepeat,ops.paintImageMaskXObjectGroup].includes(fn)){masks++;continue}
      if(![ops.paintImageXObject,ops.paintImageXObjectRepeat,ops.paintInlineImageXObject].includes(fn))continue;
      const id=argsArray[j][0],tag=p.source+"-"+(typeof id==="string"?id:p.num+"-"+j);
      if(seen.has(tag)){repeats++;continue}
      seen.add(tag);
      const img=typeof id==="string"?await new Promise(r=>(id.startsWith("g_")?page.commonObjs:page.objs).get(id,r)):id;
      if(!img?.width){masks++;continue}
      const c=surface(img.width,img.height),ctx=c.getContext("2d");
      if(img.bitmap)ctx.drawImage(img.bitmap,0,0);
      else if(img.kind===2||img.kind===3){
        const pix=ctx.createImageData(c.width,c.height);
        if(img.kind===3)pix.data.set(img.data);
        else for(let a=0,b=0;a<img.data.length;){for(let k=0;k<3;k++)pix.data[b++]=img.data[a++];pix.data[b++]=255}
        ctx.putImageData(pix,0,0);
      }else{masks++;continue}
      const small=surface(85,85);small.getContext("2d").drawImage(c,0,0,85,85);
      found.push({name:"image-"+(found.length+1)+".png",data:await pixels(c),label:fileLabel(p)+" · "+c.width+" × "+c.height,thumb:small.toDataURL()});
    }
  }
  return {found,masks,repeats};
}
