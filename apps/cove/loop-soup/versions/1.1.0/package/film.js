'use strict';
const $ = id => document.getElementById(id);
const clip = (n,min,max) => Math.max(min,Math.min(max,n));
const even = n => Math.max(2,Math.round(n/2)*2);
const delay = ms => new Promise(resolve => setTimeout(resolve,ms));
const copy = value => structuredClone(value);
const canvas = (width,height) => Object.assign(document.createElement('canvas'),{width,height});
const esc = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const stickerNames=['wink','shock','love','sleepy','bell','spicy'];
const decals = stickerNames.map((_,i)=>Object.assign(new Image(),{crossOrigin:'anonymous',src:'art/'+i+'.webp'}));
const cat = {kind:'cat',name:'',w:960,h:540,n:48,rate:16,frames:[]};
const base = file => ({
  a:0,b:file.n-1,recipe:file.kind==='cat'?'classic':undefined,mode:file.kind==='photo'?'bounce':'forward',blend:0,speed:1,hold:0.25,
  order:Array.from({length:file.n},(_,i)=>i),aspect:'original',zoom:1,x:.5,y:.5,
  theme:'plain',text:'',letter:9,ink:'white',ty:.84,tx:.5,sticker:-1,sx:.8,sy:.23,scale:30,
  limit:file.kind==='cat'?1024:3072,edge:file.kind==='cat'?800:960,fps:16,quality:85,format:'mp4',compare:true,
  plays:file.kind==='photo'&&file.n<6?3:2,mood:'plain'
});
function raw(file,i){
  if(file.kind==='cat'&&!file.frames[i]){
    const c=canvas(960,540);
    paintCat(c.getContext('2d'),i/48);
    file.frames[i]=c;
  }
  return file.frames[i];
}
function shape(file,r,edge=r.edge){
  const ar=({wide:16/9,square:1,tall:9/16})[r.aspect]||file.w/file.h;
  const width=even(edge*Math.min(1,ar)),height=even(edge*Math.min(1,1/ar));
  const w=Math.min(file.w,file.h*ar)/r.zoom, h=w/ar;
  return {width,height,w,h,x:(file.w-w)*r.x,y:(file.h-h)*r.y};
}
function sequence(file,r,rate=r.fps){
  const n=r.b-r.a+1;
  const repeat=r.mode==='bounce'&&n>2;
  const count=repeat?2*n-2:n;
  const seconds=count*(file.kind==='photo'?r.hold:1/file.rate)/r.speed;
  // A held photo must occupy at least one output frame on each traversal.
  const minimum=file.kind==='photo'?Math.ceil(r.speed/r.hold-1e-8):1;
  const fps=Math.min(Math.max(rate,minimum),Math.max(1,Math.floor(240/seconds)));
  const length=clip(Math.round(seconds*fps),file.kind==='photo'?count:1,240);
  const index=i=>{
    // A comic double take: hold on impact, then catch up. Never skip held photos.
    if(r.mood==='oops'&&file.kind!=='photo'&&length>=12){
      const t=i/(length-1);
      i=Math.round((length-1)*(t<.31?t*.40/.31:t<.53?.40:.40+(t-.53)*.60/.47));
    }
    // Keep the two selected video endpoints even when downsampling.
    const at=!repeat&&file.kind!=='photo'&&length>1
      ? Math.round(i*(n-1)/(length-1)) : Math.floor((i*count)/length);
    return repeat && at>=n?r.a+count-at:r.mode==='reverse'?r.b-at:r.a+at;
  };
  const fade=repeat?0:Math.min(Math.floor(length/3),Math.round(fps*r.blend));
  return {fps,length,index,fade,duration:length/fps};
}
// Keep both forks attached to the same photos unless changing membership is confirmed.
function photoChange(draft,from,delta){
  const {order,a,b}=draft;
  const to=from+delta;
  if(!Number.isInteger(from)||from<0||from>=order.length||to<0||to>=order.length||
    ![-1,0,1].includes(delta)||order.length<2)return null;
  const r={...draft,order:order.slice()};
  if(delta)[r.order[from],r.order[to]]=[order[to],order[from]];
  else{
    r.order.splice(from,1);
    if(from<a){r.a--;r.b--}
    else if(from<=b){
      if(a<b)r.b--;
      else r.a=r.b=Math.min(a,r.order.length-1);
    }
  }
  const before=order.slice(a,b+1),after=r.order.slice(r.a,r.b+1);
  const entering=after.find(n=>!before.includes(n)),leaving=before.find(n=>!after.includes(n));
  return {r,focus:Math.min(to,r.order.length-1),entering,leaving};
}
function drawFrame(ctx,file,r,at,alt=-1,mix=0,decorate=true,phase=0){
  const {width:W,height:H}=ctx.canvas;
  const {w,h,x,y}=shape(file,r);
  const draw=i=>ctx.drawImage(raw(file,r.order[i]),x,y,w,h,0,0,W,H);
  ctx.save();
  ctx.imageSmoothingQuality='high';
  ctx.save();
  if(decorate&&r.mood&&r.mood!=='plain')reactionLens(ctx,r.mood,phase);
  draw(at);
  if(alt>=0&&mix>0){ctx.globalAlpha=mix;draw(alt);ctx.globalAlpha=1}
  ctx.restore();
  if(decorate){
    if(r.mood&&r.mood!=='plain')reactionInk(ctx,r.mood,phase);
    if(r.theme&&r.theme!=='plain')drawSpecial(ctx,r.theme,phase);
    const side=Math.min(W,H);
    const icon=decals[r.sticker],s=side*r.scale/100;
    if(icon?.naturalWidth){
      const cx=clip(W*r.sx,s/2,W-s/2),cy=clip(H*r.sy,s/2,H-s/2);
      ctx.translate(cx,cy);ctx.rotate(-.09);
      ctx.drawImage(icon,-s/2,-s/2,s,s);
      ctx.rotate(.09);ctx.translate(-cx,-cy);
    }
    if(r.text.trim())paintCaption(ctx,r,phase);
  }
  ctx.restore();
}
function outputFrame(ctx,file,r,i,seq=sequence(file,r)){
  const {index,fade,length}=seq;
  const mix=fade?Math.max(0,(i-length+fade+1)/(fade+1)):0;
  drawFrame(ctx,file,r,index(i),index(0),mix,true,i/length);
}
function snapshot(file,r,i,size,seq=sequence(file,r)){
  const {width,height}=shape(file,r,size),c=canvas(width,height);
  outputFrame(c.getContext('2d'),file,r,i,seq);
  return c;
}
function strip(file,r){
  const seq=sequence(file,r);
  for(const edge of [360,280,196,128]){
    const {width,height}=shape(file,r,edge);
    const c=canvas(width*4,height*3),ctx=c.getContext('2d');
    for(let i=0;i<12;i++)ctx.drawImage(snapshot(file,r,Math.round((seq.length-1)*i/11),edge,seq),i%4*width,Math.floor(i/4)*height);
    const url=c.toDataURL('image/webp',.78);
    if(url.length<203000&&url.startsWith('data:image/'))return url;
  }
}
function difference(file,r){
  const seq=sequence(file,r);
  const a=snapshot(file,r,0,40,seq),b=snapshot(file,r,seq.length-1,40,seq);
  const pixels=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  const x=pixels(a),y=pixels(b);
  let sum=0;
  for(let i=0;i<x.length;i++)sum+=Math.abs(x[i]-y[i]);
  return sum/(x.length*.75*255)*100;
}
async function closest(file,r,signal){
  const step=Math.round((file.kind==='photo'?1/r.hold:file.rate)*.5);
  let best=difference(file,r),a=r.a,b=r.b;
  const min=Math.min(r.b-r.a,Math.max(2,Math.floor((r.b-r.a)*.6)));
  for(let i=Math.max(0,r.a-step);i<=Math.min(r.order.length-1,r.a+step);i++){
    for(let j=Math.max(i+min,r.b-step);j<=Math.min(r.order.length-1,r.b+step);j++){
      const d=difference(file,{...r,a:i,b:j});
      if(d<best-.001){best=d;a=i;b=j}
    }
    await delay(0);
    signal.throwIfAborted();
  }
  return {a,b};
}
const dataURL=blob=>new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve(reader.result);
  reader.onerror=()=>reject(reader.error);
  reader.readAsDataURL(blob);
});
async function makeVideo(file,recipe,signal,progress){
  const limit=recipe.limit*1024;
  let r={...recipe},last=null;
  for(let pass=1;pass<=8;pass++){
    const {width,height}=shape(file,r);
    const seq=sequence(file,r);
    let blob;
    try{
      blob=await SoupCodec.encode({format:r.format,width,height,fps:seq.fps,count:seq.length,plays:r.plays||1,quality:r.quality/100,
        render:(ctx,i)=>outputFrame(ctx,file,r,i,seq),signal,progress:v=>progress(pass,v,r)});
    }catch(e){if(e.name!=='QuotaExceededError')throw e}
    signal.throwIfAborted();
    if(blob){
      if(!last||blob.size<last.size)last={dataUrl:blob.size<=limit?await dataURL(blob):null,size:blob.size,r,seq,width,height};
      if(blob.size<=limit)return last;
    }
    if(r.quality>25)r={...r,quality:Math.max(25,Math.min(r.quality-8,Math.floor(r.quality+28*Math.log(.89*limit/(blob?.size||Infinity)))))};
    else if(r.edge>160)r={...r,edge:Math.max(160,even(r.edge*clip(Math.sqrt(limit/(blob?.size||Infinity))*.92,.45,.8)))};
    else break;
  }
  if(!last)throw Error();
  return last;
}
function variants(r){
  const list=[['mine',copy(r)]];
  if(r.compare)list.push(['small',{...r,edge:Math.max(160,even(r.edge*.65)),fps:Math.max(4,Math.round(r.fps*.6)),quality:Math.min(r.quality,60)}],
    r.text?['clean',{...r,text:''}]:['smooth',{...r,fps:Math.max(r.fps,24),quality:95}]);
  return list;
}

// Break at word boundaries when possible, never through a joined emoji.
// Reuse the measured typesetting across frames. Discard it when the text changes.
const splitter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
const chars=text=>splitter?Array.from(splitter.segment(text),v=>v.segment):Array.from(text);
function clipCaption(text){
  if(text.length<=96)return text;
  let kept='';
  for(const unit of chars(text.slice(0,320))){
    if(kept.length+unit.length>96)break;
    kept+=unit;
  }
  if(typeof Intl.Segmenter==='function'){
    const words=new Intl.Segmenter(undefined,{granularity:'word'});
    for(const row of words.segment(text)){
      if(row.index>=kept.length)break;
      if(row.isWordLike&&row.index+row.segment.length>kept.length)return kept.slice(0,row.index).trimEnd();
    }
  }
  return kept.trimEnd();
}
let previousType;
function paintCaption(ctx,r,phase){
  const {width:W,height:H}=ctx.canvas,side=Math.min(W,H);
  const key=[W,H,r.letter,r.text].join('|');
  const fontAt=size=>'900 '+size+'px "Arial Black","Avenir Next",system-ui,sans-serif';
  if(!previousType||previousType.key!==key){
    const source=chars(r.text.trim().replace(/\n{2,}/g,'\n'));
    if(source.filter(ch=>ch==='\n').length>=5)for(let i=0;i<source.length;i++)if(source[i]==='\n')source[i]=' ';
    let size=side*r.letter/100,lines=[];
    for(let pass=0;pass<36;pass++){
      ctx.font=fontAt(size);
      lines=[];let line='';
      for(const unit of source){
        const newline=unit==='\n';
        if(newline||line&&ctx.measureText(line+unit).width>W*.875){
          const space=newline?-1:line.lastIndexOf(' ');
          const wrap=space>0&&!/\s/.test(unit)&&ctx.measureText(line.slice(space+1)+unit).width<=W*.875;
          lines.push((wrap?line.slice(0,space):line).trim());
          line=wrap?line.slice(space+1):'';
        }
        if(!newline)line+=unit;
      }
      if(line.trim())lines.push(line.trim());
      if(lines.length*size*1.22<=H*.67&&(lines.length<=3||size<=side*.064)&&lines.every(line=>ctx.measureText(line).width<=W*.90))break;
      size*=.925;
    }
    previousType={key,lines,size,half:Math.min(W*.45,Math.max(0,...lines.map(line=>ctx.measureText(line).width))/2)};
  }
  const {lines,size,half}=previousType;
  const height=lines.length*size*1.22,margin=side*.045;
  const x=clip(W*r.tx,half+margin,W-half-margin);
  const y=clip(H*r.ty,height/2+margin,H-height/2-margin);
  ctx.save();ctx.translate(x,y);
  if(r.mood==='oops'||r.mood==='heart'){
    const beat=r.mood==='oops'?bump(phase,.25,.40):.5+.5*Math.sin(phase*4*Math.PI);
    ctx.scale(1+.036*beat,1+.064*beat);
  }
  ctx.font=fontAt(size);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  ctx.strokeStyle='#241511';ctx.lineWidth=size*.176;
  ctx.fillStyle=({white:'#fff7de',gold:'#ffcf39',red:'#ff654e'})[r.ink];
  lines.forEach((line,i)=>{
    const row=(i+.5)*size*1.22-height/2;
    ctx.strokeText(line,0,row,W*.9);ctx.fillText(line,0,row,W*.9);
  });
  ctx.restore();
}
