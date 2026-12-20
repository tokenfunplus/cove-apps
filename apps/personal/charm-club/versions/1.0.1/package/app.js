'use strict';
const schema=[[{"sql":"CREATE TABLE items (key TEXT PRIMARY KEY, value TEXT NOT NULL, revision INTEGER NOT NULL)"}]];
const $=s=>document.querySelector(s), dialog=$('dialog'), screenCanvas=$('canvas'), ctx=screenCanvas.getContext('2d');
const langNames=['简体中文','日本語','English'];
let lang=/^zh/.test(navigator.language)?0:/^ja/.test(navigator.language)?1:2;
const L=(a,b,c)=>[a,b,c][lang];
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
let prefs={still:reduced.matches,lang},ready=false,offline=false,lock=false,records={},surface='',timer=0,stamp;
const host=!!window.cove;
const say=(msg)=>{const box=$('#toast');(dialog.open?dialog:document.body).append(box);box.textContent=msg;clearTimeout(timer);timer=setTimeout(()=>box.textContent='',3000)};
const err=()=>say(L('请重新打开检查已保存的记录。','再度開いて保存内容をご確認ください。','Reopen to check saved data.'));
const fmt=n=>Number(n).toLocaleString(['zh-CN','ja-JP','en-US'][lang]);
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
function closeBox(){document.body.append($('#toast'));dialog.close();surface=''}
function box(id,title,html){
  const toast=$('#toast');surface=id;
  dialog.innerHTML='<button data-do="close" class="x" aria-label="'+L('关闭','閉じる','Close')+'">×</button><h2 id="heading" tabindex="-1">'+title+'</h2>'+html;
  dialog.querySelectorAll('[data-src]').forEach(img=>img.src=img.dataset.src);
  dialog.append(toast);if(!dialog.open)dialog.showModal();dialog.scrollTop=0;$('#heading').focus({preventScroll:true});
}
const button=(cmd,txt,cl='btn')=>'<button class="'+cl+'" data-do="'+cmd+'">'+txt+'</button>';
function options(){return '<hr><div class="line">'+button('motion',prefs.still?L('开启动画','動きをオン','Enable motion'):L('减少动态效果','動きを減らす','Reduce motion'),'soft')+'</div><div class="group">'+langNames.map((v,i)=>button('lang'+i,v,lang===i?'on':'')).join('')+'</div>'}
function get(key,def){return records[key]?.value??def}
let checking=false,connectionID=0,uncertain=false;
const version=()=>host&&cove.supports('sql.dataVersion')?cove.sql.dataVersion():Promise.resolve('');
async function read(){
  if(!host)return;
  const before=await version(), data={};
  let lastKey='';
  for(;;){
    const rows=await cove.sql.query("SELECT key,value,revision FROM items WHERE key>? AND key NOT LIKE 'blob-%' AND key!='photo' ORDER BY key LIMIT 75",[lastKey]);
    for(const r of rows){data[r.key]={value:JSON.parse(r.value),rev:r.revision};lastKey=r.key}
    if(rows.length<75)break;
  }
  records=data;stamp=before
}
async function asset(id){
  if(!host)return get(id,null);
  const r=await cove.sql.query('SELECT value FROM items WHERE key=?',[id]);
  return r.length?JSON.parse(r[0].value):null
}
async function update(batch){
  if(offline||!ready||lock||checking||uncertain){say(L('请稍后再试','しばらくお待ちください','Try again shortly'));return false}
  lock=true;
  const nonce=uid(),rev=records['@stamp']?.rev??0,channel=connectionID;
  try{
    if(host){
      const statements=[{sql:"INSERT INTO items(key,value,revision) VALUES('@stamp',?,1) ON CONFLICT(key) DO UPDATE SET value=excluded.value,revision=revision+1 WHERE revision=?",params:[JSON.stringify(nonce),rev]}];
      for(const [key,value] of Object.entries(batch)){
        const test="EXISTS(SELECT 1 FROM items WHERE key='@stamp' AND value=?)";
        statements.push(value==null?{sql:'DELETE FROM items WHERE key=? AND '+test,params:[key,JSON.stringify(nonce)]}:
          {sql:'INSERT INTO items(key,value,revision) SELECT ?,?,1 WHERE '+test+' ON CONFLICT(key) DO UPDATE SET value=excluded.value,revision=revision+1',params:[key,JSON.stringify(value),JSON.stringify(nonce)]})
      }
      await cove.sql.transaction(statements);
      const row=await cove.sql.query("SELECT value FROM items WHERE key='@stamp'");
      if(channel!==connectionID||offline){uncertain=true;return false}
      if(row[0]?.value!==JSON.stringify(nonce)){
        await read();await reloadApp();closeBox();
        say(L('另一窗口已更新，请检查后再修改。','別の画面で更新されました。','Updated elsewhere. Please review.'));return false
      }
    }
    records['@stamp']={value:nonce,rev:rev+1};
    for(const [k,v] of Object.entries(batch)){
      if(v==null)delete records[k];else if(!host||(!k.startsWith('blob-')&&k!=='photo'))records[k]={value:v,rev:1}
    }
    return true
  }catch{uncertain=true;err();return false}finally{lock=false}
}
const put=(key,value)=>update({[key]:value});
function setLang(){lang=prefs.lang;document.documentElement.lang=['zh-Hans','ja','en'][lang];document.body.classList.toggle('still',prefs.still)}
async function reloadApp(){
  prefs={still:reduced.matches,lang,...get('prefs',{})};setLang();await hydrate()
}
async function sync(force=false){
  if(!host||offline||checking||lock||document.hidden||!ready||(!force&&!uncertain&&(dialog.open||globalThis.interacting)))return;
  checking=true;
  try{
    const v=await version();
    if(force||uncertain||!v||stamp!==v){
      const old=get('@stamp','');
      await read();
      if(uncertain||old!==get('@stamp','')){
        closeBox();await reloadApp();
        say(L('已重新读取本机记录。','記録を読み直しました。','Reloaded saved data.'))
      }
      uncertain=false
    }
  }catch{if(force)err()}finally{checking=false}
}
async function boot(){
  try{
    if(host){
      await cove.ready;await cove.sql.migrate(schema);
      cove.ui.onContextChange(c=>{
        const old=offline;offline=!!c.phone&&c.connected===false;
        if(offline!==old)connectionID++;
        if(offline){uncertain=true;say(L('连接中断，等待重新连接','再接続を待っています','Waiting for connection'))}
        if(old&&!offline)sync(true)
      });
      await read();
    }
    await reloadApp();ready=true;
    if(host){
      setInterval(()=>sync(),3400);
      document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
    }
  }catch{err()}
}
async function command(a){
  if(a==='close'){closeBox();return}
  if(!ready||lock||uncertain){if(uncertain)sync(true);return}
  if(a==='motion'||a.startsWith('lang')){
    let next={...prefs};if(a==='motion')next.still=!next.still;else next.lang=+a.slice(-1);
    if(await put('prefs',next)){prefs=next;setLang();refresh();settings()}
    return;
  }
  await action(a);
}
document.addEventListener('click',e=>{
  if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeBox();return}
  const a=e.target.closest('[data-do]')?.dataset.do;if(a)command(a).catch(err);
});
dialog.addEventListener('cancel',e=>{e.preventDefault();closeBox()});
const TAU=Math.PI*2;
function ellipse(c,x,y,rx,ry,color,a=0){c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fillStyle=color;c.fill()}
function path(c,points,col,w){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  if(w){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()}else{c.closePath();c.fillStyle=col;c.fill()}
}
function sizeCanvas(){
  const w=innerWidth,h=innerHeight,r=Math.max(.5,Math.min(devicePixelRatio,2,2304/Math.max(w,h)));
  screenCanvas.width=Math.round(w*r);screenCanvas.height=Math.round(h*r);
  ctx.setTransform(r,0,0,r,0,0);ctx.imageSmoothingQuality='high';return [w,h,r];
}
function audioTap(freq,amp=.025){
  if(prefs.still||!prefs.sound)return;
  try{
    const ac=audioTap.ac??=new AudioContext();ac.resume().catch(()=>{});
    const o=ac.createOscillator(),a=ac.createGain();o.frequency.value=freq;
    const n=ac.currentTime;
    a.gain.setValueAtTime(.0001,n);a.gain.exponentialRampToValueAtTime(amp,n+.006);a.gain.exponentialRampToValueAtTime(.0001,n+.26);
    o.connect(a).connect(ac.destination);o.start();o.stop(n+.3)
  }catch{}
}

const sheet=$('#sheet'),c=ctx;
const colors=['#b8c8fb','#ffbdcf','#ffeda9','#95e2de'];
const holes=[[286,92,254],[768-512,61,267],[1262-1024,71,249],[],[770-512,573-512,259],[1262-1024,564-512,255],[256,48,270]];
let cfg={slots:[0,1,2],tint:0,len:1},choose=0,photo=null,review=null,drag=null;
const names=()=>[L('橘猫','茶トラ','Tabby'),L('草莓','いちご','Berry'),L('星星','星','Star'),'',L('雏菊','デイジー','Daisy'),L('布丁','プリン','Pudding'),L('照片','写真','Photo')];
const S=900;
let w,h,k,left,topEdge,last=0,carry=0,age=0,nextSound=0,settled=false;
const charms=[
  {x:291,y:242,home:-.485,l:238,size:274,m:1.25},
  {x:450,y:357,home:0,l:220,size:241,m:1},
  {x:608,y:242,home:.49,l:203,size:228,m:.84}
];
const noise=document.createElement('canvas');noise.width=noise.height=155;
const n=noise.getContext('2d'),pixels=n.createImageData(155,155);
for(let i=0;i<pixels.data.length;i+=4){const v=130+Math.random()*125;pixels.data.set([v,v,v,255],i)}
n.putImageData(pixels,0,0);document.body.style.setProperty('--paper','url("'+noise.toDataURL()+'")');
function safeAngle(p,a){
   const d=p.l*cfg.len;
   const m=p.size*.455+4;
   const min=Math.asin(clamp((m-left/k-p.x)/d,-.97,.97));
   const max=Math.asin(clamp(((w-left)/k-m-p.x)/d,-.97,.97));
   return clamp(a,min,max)
 }
function coords(p){
  const length=p.l*cfg.len;
  p.X=p.x+Math.sin(p.a)*length;p.Y=p.y+Math.cos(p.a)*length;
  p.rad=p.size*(p.id===1?.385:.425);p.s=p.size/512;
  p.turn=-p.a*.48+p.twist;
  p.tilt=.13+clamp(p.speed*.116+p.twist*.54,-.6,.6);
  p.roll=.21+clamp(p.twist*.35+.14*(p.lift||0),-.3,.39);
  const d=p.geometry?(p.geometry.cy-p.geometry.oy)*p.size/384*Math.cos(p.roll):p.size*.38;
  p.hx=p.X+Math.sin(p.turn)*d;p.hy=p.Y-Math.cos(p.turn)*d
}
function reset(){
  setGeometry();
  charms.forEach((p,i)=>{p.id=cfg.slots[i];p.a=p.home;p.lift=0;p.speed=0;p.twist=0;p.omega=0;coords(p)});settled=true;draw()
}
function shake(){
  if(prefs.still)return;
  settled=false;audioTap(1318);
  charms.forEach((p,i)=>{p.speed=[-2.7,-1.4,2.35][i];p.omega=i===1?-2.2:1.9})
}

function layout(){
  [w,h]=sizeCanvas();
  const vertical=w/h<1.1;
  const reserve=showing&&heldSet?Math.max(0,$('#tag').offsetHeight+Math.round(h*.05)-.08*h):0;
  k=Math.min(w/895,(h-reserve)/(vertical?928:858));
  left=(w-S*k)/2;topEdge=(h-reserve-747*k)/2+(vertical?4:-4);
  if(typeof setupView==='function'&&ready)setupView();
  draw()
}
function refresh(){
  setupView();
  document.body.style.setProperty('--tint',colors[cfg.tint]);
  $('#swatches').innerHTML=colors.map((v,i)=>'<button data-do="color'+i+'" aria-pressed="'+(cfg.tint===i)+'" aria-label="'+L(['蓝莓','桃粉','奶油','薄荷'][i],['ブルー','ピンク','クリーム','ミント'][i],['Blue','Pink','Lemon','Mint'][i])+'"><i style="background:'+v+'"></i></button>').join('');
  $('#gear').ariaLabel=L('设置','設定','Settings');
  $('#add').ariaLabel=$('#add').title=L('选择挂件','チャームを選ぶ','Choose charms');
  $('#shake').textContent=L('摇一摇','ゆらす','Shake');
  screenCanvas.ariaLabel=L('拖拽挂件，或按方向键摇动','ドラッグか矢印キーで揺らす','Drag a charm or use arrow keys');
  if(prefs.still)reset();draw()
}
function physics(dt){
  for(const p of charms){
    const picking=drag?.p===p;
    p.lift=(p.lift||0)+((picking?1:0)-(p.lift||0))*(1-Math.exp(-dt*(picking?29:16)));
    if(!picking){
      const acc=-2960/(p.l*cfg.len)*Math.sin(p.a-p.home)-(1.52+p.link*.16)*p.speed;
      p.speed+=acc*dt;p.a+=p.speed*dt;
      p.omega+=(-36*p.twist-3.4*p.omega+.76*acc)*dt;p.twist+=p.omega*dt;
      const safe=safeAngle(p,p.a);
      if(p.a!==safe){p.a=safe;p.speed*=-.26}
    }
    coords(p)
  }
  for(let i=0;i<2;i++){
    const a=charms[i],b=charms[i+1],dx=b.X-a.X,dy=b.Y-a.Y;
    const dist=Math.hypot(dx,dy)||.1,pen=a.rad+b.rad-dist;
    if(pen<=0)continue;
    const ax=(Math.cos(a.a)*dx-Math.sin(a.a)*dy)/dist, bx=(Math.cos(b.a)*dx-Math.sin(b.a)*dy)/dist;
    const ia=drag?.p===a?0:1/a.m,ib=drag?.p===b?0:1/b.m;
    const la=a.l*cfg.len,lb=b.l*cfg.len;
    const denom=Math.max(.12,ax*ax*ia+bx*bx*ib);
    const approaching=a.speed*la*ax-b.speed*lb*bx;
    const impulse=clamp(approaching*1.38/denom,0,660);
    a.speed-=impulse*ia*ax/la;b.speed+=impulse*ib*bx/lb;
    a.a-=Math.min(pen,11)*.65*ia*ax/(la*denom);
    b.a+=Math.min(pen,11)*.65*ib*bx/(lb*denom);
    a.omega+=impulse/640;b.omega-=impulse/700;
    if(approaching>68&&age>nextSound){audioTap(i?1770:1480,Math.min(.017,approaching/25000));nextSound=age+.13}
    coords(a);coords(b)
  }
  for(const p of charms){p.speed=clamp(p.speed,-5.8,5.8);p.twist=clamp(p.twist,-.42,.42)}
}
function ball(x,y,r){
  const g=c.createRadialGradient(x-r*.3,y-r*.5,.3,x,y,r);
  [[0,'#fff'],[.21,'#faf4eb'],[.4,'#939dab'],[.56,'#353949'],[.66,'#211812'],[.8,'#faf1db'],[1,'#676d7c']].forEach(([s,v])=>g.addColorStop(s,v));
  ellipse(c,x,y,r,r,g)
}
function ring(x,y,r){
  c.beginPath();c.ellipse(x,y,r*.74,r,0,0,TAU);
  c.lineWidth=6;c.strokeStyle='#625649';c.stroke();
  c.lineWidth=3;c.strokeStyle='#f8eddb';c.stroke()
}
function chain(p){
  const {x,y,hx,hy}=p;
  const n=Math.max(5,Math.round((p.l*cfg.len-p.size*.325)/13));
  const sag=Math.min(17,6+Math.abs(p.speed)*4);
  let pts=[];
  for(let i=0;i<=n;i++){
    let f=i/n,q=Math.sin(Math.PI*f);
    pts.push([x+(hx-x)*f+q*p.speed*2.7,y+(hy-y)*f+q*sag])
  }
  c.save();c.shadowBlur=4*k;c.shadowColor='#2c203664';c.shadowOffsetY=8*k;
  path(c,pts,'#585663',3.3);path(c,pts,'#fceecb',1.3);
  if(p.link===1)links(pts);else if(p.link===2)woven(pts,p);else pts.slice(1,-1).forEach(([u,v])=>ball(u,v,5.2));c.restore();ring(x,y,12)
}
function draw(){
  if(!k||!sheet.naturalWidth||!Number.isFinite(charms[0].X))return;
  c.clearRect(0,0,w,h);c.save();c.translate(left,topEdge);c.scale(k,k);
  drawClip();charms.forEach(chain);
  for(const i of cfg.order)if(charms[i]!==drag?.p)sticker(charms[i]);
  if(drag)sticker(drag.p);c.restore();
}
function frame(now){
  requestAnimationFrame(frame);
  if(document.hidden||!ready||prefs.still||settled){last=now;return}
  const delta=Math.min(.052,(now-last)/1000);last=now;carry+=Math.max(0,delta);age+=delta;
  while(carry>=1/120){physics(1/120);carry-=1/120}
  if(!drag&&charms.every(p=>Math.abs(p.a-p.home)<.002&&Math.abs(p.speed)<.011&&Math.abs(p.twist)<.003&&(p.lift||0)<.005)){reset();return}
  draw()
}
function pointer(e){return [(e.clientX-left)/k,(e.clientY-topEdge)/k]}
screenCanvas.onpointerdown=e=>{
  if(!ready||drag||!e.isPrimary||lock||dialog.open)return;
  const [x,y]=pointer(e);
  if(showing){exitShow();return}
  const p=[...cfg.order].reverse().map(i=>charms[i]).find(p=>Math.hypot(x-p.X,y-p.Y)<p.rad+14);
  if(!p){if(Math.hypot(x-450,y-195)<167)shake();return}
  if(prefs.still){choose=charms.indexOf(p);library();return}
  globalThis.interacting=true;
  screenCanvas.setPointerCapture(e.pointerId);settled=false;
  drag={p,id:e.pointerId,x,y,t:e.timeStamp,moved:false,offset:p.a-Math.atan2(x-p.x,y-p.y)};
};
screenCanvas.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const [x,y]=pointer(e),p=drag.p;
  if(!drag.moved&&Math.hypot(x-drag.x,y-drag.y)*k<5)return;
  drag.moved=true;
  const dt=Math.max(.012,(e.timeStamp-drag.t)/1000);
  const i=charms.indexOf(p);
  const a=clamp(Math.atan2(x-p.x,Math.max(28,y-p.y))+drag.offset,[-1.24,-.85,-.15][i],[.15,.85,1.24][i]);
  p.speed=clamp(.28*p.speed+.72*(a-p.a)/dt,-5.2,5.2);
  p.twist=clamp(p.speed*-.055,-.22,.22);p.a=safeAngle(p,a);drag.t=e.timeStamp;
  coords(p);draw()
};
function release(e){
  if(!drag||drag.id!==e.pointerId)return;
  const {p,moved,t}=drag;drag=null;globalThis.interacting=false;settled=false;
  if(!moved&&e.type==='pointerup'){choose=charms.indexOf(p);library();return}
  if(e.timeStamp-t>80||e.type!=='pointerup')p.speed=0;
  audioTap(1210,.013)
}
screenCanvas.onpointerup=screenCanvas.onpointercancel=screenCanvas.onlostpointercapture=release;
screenCanvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight',' '].includes(e.key)){e.preventDefault();shake()}};

const sets=$('#sets'),hardware=$('#hardware');
const textures=new Map(), originals=new Map(), previews=new Map();
function plane(n=384){
 const el=document.createElement('canvas');el.width=el.height=n;return el
}
const themeNames=()=>L(['东京水果摊','海边汽水铺','巴黎甜品店','太空邮局'],['東京の果物屋','海辺のソーダ','パリのお菓子屋','宇宙郵便局'],['Tokyo fruit','Soda by the sea','Paris bakery','Space mail']);
const badges=()=>L(['银心','椭圆','蝴蝶结','苹果','贝壳','金心','星光'],['銀の心','オーバル','リボン','りんご','貝','金の心','星'],['Heart','Oval','Bow','Apple','Shell','Gold','Star']);
const labels=()=>L(['苹果','樱桃','蜜桃','柠檬','葡萄','西瓜','汽水','贝壳','冰淇淋','太阳','海豚','帆船','牛角包','马卡龙','蛋糕','闪电泡芙','碱水结','咖啡','星球','头盔','月亮','火箭','信封','外星人'],['りんご','さくらんぼ','桃','レモン','ぶどう','すいか','ラムネ','貝殻','ソーダ','太陽','イルカ','帆船','クロワッサン','マカロン','ケーキ','エクレア','プレッツェル','珈琲','惑星','宇宙服','三日月','ロケット','手紙','宇宙人'],['Apple','Cherries','Peach','Lemon','Grapes','Melon','Ramune','Shell','Float','Sun','Dolphin','Sailboat','Croissant','Macaron','Cake','Éclair','Pretzel','Coffee','Saturn','Helmet','Moon','Rocket','Letter','Alien']);
const pixelNames=()=>L(['像素爱心','像素皇冠','像素小花'],['ハート','王冠','花'],['Pixel heart','Crown','Pixel bloom']);
const materialNames=()=>L(['透明','磨砂','珐琅'],['クリア','すりガラス','七宝'],['Clear','Frost','Enamel']);
const chains=()=>L(['珠链','短环','织带'],['ボール','リング','リボン'],['Beads','Links','Ribbon']);
const cloth=()=>L(['底纸','帆布','牛仔','皮革'],['紙','帆布','デニム','レザー'],['Paper','Canvas','Denim','Leather']);
const lights=()=>L(['日光','暖光','聚光'],['昼光','暖色','スポット'],['Daylight','Warm','Spot']);
const positions=()=>L(['左侧','中间','右侧'],['左','中央','右'],['Left','Middle','Right']);
const stock=id=>typeof id==='number';
function titleOf(id){
 if(!stock(id))return get('asset-'+id)?.label||names()[6];
 if(id>=40)return pixelNames()[id-40];
 return id>=10?labels()[id-10]:names()[id]
}
function sprite(id){
 if(originals.has(id))return originals.get(id);
 const t=plane(),b=t.getContext('2d');
 if(!stock(id))return null;
 if(id<6){
   if(!sheet.naturalWidth)return null;
   b.drawImage(sheet,id%3*512,Math.floor(id/3)*512,512,512,0,0,384,384)
 }else if(id>=40){
   const grid=[['0110110','1111111','1111111','0111110','0011100','0001000'],['0001000','1011101','1111111','0111110','0111110','0111110'],['0011100','0111110','1122211','1122211','1122211','0111110','0011100']][id-40];
   grid.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch!=='0'){b.fillStyle=ch==='2'?'#ffad39':['#ff577c','#ffcb21','#fd90dc'][id-40];b.fillRect(45+x*42,56+y*42,42,42)}}));
 }else{
   if(!sets.naturalWidth)return null;
   const j=id-10,x=j%6,y=Math.floor(j/6),bounds=[[20,289,518,767,1018,1268,1534],[20,280,520,770,1016,1267,1534],[19,284,518,755,1018,1263,1530],[20,286,524,756,1018,1268,1534]][y];
   const xx=bounds[x],yy=[12,284,535,766][y],ww=bounds[x+1]-xx,hh=[272,251,231,250][y];
   const q=350/Math.max(ww,hh);b.drawImage(sets,xx,yy,ww,hh,(384-ww*q)/2,(384-hh*q)/2,ww*q,hh*q)
 }
 originals.set(id,t);return t
}
function thumbnail(id){
 if(previews.has(id))return previews.get(id);
 const src=sprite(id);if(!src)return '';
 const t=plane(135);t.getContext('2d').drawImage(src,0,0,135,135);
 const url=t.toDataURL('image/webp',.83);previews.set(id,url);return url
}
function silhouette(source,border=13,color='#effbff',hole=0,cut=false){
 const n=384,el=plane(),b=el.getContext('2d'),frame=plane(),a=frame.getContext('2d');
 const r=clamp(border,4,25),x=192+hole,sz=332-r*.72;
 const stamp=(u=0,v=0)=>a.drawImage(source,(384-sz)/2+u,209-sz/2+v,sz,sz);
 for(let j=0;j<40;j++)stamp(r*Math.cos(j*TAU/40),r*Math.sin(j*TAU/40));
 stamp();a.globalCompositeOperation='source-in';a.fillStyle=color;a.fillRect(0,0,n,n);
 b.drawImage(frame,0,0);
 const data=a.getImageData(0,0,n,n).data;
 let first=56;
 while(first<285&&data[4*(first*n+x)+3]<50)first++;
 const hy=clamp(first-14,27,113);
 b.globalCompositeOperation='destination-over';path(b,[[x,hy],[x,Math.min(first+18,282)]],color,34);
 ellipse(b,x,hy,24,24,color);
 b.globalCompositeOperation='source-over';b.drawImage(source,(384-sz)/2,209-sz/2,sz,sz);
 b.globalCompositeOperation='destination-out';ellipse(b,x,hy,10,10,'#000');b.globalCompositeOperation='source-over';
 b.strokeStyle=cut?'#103bc1':'#a1a9bc';b.lineWidth=2;b.beginPath();b.arc(x,hy,11,0,TAU);b.stroke();
 if(cut){
   b.strokeStyle='#3151c1';b.lineWidth=1.5;b.setLineDash([6,5]);b.beginPath();
   boundary(el).forEach(([x,y,X,Y])=>{b.moveTo(x,y);b.lineTo(X,Y)});b.stroke()
 }
 return {el,x,hy}
}
// Trace an opaque mask into oriented side faces. Front and back share a texture.
function boundary(img){
 const res=112,mask=plane(res),m=mask.getContext('2d');m.drawImage(img,0,0,res,res);
 const data=m.getImageData(0,0,res,res).data,edges=[],step=384/res;
 const solid=(x,y)=>x>=0&&x<res&&y>=0&&y<res&&data[4*(y*res+x)+3]>90;
 for(let y=0;y<res;y++)for(let x=0;x<res;x++){
   const val=(solid(x,y)?1:0)+(solid(x+1,y)?2:0)+(solid(x+1,y+1)?4:0)+(solid(x,y+1)?8:0);
   if(!val||val===15)continue;
   const sequence=[[],[3,0],[0,1],[3,1],[1,2],[3,0,1,2],[0,2],[3,2],[2,3],[2,0],[0,1,2,3],[2,1],[1,3],[1,0],[0,3]][val];
   for(let i=0;i<sequence.length;i+=2){
    const v=sequence[i],w=sequence[i+1];
    const X=a=>(x+[1,1.5,1,.5][a])*step,Y=a=>(y+[.5,1,1.5,1][a])*step;
    edges.push([X(v),Y(v),X(w),Y(w)])
   }
 }
 return edges
}
function mesh(id,mat){
 const key=JSON.stringify([id,mat]);if(textures.has(key))return textures.get(key);
 const original=sprite(id);if(!original)return null;
 let image=original,ox,oy,cy;
 if(typeof id==='number'&&id>=10){
   const s=silhouette(original,mat===2?16:12,mat===2?'#ffd66a':'#f0f6ffdf');
   image=s.el;ox=s.x;oy=s.hy;cy=206
 }else if(stock(id)){
   [ox,oy,cy]=holes[id].map(v=>v*.75)
 }else{
   const info=get('asset-'+id);ox=info?.x??192;oy=info?.y??36;cy=201
 }
 const edges=boundary(image),face=plane(),b=face.getContext('2d');
 if(mat===1)b.filter='saturate(80%) brightness(1.08) blur(.65px)';
 if(mat===2)b.filter='saturate(118%) contrast(107%)';
 b.drawImage(image,0,0);b.filter='none';
 b.globalCompositeOperation='source-atop';
 if(mat===1){
   b.fillStyle='#e7f4ff3d';b.fillRect(0,0,384,384);
   b.globalAlpha=.13;b.fillStyle=b.createPattern(noise,'repeat');b.fillRect(0,0,384,384);b.globalAlpha=1
 }
 const gold=b.createLinearGradient(0,0,250,215);
 const stops=mat===2?['#8c4f15','#ffdd7f','#fffed7','#a85a13','#ffef85','#c87521']:['#e9d8ff','#ffffff','#acdeff','#fffff5','#ffdbe0','#bdceff'];
 stops.forEach((s,i)=>gold.addColorStop(i/5,s));
 b.beginPath();for(const [x,y,X,Y] of edges){b.moveTo(x,y);b.lineTo(X,Y)}
 b.strokeStyle=gold;b.lineCap='round';b.lineWidth=mat===2?19:mat===1?10:6;b.stroke();
 b.globalCompositeOperation='source-over';
 const geometry={face,edges,ox,oy,cy,mat,sheen:plane()};
 if(textures.size>=14)textures.delete(textures.keys().next().value);
 textures.set(key,geometry);return geometry
}
function reflection(g,tilt,roll,rotation,high){
 const b=g.sheen.getContext('2d'),mat=g.mat;
 b.clearRect(0,0,384,384);b.drawImage(g.face,0,0);
 b.globalCompositeOperation='source-atop';
 const u=192+tilt*183+roll*62+Math.sin(rotation)*120+(cfg.lamp===2?55:-45);
 const v=170-roll*94,angle=-rotation*.9-.48;
 const dx=Math.cos(angle)*244,dy=Math.sin(angle)*244;
 const gr=b.createLinearGradient(u-dx,v-dy,u+dx,v+dy);
 const a=clamp((high?.32:.17)+(cfg.lamp===2?.09:0),0,.56);
 for(const [p,q] of [[0,0],[.32,0],[.46,.05],[.47,.82],[.5,1],[.52,.36],[.54,0],[.61,0],[.62,.42],[.64,0],[1,0]]){
  gr.addColorStop(p,'rgba(255,255,255,'+(mat===1?Math.sin(Math.PI*p)*.09:q*a)+')')
 }
 b.fillStyle=gr;b.fillRect(0,0,384,384);b.globalCompositeOperation='source-over';
 return g.sheen
}
function sticker(p){
 const g=p.geometry;if(!g)return;
 const held=p.lift||0;
 const twist=p.tilt,roll=p.roll;
 const sx=Math.cos(twist),shear=Math.sin(twist)*Math.sin(roll),sy=Math.cos(roll);
 const dx=-Math.sin(twist)*p.depth,dy=Math.sin(roll)*Math.cos(twist)*p.depth;
 c.save();c.translate(p.hx,p.hy);c.rotate(p.turn);c.scale(p.size/384,p.size/384);
 const x0=g.ox,y0=g.oy;
 c.save();c.translate(dx,dy);c.transform(sx,shear,0,sy,0,0);
 c.shadowBlur=(14+18*held)*k;c.shadowOffsetY=(14+20*held)*k;c.shadowOffsetX=(cfg.lamp===2?12:-8)*k;c.shadowColor='#23183780';
 c.drawImage(g.face,-x0,-y0);c.restore();
 // Project each contour segment at both depths and light its side normal.
 const palette=g.mat===2?['#965014','#ffcd56','#fff1a7','#bd7324']:['#7e85a3','#d8d8ee','#faf8ff','#9fbed5'];
 const paths=[new Path2D(),new Path2D(),new Path2D(),new Path2D()];
 for(const [x,y,X,Y] of g.edges){
   const ax=(x-x0)*sx,ay=(y-y0)*sy+(x-x0)*shear,bx=(X-x0)*sx,by=(Y-y0)*sy+(X-x0)*shear;
   const nx=by-ay,ny=ax-bx;
   if(nx*dx+ny*dy<0)continue;
   const lum=(nx*Math.sin(p.turn+.65)-ny*Math.cos(p.turn+.65))/Math.max(1,Math.hypot(nx,ny));
   const face=paths[clamp(Math.floor((lum+1)*2),0,3)];
   face.moveTo(ax,ay);face.lineTo(bx,by);face.lineTo(bx+dx,by+dy);face.lineTo(ax+dx,ay+dy);face.closePath()
 }
 c.lineWidth=1.15;
 paths.forEach((path,i)=>{c.strokeStyle=c.fillStyle=palette[i];c.fill(path);c.stroke(path)});
 c.transform(sx,shear,0,sy,0,0);
 c.drawImage(reflection(g,twist,roll,p.turn,held>.45||Math.abs(p.speed)>.4),-x0,-y0);c.restore();
 ring(p.hx,p.hy-7,12.6)
}
const mounts=[
 [[291,242],[450,357],[608,242]],[[306,302],[450,369],[593,302]],
 [[302,276],[450,258],[597,276]],[[318,318],[450,387],[582,318]],
 [[311,305],[450,383],[586,300]],[[306,256],[450,392],[594,256]],
 [[345,274],[450,341],[562,277]]
];
function setGeometry(){
 charms.forEach((p,i)=>{
   p.id=cfg.slots[i];p.link=cfg.links[i];p.geometry=mesh(p.id,cfg.mats[i]);
   const point=mounts[cfg.clip][i];p.x=point[0];p.y=point[1];
   const linkFactor=[1,.91,1.04][p.link];
   p.l=[241,221,228][i]*cfg.lengths[i]*linkFactor;
   if(!i||i===2)p.l=Math.max(p.l,Math.abs(p.x-(i?694:202))+115);
   if(i===1&&p.y<290)p.l+=68;
   p.home=i===1?0:Math.asin(clamp(((i===0?202:695)-p.x)/p.l,-.67,.67));
   p.size=[265,233,224][i];
   p.m=[1.32,1,.84][i]*[1,.92,1.18][cfg.mats[i]];p.depth=cfg.mats[i]===2?13:19
 })
}
function drawClip(){
 const slot=cfg.clip-1;
 c.save();c.shadowColor='#34265580';c.shadowOffsetY=17*k;c.shadowOffsetX=cfg.lamp===2?10*k:-9*k;c.shadowBlur=18*k;
 if(slot===-1)c.drawImage(sheet,0,512,512,512,225,38,420,420);
 else if(hardware.naturalWidth)c.drawImage(hardware,slot%3*512,Math.floor(slot/3)*512,512,512,240,18,420,420);
 c.restore()
}
function woven(pts,p){
 const color=['#548ccb','#f695ac','#edbd47','#56aa93'][cfg.tint];
 path(c,pts,'#705a49',15);path(c,pts,color,13);path(c,pts,'#ffffff66',6);
 c.setLineDash([3,5]);path(c,pts,'#fff4db',2);c.setLineDash([])
}
function links(pts){
 for(let i=1;i<pts.length;i++){
   const [x,y]=pts[i-1],[u,v]=pts[i];c.save();c.translate((x+u)/2,(y+v)/2);c.rotate(Math.atan2(v-y,u-x));
   const r=Math.hypot(x-u,y-v);
   c.beginPath();c.ellipse(0,0,r/2+2,i%2?4:6,0,0,TAU);c.lineWidth=4;c.strokeStyle='#574e51';c.stroke();c.lineWidth=2;c.strokeStyle='#fff7dc';c.stroke();c.restore()
 }
}

const fresh=()=>({slots:[0,1,2],tint:0,len:1,clip:0,mats:[0,0,0],links:[0,0,0],lengths:[1,1,1],order:[0,1,2],fabric:0,lamp:0});
let legacyMetadata=null;
let undoList=[],redoList=[],showing=false,loaded='',theme=0,activity=0,importing=false,previewZoom=1;
const ico=(d)=>'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
const tabset=(args,active)=>'<div class="rail">'+args.map(([v,label])=>button(v,label,v===active?'on':'')).join('')+'</div>';
const nav=id=>tabset([['library',L('图案','パーツ','Charms')],['fit',L('配件','金具','Style')],['make',L('制作','作る','Create')],['collection',L('收藏','棚','Shelf')]],id);
const tabs=(prefix,list,active)=>tabset(list.map((v,i)=>[prefix+i,v]),prefix+active);
const slotTabs=prefix=>tabs(prefix,positions(),choose);
const cancel=()=>button('close',L('完成','完成','Done'));
const clipIcon=idx=>'<i class="'+(!idx?'heart':'')+'" '+(idx?'style="background-position:'+((idx-1)%3*50)+'% '+(idx>3?100:0)+'%"':'')+'></i>';
function setupView(){
 document.body.style.setProperty('--tint',colors[cfg.tint]);
 const toolbar=[['undo',L('撤销','戻す','Undo'),'M8 5 3 10l5 5M4 10h11a6 6 0 0 1 0 12'],['redo',L('重做','やり直す','Redo'),'M16 5l5 5-5 5m4-5H9a6 6 0 0 0 0 12'],['cabinet',L('收藏','棚','Collection'),'M3 4h18v16H3zM3 11h18M10 7h4m-4 8h4']];
 for(let [id,label,d] of toolbar){const el=$('#'+id);el.ariaLabel=el.title=label;el.innerHTML=ico(d)}
 $('#undo').disabled=!undoList.length;$('#redo').disabled=!redoList.length;
 $('#shop').textContent=L('装扮','アレンジ','Style');
 document.body.dataset.fabric=cfg.fabric||0;document.body.dataset.lamp=cfg.lamp||0;
}
function normalized(x){
 const next={...fresh(),...x};
 if(!x.lengths)next.lengths=[x.len||1,x.len||1,x.len||1];
 next.len=1;next.slots=next.slots.map(id=>id===6?'legacy':id);return next
}
async function hydrate(){
  if(showing){heldSet=null;showing=false;document.body.classList.remove('showcase');$('#tag').textContent=''}
  drag=null;globalThis.interacting=false;undoList=[];redoList=[];
  textures.clear();for(const id of originals.keys())if(!stock(id)){originals.delete(id);previews.delete(id)}
  cfg=normalized(get('set',fresh()));
  const legacy=await asset('photo');
  legacyMetadata=legacy?{value:{x:192,y:36,size:legacy.length,legacy:true}}:null;
  if(legacyMetadata)records['asset-legacy']=legacyMetadata;
  await Promise.all([sheet,hardware,sets].map(el=>el.decode().catch(()=>{})));
  await loadMedia(cfg);
  reset();refresh();if(!prefs.still)shake()
}
function track(previous){
 undoList.push(previous);if(undoList.length>10)undoList.shift();redoList=[];
}
async function change(next,animate=true,history=true,extra={}){
 const old=cfg;
 if(!await update({...extra,set:next}))return false;
 if(history)track(old);
 cfg=next;await loadMedia(cfg);
 const angles=charms.map(p=>({a:p.a,speed:p.speed,twist:p.twist,omega:p.omega}));
 setGeometry();refresh();
 if(animate&&!prefs.still){
   charms.forEach((p,i)=>{
     const changed=old.slots[i]!==next.slots[i]||old.clip!==next.clip;
     if(changed){p.a=p.home+(i===2?.31:-.31);p.speed=i===2?-.93:.93;p.omega=-1.8;p.twist=.13}
     else {Object.assign(p,angles[i]);p.speed+=(i===1?.3:-.28)}
     coords(p)
   });
   settled=false;audioTap(1397,.017);draw()
 }else reset();
 return true
}
async function undo(reverse){
 const from=reverse?redoList:undoList,to=reverse?undoList:redoList;if(!from.length)return;
 const prev=cfg;
 if(await change(from.at(-1),true,false)){from.pop();to.push(prev);setupView()}
}
const imageOf=id=>'<img alt="" data-src="'+thumbnail(id)+'">';
function collectionIds(){if(legacyMetadata&&!records['asset-legacy'])records['asset-legacy']=legacyMetadata;return Object.keys(records).filter(k=>k.startsWith('asset-')).map(k=>k.slice(6))}
function grid(ids){
 return '<div class="pick">'+ids.map(id=>button('item:'+id,imageOf(id)+'<span>'+esc(titleOf(id))+'</span>',cfg.slots[choose]===id?'selected':'')).join('')+'</div>'
}
function library(){
 const preset=theme===0?[0,1,2,4,5,40,41,42]:Array.from({length:6},(_,j)=>10+(theme-1)*6+j);
 const cats=[L('经典','定番','Classic'),L('水果','果実','Fruit'),L('海边','海','Beach'),L('甜点','菓子','Paris'),L('太空','宇宙','Space')];
 box('library',L('挂件工坊','チャーム工房','Charm studio'),nav('library')+slotTabs('slot')+
 tabs('theme',cats,theme)+grid(preset)+(theme?button('bundle',L('搭一整套','セットで使う','Wear the set')+' · '+themeNames()[theme-1],'soft'):'')+
 '<p>'+L('轻点替换图案，拖动它试试。','タップで交換、ドラッグで揺らせます。','Tap to swap, drag to swing.')+'</p>'+
 (collectionIds().length?button('assets',L('我的图案','自分の素材','My cutouts'),'soft'):'')+cancel());
}
function fit(){
 const m=cfg.mats[choose],l=cfg.links[choose],v=cfg.lengths[choose];
 box('fit',L('材质与五金','素材と金具','Materials & hardware'),nav('fit')+slotTabs('select')+
 '<div class="tip">'+imageOf(cfg.slots[choose])+'<span><b>'+esc(titleOf(cfg.slots[choose]))+'</b><br>'+materialNames()[m]+' · '+chains()[l]+'</span></div>'+
 tabs('mat',materialNames(),m)+tabs('link',chains(),l)+
 tabs('length',[L('短链','短い','Short'),L('标准','普通','Regular'),L('长链','長い','Long')],[.92,1,1.1].indexOf(v))+
 '<div class="line">'+button('front',L('移到最前','前面へ','To front'),'soft')+button('back',L('移到最后','背面へ','To back'),'soft')+'</div>'+
 '<hr><p>'+L('主扣','メイン金具','Clasp')+'</p><div id="hardware-select">'+badges().map((s,i)=>button('clip'+i,clipIcon(i)+s,i===cfg.clip?'on':'')).join('')+'</div>'+
 button('scene',L('背景与灯光','背景と光','Scene & lighting'),'soft')+cancel());
}
function scene(){
 box('scene',L('展示橱窗','ショーケース','Showcase'),nav('fit')+tabs('fabric',cloth(),cfg.fabric)+tabs('lamp',lights(),cfg.lamp)+
 '<p>'+L('进入展示后，轻点画面或按 Esc 返回。','タップまたは Esc で戻ります。','Tap the display or press Esc to return.')+'</p>'+
 button('present',L('无控件展示','全画面表示','Hide controls'))+button('saveWork',L('收藏这套搭配','保存する','Save to collection'),'soft')+button('close',L('返回工作台','戻る','Back to studio'),'miniBtn'))
}
function settings(){
 box('prefs',L('我的工作台','ワークベンチ','My workbench'),nav('prefs')+
 button('scene',L('背景与灯光','背景と光','Scene & lighting'),'soft')+
 button('sound',prefs.sound?L('关闭碰撞音','音をオフ','Mute chimes'):L('开启碰撞音','音をオン','Enable chimes'),'soft')+
 button('assets',L('图案与储存空间','素材と容量','Cutouts & storage'),'soft')+
 (host&&cove.supports('images.clearPixelModel')?button('forgetModel',L('重选像素模型','モデルを再選択','Reset pixel model'),'soft'):'')+
 button('default',L('还原初始搭配','初期セットに戻す','Restore starter set'),'soft')+options())
}
function swap(index,value,list){const n=cfg[list].slice();n[index]=value;return {...cfg,[list]:n}}
function idOf(s){return /^\d+$/.test(s)?Number(s):s}
async function action(a){
 const i=+a.slice(-1);
 if(a==='prefs')return settings();
 if(a==='fit')return fit();
 if(a==='library')return library();
 if(a==='scene')return scene();
 if(a==='collection')return collection();
 if(a==='make')return create();
 if(a==='undo'||a==='redo')return undo(a==='redo');
 if(a==='present')return present();
 if(a==='default'){closeBox();return change(fresh())}
 if(a==='shake'){if(prefs.still)say(L('可在设置中开启动画。','設定で動きをオンに。','Enable motion in settings.'));else shake();return}
 if(a==='sound'){
   const next={...prefs,sound:!prefs.sound};if(await put('prefs',next)){prefs=next;audioTap(1330);settings()}return
 }
 if(a.startsWith('color'))return change({...cfg,tint:i,fabric:0},false);
 if(a.startsWith('theme')){theme=i;return library()}
 if(a.startsWith('select')){choose=i;return fit()}
 if(a.startsWith('slot')){choose=i;return library()}
 if(a.startsWith('item:')){
   closeBox();return change(swap(choose,idOf(a.slice(5)),'slots'))
 }
 if(a==='bundle'){
   const t=theme-1;
   const slots=[[0,1,2],[1,2,4],[0,2,5],[0,3,5]][t].map(j=>10+6*t+j);
   closeBox();return change({...fresh(),slots,clip:t+3,tint:[1,3,2,0][t]})
 }
 if(a==='front'||a==='back'){
   const order=cfg.order.filter(q=>q!==choose);if(a==='front')order.push(choose);else order.unshift(choose);
   closeBox();return change({...cfg,order})
 }
 if(/^(mat|link|length)\d$/.test(a)){
    const key=a.startsWith('mat')?'mats':a.startsWith('link')?'links':'lengths';
    closeBox();return change(swap(choose,key==='lengths'?[.92,1,1.1][i]:i,key))
 }
 for(let key of ['fabric','lamp','clip'])if(a.startsWith(key)){
   closeBox();return change({...cfg,[key]:i},key==='clip')
 }
 return galleryAction(a)
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&showing)exitShow();
 if(dialog.open||showing||!ready||lock)return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo(e.shiftKey)}
 if('123'.includes(e.key)&&e.key.length===1){choose=+e.key-1;library()}
});

const budget=10*1024*1024;
const used=()=>collectionIds().reduce((n,id)=>n+(get('asset-'+id)?.size||0),0);
const works=()=>Object.keys(records).filter(v=>v.startsWith('work-')).map(v=>get(v)).sort((a,b)=>b.number-a.number);
function keyOf(id){return id==='legacy'?'photo':'blob-'+id}
async function loadAsset(id){
 if(stock(id)||originals.has(id))return;
 const data=await asset(keyOf(id));
 if(!data)return;
 const im=new Image();im.src=data;await im.decode();
 const el=plane();el.getContext('2d').drawImage(im,0,0,384,384);originals.set(id,el)
}
async function loadMedia(config){
 for(const id of config.slots)await loadAsset(id);
 if(originals.size>40){
   for(let id of [...originals.keys()]){
     if(!stock(id)&&!config.slots.includes(id)&&!cfg.slots.includes(id))originals.delete(id)
   }
 }
}
async function cacheIcon(id){
 if(stock(id)||previews.has(id))return;
 await loadAsset(id);thumbnail(id);
 if(!cfg.slots.includes(id))originals.delete(id)
}
function wall(data){
 return '<span class="wall" style="background:'+colors[data.tint]+'">'+clipIcon(data.clip)+data.slots.map(id=>'<img alt="" data-media="'+esc(id)+'">').join('')+'</span>'
}
async function lazyDraw(){
 const images=[...dialog.querySelectorAll('[data-media]')];
 for(const img of images){
   if(!img.isConnected)break;
   const id=idOf(img.dataset.media);
   await cacheIcon(id);img.src=thumbnail(id)
 }
}
let pageNo=0,activeWork='',assetPage=0;
function renameWork(id=''){
 const item=get('work-'+id);activeWork=id;
 box('saveWork',id?L('修改收藏','編集','Edit keepsake'):L('收藏这套搭配','コレクションに追加','Save this set'),
  '<label for="name">'+L('作品名','作品名','Title')+'</label><input id="name" type="text" maxlength="38" value="'+esc(item?.title||'')+'" placeholder="Charm Club · '+String(get('serial',0)+1).padStart(2,'0')+'"><br><label for="signature">'+L('署名（选填）','署名（任意）','Signature (optional)')+'</label><input type="text" id="signature" maxlength="28" value="'+esc(item?.author||'')+'">'+
   button('commitWork',L('保存','保存','Save'))+button('collection',L('返回收藏','戻る','Back to shelf'),'miniBtn'))
}
async function saveWork(original=null){
 let item;
 const number=get('serial',0)+1;
 if(original)item={...original,title:original.title.slice(0,31)+' Ⅱ',number,id:uid()};
 else{
   const old=get('work-'+activeWork);
   item={id:old?.id||uid(),number:old?.number||number,title:$('#name').value.trim()||'Charm Club · '+(old?.number||number),
     author:$('#signature').value.trim(),date:old?.date||new Date().toLocaleDateString('sv-SE'),data:old?.data||cfg}
 }
 if(!get('work-'+item.id)&&works().length>=150)return say(L('收藏已满，请先整理。','棚がいっぱいです。','Shelf full. Remove a set first.'));
 if(await update({['work-'+item.id]:item,serial:Math.max(get('serial',0),item.number)})){
   loaded=item.id;pageNo=0;collection()
 }
}
function collection(){
 const all=works();pageNo=clamp(pageNo,0,Math.max(0,Math.ceil(all.length/8)-1));
 box('collection',L('我的收藏','コレクション','My collection'),nav('collection')+
  button('saveWork',L('＋ 收藏现在的搭配','＋ 今のセットを保存','＋ Save current set'))+button('scene',L('背景与展示模式','ショーケース','Backgrounds & showcase'),'soft')+
  (all.length?'<div class="cols">'+all.slice(pageNo*8,pageNo*8+8).map(v=>button('work:'+v.id,wall(v.data)+'<b>'+esc(v.title)+'</b><small>№ '+String(v.number).padStart(3,'0')+' · '+v.date+'</small>','card')).join('')+'</div>':'<p>'+L('在这里收好你的第一串挂件。','お気に入りをここに。','Your first saved set will appear here.')+'</p>')+
  '<div class="line">'+(pageNo?button('prevSet','‹','soft'):'')+(all.length>(pageNo+1)*8?button('nextSet','›','soft'):'')+'</div>'+button('assets',L('图案与储存空间','素材と容量','Cutouts & storage'),'miniBtn'));
 lazyDraw().catch(err)
}
function details(id){
 const v=get('work-'+id);if(!v)return collection();activeWork=id;
 box('details',esc(v.title),wall(v.data)+'<p>№ '+String(v.number).padStart(3,'0')+' · '+v.date+'　'+esc(v.author)+'</p>'+
 button('displayWork',L('展示收藏卡','カードを見る','Show keepsake'))+button('wear',L('载入工作台','使う','Load into studio'),'soft')+
 '<div class="line">'+button('rename',L('改名','名前','Rename'),'soft')+button('copy',L('复制','複製','Copy'),'soft')+'</div>'+
 '<div class="line">'+button('collection',L('返回','戻る','Back'),'miniBtn')+button('deleteSet',L('删除','削除','Delete'),'danger miniBtn')+'</div>');
 lazyDraw().catch(err)
}
let heldSet=null;
async function present(v=null){
 if(v){const next=normalized(v.data);await loadMedia(next);heldSet=cfg;cfg=next}
 closeBox();showing=true;drag=null;globalThis.interacting=true;
 document.body.classList.add('showcase');setupView();reset();
 $('#tag').innerHTML=v?esc(v.title)+'<small>№ '+String(v.number).padStart(3,'0')+'　'+esc(v.author||v.date)+'</small>':'';
 layout();screenCanvas.focus({preventScroll:true});if(!prefs.still)shake()
}
function exitShow(){
 showing=false;globalThis.interacting=false;
 if(heldSet){cfg=heldSet;heldSet=null}
 document.body.classList.remove('showcase');$('#tag').textContent='';layout();setupView();reset()
}
function create(){
 const local=host&&cove.supports('images.removeBackground');
 const pixel=host&&cove.supports('images.generatePixel');
 box('make',L('定制挂件','チャーム作り','Create a charm'),nav('make')+slotTabs('makeSlot')+
 (local?button('photo',L('选择照片并抠图','背景を取り除く','Cut out a photo')):'<p>'+L('照片抠图需在支持的 Mac 上使用。','写真加工は対応するMacでご利用ください。','Cut out photos on a supported Mac.')+'</p>')+
 '<p>'+L('只保存确认后的缩小图案。','確認した小さな画像だけを保存します。','Only the approved, reduced image is saved.')+'</p><hr>'+
 (pixel?'<label for="prompt">'+L('像素图案','ピクセルアート','Pixel art')+'</label><input type="text" id="prompt" maxlength="160" placeholder="'+L('例：戴贝雷帽的小熊','例：ベレー帽の熊','A bear in a beret')+'">'+button('pixel',L('本地生成','端末内で生成','Generate locally'),'soft'):'')+
 '<p>'+L('内置像素款，离线可用','オフラインのピクセル素材','Built-in pixel charms')+'</p>'+grid([40,41,42])+'<hr>'+button('assets',L('我的图案','自分の素材','My cutouts'),'soft'))
}
function prepare(img,pixel){
 const t=plane(),b=t.getContext('2d',{willReadFrequently:true});
 b.imageSmoothingEnabled=!pixel;const s=378/Math.max(img.naturalWidth,img.naturalHeight);
 b.drawImage(img,3,3,img.naturalWidth*s,img.naturalHeight*s);
 const data=b.getImageData(0,0,384,384),D=data.data,areas=new Int32Array(384*384);
 let largest=0,biggest=0;
 const sizes=[0],q=new Int32Array(384*384);
 for(let p=0;p<areas.length;p++){
  if(areas[p]||D[p*4+3]<32)continue;
  const id=sizes.length;let head=0,end=1;q[0]=p;areas[p]=id;
  while(head<end){
    const n=q[head++];
    for(const j of [n-1,n+1,n+384,n-384,n-385,n-383,n+383,n+385])if(!areas[j]&&D[j*4+3]>=32){areas[j]=id;q[end++]=j}
  }
  if(end>biggest){largest=id;biggest=end}
  sizes.push(end)
 }
 if(biggest<16)throw Error('No subject');
 let x=384,y=384,X=0,Y=0;
 for(let i=0;i<areas.length;i++){
    const a=areas[i];
    if(!a||(!pixel&&a!==largest&&sizes[a]<biggest*.013)){D[4*i+3]=0;continue}
    x=Math.min(x,i%384);X=Math.max(X,i%384);y=Math.min(y,i/384|0);Y=Math.max(Y,i/384|0)
 }
 b.putImageData(data,0,0);
 const cropped=plane(),over=cropped.getContext('2d');
 over.imageSmoothingEnabled=!pixel;
 const w=X-x+1,h=Y-y+1,k=362/Math.max(w,h);
 over.drawImage(t,x,y,w,h,192-w*k/2,192-h*k/2,w*k,h*k);
 return cropped
}
let sourceArt=null,cutTime=0,cutPixel=false;
function drawCut(){
 if(!sourceArt||!$('#cut'))return;
 const rim=+$('#border').value,offset=+$('#offset').value;
 review=silhouette(sourceArt,rim,$('#rim').value,offset,false);
 const proof=$('#line').checked?silhouette(sourceArt,rim,$('#rim').value,offset,true):review;
 $('#cut').src=proof.el.toDataURL('image/webp',.87);$('#cut').style.transform='scale('+previewZoom+')'
}
function previewCut(){
 previewZoom=1;
 box('cut',L('修边与打孔','縁と穴','Trim & punch'),
 '<div style="overflow:hidden;border-radius:16px"><img id="cut" alt=""></div>'+
 '<label class="editrow">'+L('描边宽度','縁の幅','Border')+'<input type="range" id="border" min="5" max="24" value="14"></label>'+
 '<label class="editrow">'+L('吊孔位置','穴の位置','Hanging hole')+'<input type="range" id="offset" min="-78" max="78" value="0"></label>'+
 '<label class="editrow">'+L('描边颜色','縁の色','Edge color')+'<input id="rim" type="color" value="#eef8ff"></label>'+
 '<label class="editrow">'+L('查看切线','カットライン','Cut line')+'<input type="checkbox" id="line"></label>'+
 '<label class="editrow">'+L('放大预览','ズーム','Zoom')+'<input type="range" min="1" max="2.8" step=".1" id="zoom" value="1"></label>'+
 '<input id="pieceName" type="text" maxlength="22" placeholder="'+L('图案名称（选填）','名前（任意）','Name (optional)')+'">'+button('accept',L('保存并挂上','保存して装着','Save & attach'))+button('cancelCut',L('取消','キャンセル','Cancel'),'miniBtn'));
 const fingers=new Map();let spread;
 const el=$('#cut');
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);spread=null};
 el.onpointermove=e=>{
  if(!fingers.has(e.pointerId))return;fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(fingers.size!==2)return;
  const [a,b]=[...fingers.values()],dist=Math.hypot(a[0]-b[0],a[1]-b[1]);
  if(spread)previewZoom=clamp(previewZoom*dist/spread,1,2.8);
  spread=dist;$('#zoom').value=previewZoom;el.style.transform='scale('+previewZoom+')'
 };
 el.onpointerup=el.onpointercancel=e=>{fingers.delete(e.pointerId);spread=null};
 dialog.querySelectorAll('input:not([type=text])').forEach(input=>input.oninput=()=>{
   previewZoom=Number($('#zoom').value);cancelAnimationFrame(cutTime);cutTime=requestAnimationFrame(drawCut)
 });
 drawCut()
}
async function acquire(pixel){
 if(importing)return;
 const text=pixel?$('#prompt').value.trim():'';
 if(pixel&&!text)return $('#prompt').focus();
 importing=true;cutPixel=pixel;const id=++activity;
 const btn=$('[data-do="'+(pixel?'pixel':'photo')+'"]');
 btn.disabled=true;const label=btn.textContent;btn.textContent=L('处理中…','処理中…','Working…');
 try{
   const response=await (pixel?cove.images.generatePixel({prompt:text}):cove.images.removeBackground());
   if(!response||surface!=='make'||!btn.isConnected||activity!==id)return;
   const im=new Image();im.src=response.dataUrl;await im.decode();
   if(!btn.isConnected)return;
   sourceArt=prepare(im,pixel);previewCut()
 }catch{
   if(btn.isConnected)say(L('请检查本地模型、权限或换张图案。','権限とモデルをご確認ください。','Check local permissions and model, or try another image.'))
 }finally{importing=false;btn.disabled=false;btn.textContent=label}
}
async function accept(){
 if(surface!=='cut'||!sourceArt)return;
 drawCut();let blob=review.el.toDataURL('image/webp',.9);
 if(blob.length>160000)blob=review.el.toDataURL('image/webp',.73);
 if(blob.length>175000)return say(L('图案太复杂，请换一张。','別の画像を選んでください。','Try a simpler image.'));
 const tag=$('#pieceName').value.trim()||(cutPixel?'Pixel':names()[6]);
 let existing=null;
 for(const id of collectionIds())if(get('asset-'+id)?.size===blob.length&&await asset(keyOf(id))===blob){existing=id;break}
 if(!existing&&(used()+blob.length>budget||collectionIds().length>=120))return say(L('请先整理素材空间。','空き容量を確保してください。','Free some cutout space first.'));
 const id=existing||uid();
 const ok=await change(swap(choose,id,'slots'),true,true,existing?{}:{['asset-'+id]:{label:tag,x:review.x,y:review.hy,size:blob.length},['blob-'+id]:blob});
 if(ok){sourceArt=null;review=null;closeBox()}
}
function references(id){return works().filter(x=>x.data.slots.includes(id)).length}
function assets(){
 const ids=collectionIds();assetPage=clamp(assetPage,0,Math.max(0,Math.ceil(ids.length/8)-1));
 box('assets',L('我的图案','自分の素材','My cutouts'),nav('make')+
  '<p>'+L('图案空间','容量','Cutout space')+' · '+(used()/1048576).toFixed(2)+' / 10 MiB</p>'+
  (ids.length?ids.slice(assetPage*8,assetPage*8+8).map(id=>{
    const n=references(id);
    return '<div class="listing"><img alt="" data-media="'+id+'"><span>'+esc(titleOf(id))+'<small style="display:block">'+n+' '+L('件收藏引用','件で使用','sets using this')+'</small></span>'+
    button('item:'+id,L('挂上','使用','Wear'),'miniBtn')+(!n?button('discard:'+id,L('移除','削除','Remove'),'danger miniBtn'):'')+'</div>'
  }).join(''):'<p>'+L('确认后的自制挂件会留在这里。','作ったチャームがここに並びます。','Custom charms appear here.')+'</p>')+
  '<div class="line">'+(assetPage?button('olderAsset','‹','soft'):'')+(ids.length>(assetPage+1)*8?button('moreAsset','›','soft'):'')+'</div>'+button('make',L('制作挂件','チャーム作り','Create a charm')));
 lazyDraw().catch(err)
}
let toErase='';
async function galleryAction(a){
 if(a==='assets'){assetPage=0;return assets()}
 if(a==='moreAsset'||a==='olderAsset'){assetPage+=a==='moreAsset'?1:-1;return assets()}
 if(a==='nextSet'||a==='prevSet'){pageNo+=a==='nextSet'?1:-1;return collection()}
 if(a==='rename')return renameWork(activeWork);
 if(a==='saveWork')return renameWork();
 if(a==='commitWork')return saveWork();
 if(a.startsWith('work:'))return details(a.slice(5));
 if(a==='photo'||a==='pixel')return acquire(a==='pixel');
 if(a.startsWith('makeSlot')){choose=+a.slice(-1);return create()}
 if(a==='forgetModel'){
  try{await cove.images.clearPixelModel();say(L('下次生成时重新选择。','次回選択できます。','Select again next time.'))}catch{err()}return
 }
 if(a==='accept')return accept();
 if(a==='cancelCut'){sourceArt=null;review=null;return create()}
 if(a.startsWith('discard:')){
   toErase=a.slice(8);
   if(references(toErase))return assets();
   return box('erase',L('移除图案？','素材を削除しますか？','Remove cutout?'),'<p>'+L('此图案会从工作台和本地存储移除，并清空撤销历史。','保存画像と編集履歴を消去します。','This removes the cutout from this copy and clears undo history.')+'</p>'+button('erase',L('确定删除','削除','Delete'))+button('assets',L('取消','戻る','Back'),'soft'))
 }
 if(a==='erase'&&toErase&&surface==='erase'&&!references(toErase)){
   const id=toErase,slots=cfg.slots.map((x,i)=>x===id?i:x);
   if(await change({...cfg,slots},false,false,{['asset-'+id]:null,[keyOf(id)]:null})){
    if(id==='legacy')legacyMetadata=null;
    undoList=[];redoList=[];originals.delete(id);previews.delete(id);textures.clear();toErase='';setupView();assets()
   }return
 }
 const item=get('work-'+activeWork);if(!item)return;
 if(a==='copy')return saveWork(item);
 if(a==='displayWork')return present(item);
 if(a==='wear'){closeBox();return change(normalized(item.data))}
 if(a==='deleteSet')return box('delete',L('删除收藏？','削除しますか？','Delete keepsake?'),'<p>'+esc(item.title)+'</p>'+button('removeSet',L('删除','削除','Delete'))+button('work:'+activeWork,L('返回','戻る','Back'),'soft'));
 if(a==='removeSet'&&surface==='delete'&&await put('work-'+activeWork,null))collection()
}

addEventListener('resize',()=>{drag=null;globalThis.interacting=showing;layout()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){drag=null;globalThis.interacting=showing}last=performance.now()});
dialog.addEventListener('close',()=>{if(!dialog.open){sourceArt=null;review=null}});
layout();boot();requestAnimationFrame(frame);
