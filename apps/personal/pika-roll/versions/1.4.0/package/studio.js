'use strict'
const B=button,pi=Math.PI,num=i=>String(i+1).padStart(2,'0'),textOf=a=>a[lang]||a[0]
const tr=(a,b,c)=>T(a,b,c).split('|')
const presets=['duo','sample','puppy','metro','muse']
const sampleNames=()=>tr('Cherry club|Blue skies|Fluffy day|After dark|My muse','樱桃同盟|蓝天日记|奶油团子|霓虹派对|花与我','チェリー|青空日記|ふわふわ|ネオン|花と私')
const plain=['#fffced','#ffa7bf','#bce8fa','#d7efbd','#312731','#ddbffa','#fbe080','#d81d43','#fffcfa','#665443']
const paperNames=()=>tr('Cherry|Ribbon|Denim|Daisy|Check|Iris|Soda|Leopard|Berry|Midnight|Cream|Blush|Water|Apple|Ink|Lilac|Butter|Red|White|Mocha','樱桃格|蝴蝶结|星星牛仔|雏菊|棋盘格|极光|汽水|豹纹|草莓牛奶|星夜|奶油|腮红|天蓝|苹果|墨黑|丁香|黄油|樱桃红|纯白|摩卡','チェリー|リボン|デニム|デイジー|市松|オーロラ|ソーダ|ヒョウ柄|いちご|星空|クリーム|ピンク|水色|若草|墨色|ライラック|バター|赤|白|モカ')
const decals=()=>tr('Parfait|Pals|Ribbons|Y2K|Seaside|Garden|Music|Cosmic|Classics','甜品屋|动物园|蝴蝶结|千禧年|海岸线|小花园|音乐厅|星际|经典','スイーツ|どうぶつ|リボン|Y2K|海辺|花園|音楽|宇宙|定番')
const legend=()=>tr('Cherry|Star|Heart|Bow|Daisy|Kitten|Sparkle|Cake','樱桃|银星|爱心|丝带|雏菊|小猫|闪亮|蛋糕','チェリー|星|ハート|リボン|花|ねこ|きらめき|ケーキ')
const stickerName=id=>id<48?textOf(cutNames[id]):legend()[id-48]
const art={},clips=[],assets=new Map(),available=id=>art[id]?.naturalWidth>0
function loadImage(url){const im=new Image();if(!url.startsWith("data:"))im.crossOrigin="anonymous";im.src=url;return im.decode().then(()=>im)}
function ensure(key){
 if(!assets.has(key))assets.set(key,loadImage(key+'.webp').then(im=>art[key]=im))
 return assets.get(key)
}
function cv(w,h){const v=document.createElement('canvas');v.width=Math.max(1,Math.round(w));v.height=Math.max(1,Math.round(h));return v}
const ctx=v=>v.getContext('2d',{willReadFrequently:true})
function boxPath(c,x,y,w,h,r=0){c.beginPath();if(r&&c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
function tile(c,im,x,y,w,h){
 const ratio=Math.min(w/im.width,h/im.height)
 c.drawImage(im,x+(w-im.width*ratio)/2,y+(h-im.height*ratio)/2,im.width*ratio,im.height*ratio)
}
function cut(c,id,x,y,size,r=0,flip=false){
 c.save();c.translate(x,y);c.rotate(r);if(flip)c.scale(-1,1)
 if(id>=48)stamp(c,id-48,0,0,size,0)
 else if(available('st'+id)){
  c.shadowColor='#55223148';c.shadowBlur=size*.025;c.shadowOffsetY=size*.035
  tile(c,art['st'+id],-size/2,-size/2,size,size)
 }
 c.restore()
}
const blank=()=>({light:0,contrast:0,warmth:0,saturation:0,grain:0,glow:0,vignette:0,leak:0})
function frame(im,x=0,y=0,w=im.width,h=im.height){
 return {source:{im,x,y,w,h},u:0,v:0,z:1,q:0,mirror:false,fx:null}
}
function sampleFrames(index){
 const im=art[presets[index]],w=im.naturalWidth/2,h=im.naturalHeight/2
 return [0,1,2,3].map(i=>frame(im,i%2*w+5,Math.floor(i/2)*h+5,w-10,h-10))
}
const dark=id=>[4,9,14,17,19].includes(id)
const defaultInk=id=>dark(id)?'#fffaf0':'#d62852'
const today=()=>{const d=new Date();return [d.getFullYear(),num(d.getMonth()),num(d.getDate()-1)].join('.')}
function defaults(paper,filter,ids){
 return {paper,settings:{filter,mix:92,...blank()},edge:0,pad:51,font:0,date:today(),caption:'Pika Roll',ink:defaultInk(paper),stickers:arrange(ids),lines:[]}
}
function arrange(ids){
 const points=[[682,503,210,.18],[106,990,177,-.20],[680,1504,197,.24],[106,2012,153,-.16]]
 return ids.map((id,i)=>({id,x:points[i][0],y:points[i][1],s:points[i][2],r:points[i][3],flip:false}))
}
function initial(index=0){
 const sets=[[0,1,[12,13,19,14]],[2,3,[19,21,18,47]],[3,2,[31,8,2,1]],[9,14,[20,19,38,47]],[10,8,[32,31,30,35]]]
 const [p,f,ids]=sets[index]
 return {frames:sampleFrames(index),rolls:[defaults(index===0?10:1,index===3?4:15,[19,31,12]),defaults(p,f,ids)],pick:1}
}
let S,P,selected=-1,active=0,undo=[],redo=[],session=[],draft=null
const roll=(i=S.pick)=>S.rolls[i],copy=x=>JSON.parse(JSON.stringify(x))
function snapState(){
 return {frames:S.frames.map(f=>({...f,fx:f.fx&&copy(f.fx)})),rolls:copy(S.rolls),pick:S.pick}
}
function savePrefs(){return db.save(P)}
function remember(before=snapState()){
 undo.push(before);if(undo.length>24)undo.shift()
 // Bound memory even with many different full-size imports in history.
 while(undo.length>2&&new Set(undo.flatMap(s=>s.frames.map(f=>f.source.im))).size>17)undo.shift()
 redo.length=0
}
function back(from,to){
 if(!from.length)return
 to.push(snapState());S=from.pop();selected=-1;refresh('fade')
}
function modal(title,html,klass=''){
 const d=$('#box');d.className=klass;box(title,html)
}
function transform(v,f,settings,seed,plain=false,k=S.pick){
 const {im,x,y,w,h}=f.source,c=ctx(v),a=f.q%2?v.height:v.width,b=f.q%2?v.width:v.height
 const factor=Math.max(a/w,b/h)*f.z,cw=a/factor,ch=b/factor
 c.save();c.fillStyle='#fffaf4';c.fillRect(0,0,v.width,v.height)
 c.translate(v.width/2,v.height/2);if(f.mirror)c.scale(-1,1);c.rotate(f.q*pi/2)
 c.imageSmoothingQuality='high'
 c.drawImage(im,x+(w-cw)*(f.u+1)/2,y+(h-ch)*(f.v+1)/2,cw,ch,-a/2,-b/2,a,b)
 c.restore()
 if(!plain){
  processPortrait(v,f,f.portraits?.[k])
  Film.render(v,settings,seed)
  if(f.masks?.[k]?.some(Boolean))paintPoses(c,photoPoses(f,v),f.masks[k],undefined,f.portraits?.[k])
  if(f.lens?.[k]&&settings.filter!=null)drawCameraEffect(c,f.lens[k],v.width,v.height,Math.max(0,seed-1),1.6)
 }
 return v
}
const cache=new WeakMap()
function photo(f,w,h,settings,seed=0,k=S.pick){
 w=Math.round(w);h=Math.round(h)
 const id=JSON.stringify([w,h,seed,f.z,f.u,f.v,f.q,f.mirror,settings,f.lens?.[k],f.masks?.[k],f.portraits?.[k]])
 let map=cache.get(f.source)
 if(!map)cache.set(f.source,map=new Map())
 if(!map.has(id)){
  const v=transform(cv(w,h),f,settings,seed,false,k)
  if(w>760||h>760)return v
  if(map.size>=4)map.delete(map.keys().next().value)
  map.set(id,v)
 }
 return map.get(id)
}
const stripIndex=(i,k)=>k?(i%4):((i+2)%4)
function bounds(i,r){
 const p=r.pad,h=Math.round(466-(p-51)*.72)
 return [p,52+i*496+(466-h)/2,800-2*p,h]
}
function paperFill(c,id,w,h){
 if(id>=10){c.fillStyle=plain[id-10];c.fillRect(0,0,w,h);return}
 const im=art['p'+id]
 if(!im){c.fillStyle='#fff6de';c.fillRect(0,0,w,h);return}
 const width=w,h2=width*im.height/im.width
 for(let y=0,i=0;y<h;y+=h2,i++){
  c.save();c.translate(0,y);if(i%2){c.translate(0,h2);c.scale(1,-1)}
  c.drawImage(im,0,0,width,h2+.8);c.restore()
 }
}
function portrait(c,i,k,x,y,w,h,scale,override){
 const r=roll(k),index=stripIndex(i,k),f=S.frames[index]
 const settings=override||f.fx?.[k]||r.settings
 const shot=photo(f,w*scale,h*scale,settings,index+1,k)
 const radius=[4,42,103,6,18][r.edge]
 c.save()
 if(r.edge===3){
  c.fillStyle='#31232c';c.fillRect(x-15,y-11,w+30,h+22)
 }else if(r.paper<10){
  boxPath(c,x-7,y-7,w+14,h+14,radius+3);c.fillStyle='#fffdf7';c.fill()
 }
 c.save();boxPath(c,x,y,w,h,radius);c.clip();c.drawImage(shot,x,y,w,h);c.restore()
 if(r.edge===3){
  c.fillStyle='#ffdb88';c.font='bold 23px monospace';c.fillText('P '+num(i),x+16,y+h-17)
  for(let j=0;j<12;j++)for(const dx of [-12,w+3]){c.fillStyle='#f7e4c8';c.fillRect(x+dx,y+(j+.35)*h/12,9,13)}
 }
 if(r.edge===4){
  c.strokeStyle='#fff9e9';c.lineWidth=5;c.setLineDash([12,10]);boxPath(c,x+9,y+9,w-18,h-18,radius);c.stroke()
 }
 c.restore()
}
function signature(c,r,x,y,w,h){
 c.save();c.translate(x+w/2,y+h/2)
 if(r.paper<10){
  c.fillStyle=dark(r.paper)?'#302644e8':'#fffcefec';boxPath(c,-w/2,-h/2,w,h,h*.26);c.fill()
 }
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=r.ink
 const fontsize=h*(r.date&&r.caption ? .54:.61)
 const fonts=['italic 900 '+fontsize+'px Georgia','900 '+fontsize+'px "Arial Rounded MT Bold",sans-serif','bold '+fontsize*.94+'px "Courier New",monospace','italic bold '+fontsize+'px "Snell Roundhand",cursive']
 c.font=fonts[r.font]
 let text=r.caption
 if(text)c.fillText(text,0,r.date?-h*.08:h*.046,w*.89)
 if(r.date){c.font='bold '+Math.round(h*(text ? .184:.34))+'px monospace';c.fillText(r.date,0,text?h*.29:0,w*.8)}
 c.restore()
}
function line(c,l){
 const a=l.pts
 if(!a.length)return
 c.save();c.lineJoin=c.lineCap='round';c.strokeStyle=c.fillStyle=l.ink;c.lineWidth=l.size
 if(l.kind===1)c.globalAlpha=.44
 if(l.kind===2){c.shadowColor=l.ink;c.shadowBlur=l.size*1.5;c.strokeStyle='#fff9ea';c.lineWidth=l.size*.58}
 if(l.kind===3){
  for(let i=0;i<a.length;i+=3){
   c.save();c.translate(...a[i]);c.rotate(i*.76);const n=l.size*(.7+(i%4)*.25)
   c.beginPath();c.moveTo(0,-n);c.quadraticCurveTo(0,0,n,0);c.quadraticCurveTo(0,0,0,n);c.quadraticCurveTo(0,0,-n,0);c.quadraticCurveTo(0,0,0,-n);c.fill();c.restore()
  }
 }else{
  c.beginPath();c.moveTo(...a[0]);for(let i=1;i<a.length;i++)c.lineTo(...a[i])
  if(a.length===1)c.lineTo(a[0][0]+.01,a[0][1]+.01);c.stroke()
 }
 c.restore()
}
function inkLayer(c,r){
 for(const l of r.lines)line(c,l)
 for(const s of r.stickers)cut(c,s.id,s.x,s.y,s.s,s.r,s.flip)
}
function paint(v,k=S.pick,opts={}){
 const r=roll(k),s=v.width/800,c=ctx(v)
 c.save();c.scale(s,s)
 paperFill(c,r.paper,800,2200)
 for(let i=0;i<4;i++)portrait(c,i,k,...bounds(i,r),s,opts.fx)
 signature(c,r,49,2045,702,127)
 if(!opts.clean)inkLayer(c,r)
 c.restore()
 return v
}
function printStrip(k,scale=1.5){return paint(cv(800*scale,2200*scale),k)}
function sheet(kind,hd=true){
 const scale=hd?1.5:0.42,k=S.pick,r=roll()
 if(kind===0)return printStrip(k,scale)
 if(kind===1){
  const v=cv(1664*scale,2260*scale),c=ctx(v);c.scale(scale,scale)
  c.fillStyle='#fff6ef';c.fillRect(0,0,1664,2260)
  for(let n=0;n<2;n++)c.drawImage(printStrip(n,scale),22+820*n,30,800,2200)
  c.setLineDash([9,12]);c.strokeStyle='#c6ad9f';c.lineWidth=2;c.beginPath();c.moveTo(832,10);c.lineTo(832,2250);c.stroke()
  return v
 }
 const w=1576,h=kind===2?1216:1576,v=cv(w*scale,h*scale),c=ctx(v)
 c.save();c.scale(scale,scale);paperFill(c,r.paper,w,h)
 for(let i=0;i<4;i++){
  const [px,py,pw,ph]=bounds(i,r),x=px+776*(i%2),y=py+(h-1216)*.5-496*(i%2+Math.floor(i/2))
  c.save();boxPath(c,x-px+6,y-17,788-12,ph+34);c.clip();c.translate(x-px,y-py)
  portrait(c,i,k,px,py,pw,ph,scale)
  for(const l of r.lines)line(c,l)
  c.restore()
 }
 signature(c,r,390,h-166,796,127)
 for(const s of r.stickers){
  const index=lim(Math.floor((s.y-36)/496),0,3),right=index%2
  const centerX=776*right+s.x,centerY=s.y+(h-1216)*.5-496*(right+Math.floor(index/2))
  const m=s.s*.45
  cut(c,s.id,lim(centerX,m,w-m),lim(centerY,m,h-m),s.s,s.r,s.flip)
 }
 if(kind===3){
  tile(c,art.logo,w/2-202,27,404,137)
  cut(c,roll().stickers[0]?.id??14,228,153,151,-.2)
  cut(c,roll().stickers[1]?.id??19,w-222,h-160,150,.2)
 }
 c.restore();return v
}
