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

const stones=[[857,635],[892,604],[931,577],[947,541],[918,506],[893,473],[928,447],[969,431],[1001,406],[997,369],[1005,333],[1028,299],[1069,273],[1116,255]];
const island=$('#land'), c=ctx;
const pad=x=>String(x).padStart(2,'0');
const date=(back=0)=>{const d=new Date();d.setDate(d.getDate()-back);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
let today=date(),total=0,goal=8000,night=0,tour=0,lighting=0,previous=0,ripples=[],pending=null,previousFrame=0,base=performance.now(),elapsed=0;
let W,H,scale,ox,oy,cel=false;
function layout(){
  [W,H]=sizeCanvas();
  const ratio=W/H;
  scale=ratio>=1?Math.min(Math.max(W/1536,H/1024),W/1420,H/940):W/1340;
  ox=(W-scale*1536)/2;oy=(H-scale*1024)/2;
  Object.assign(island.style,{width:scale*1536+'px',height:scale*1024+'px',left:ox+'px',top:oy+'px',maskImage:ratio<1.47?'linear-gradient(transparent,black 11%,black 89%,transparent)':ratio>1.61?'linear-gradient(90deg,transparent,black 7%,black 93%,transparent)':'none'});
  paint(elapsed);
}
function hydrate(){
  today=date();const r=get('day-'+today,{count:0,target:get('target',8000)});
  goal=r.target;total=r.count;chooseLight();night=prefs.dark?1:0;tour=0;lighting=0;showLand(get("home",0));refresh();if(soundCtx)audioStart()
}
function refresh(){
  badge();
  document.body.classList.toggle('night',!!prefs.dark);
  $('#steps').title=$('#steps').ariaLabel=L('记录步数','歩数を記録','Log steps')+' · '+fmt(total);
  $('#compass').title=$('#compass').ariaLabel=L('罗盘与设置','コンパスと設定','Compass & settings');
  $('#tour').classList.toggle('active',!!tour);
  $('#tour').innerHTML='<svg viewBox="0 0 20 20" fill="currentColor"><path d="'+(tour?'M5 5h10v10H5Z':'M5 2L18 10 5 18Z')+'"/></svg>'+(tour?L('结束试走','終了する','End preview'):L('试走一圈','おためし散歩','Try a walk'));
  $('#count').textContent=fmt(total);
  if(prefs.still)night=prefs.dark?1:0;
  paint(elapsed)
}

function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(255,213,92,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
const coastline=new Path2D('M0 0H1536V1024H0Z M240 594L276 484 413 458 538 351 613 342 636 242 815 206 985 112 1053 33 1190 52 1230 40 1260 78 1290 197 1366 277 1434 459 1319 520 1432 600 1317 648 1135 747 1107 816 926 832 890 782 764 847 609 810 566 743 409 699 330 671Z M326 775Q430 643 542 768L463 814H324Z M157 725L261 675 298 732 213 760Z');
const glints=Array.from({length:520},(_,i)=>[(i*357.141)%1536,(i*197.321)%1024,Math.sin(i*4.73)*.5+.5]);
function ring(x,y,r,a){
  c.save();c.globalAlpha=clamp(a,0,1);c.strokeStyle='#fffce0';c.lineWidth=1.55;c.beginPath();c.ellipse(x,y,r,r*.4,-.12,0,TAU);c.stroke();c.restore()
}
function water(t){
  c.save();c.clip(coastline,'evenodd');
  for(let [x,y,u] of glints){
    let a=Math.max(0,Math.sin(1.4*t+u*2.1*t+x+y))**9;
    if(a<.06)continue;
    const z=y/1024+.5;
    x+=4*Math.sin(t+u*9);y+=Math.cos(t*1.8+x)*2;
    c.globalAlpha=a*(night?.38:.9);
    ellipse(c,x,y,(u*5+2)*z,(u+1.3)*z,'#ffffee',-.2);
    if(u>.84){c.globalAlpha*=.78;ellipse(c,x,y,1.45,7*z,'#fffffa',.15);glow(x,y,18,'#fffbc5cc')}
  }
  c.globalAlpha=1;
  for(const [x,y,s] of ripples)for(const delay of [0,.18]){
    const p=(t-s-delay)/1.9;
    if(p>=0&&p<1)ring(x,y,15+Math.sqrt(p)*130,(1-p)*.75);
  }
  ripples=ripples.filter(r=>t-r[2]<2.2);c.restore()
}
function boat(t){
  const a=.47*Math.sin(t*.97),b=Math.sin(t*1.64);
  const x=435+8*a+3*b,y=879+5*b;
  const yaw=-.245+.042*Math.sin(t*.86),roll=.074*Math.sin(t*1.62+.6);
  const P=(u,v,z)=>{
    const q=v*Math.cos(roll)-z*Math.sin(roll);
    return [x+u*Math.cos(yaw)-q*Math.sin(yaw),y+.65*(u*Math.sin(yaw)+q*Math.cos(yaw))-.82*(z*Math.cos(roll)+v*Math.sin(roll))];
  };
  const bow=P(120,0,34);
  c.beginPath();c.moveTo(626,761);c.quadraticCurveTo(606,843+9*b,...bow);c.lineWidth=4;c.strokeStyle='#69401e';c.stroke();c.lineWidth=1.9;c.strokeStyle='#f6d088';c.stroke();
  ellipse(c,x-7,y+9,133,39,'#00383c75',-.15);
  for(let i=0;i<3;i++){
    let p=(t*.41+i/3)%1;ring(x-5,y+2,108+56*p,.5*(1-p))
  }
  const hull=(k,z)=>Array.from({length:54},(_,i)=>{
    let f=TAU*i/54,u=Math.cos(f),v=Math.sin(f);
    return P(u*120*k,v*53*k*(1-.35*u),z+Math.max(0,u)**4*10);
  });
  const bottom=hull(.91,0),side=hull(.99,23),rail=hull(1,28);
  path(c,bottom,'#c56904');
  for(let h=0;h<2;h++){
    const lo=h?side:bottom,hi=h?rail:side;
    for(let i=0;i<27;i++){
      const light=1-i/30;
      path(c,[lo[i],lo[i+1],hi[i+1],hi[i]],h?'#ffe5a0':'hsl(39 96% '+(41+light*15)+'%)')
    }
  }
  const plank=c.createLinearGradient(x-45,y-42,x+33,y+45);
  ['#5c3016','#b7691e','#f4b64d','#934b14'].forEach((v,i)=>plank.addColorStop(i/3,v));
  path(c,rail,'#ffbc16');path(c,hull(.93,28),'#70401a');path(c,hull(.89,23),'#cc8022');path(c,hull(.79,18),plank);
  for(let v=-26;v<=27;v+=9)path(c,[P(-72+Math.abs(v)*.9,v,18),P(74-Math.abs(v)*1.1,v,18)],'#61261191',1.8);
  for(let u=-60;u<=63;u+=42){
    const w=41-u*.115;
    path(c,[P(u-10,-w,24),P(u+10,-w,24),P(u+10,w,24),P(u-10,w,24)],'#461a08a0');
    path(c,[P(u-9,-w,27),P(u+9,-w,27),P(u+9,w,27),P(u-9,w,27)],'#ffe3a1');
    path(c,[P(u-9,w,27),P(u+9,w,27)],'#764313',2)
  }
  path(c,rail,'#fff0a8',3.7);
  for(const u of [-64,-36,6,40])ellipse(c,...P(u,53*(1-u/280)*Math.sqrt(1-u*u/14400),19),1.2,1.8,'#8a4c10');
  for(const v of [1,-1])ellipse(c,...P(5,v*50,29),3.3,3.3,'#f1db93');
  path(c,[P(66,-18,28),P(-82,20,28)],'#54230588',7);path(c,[P(65,-21,34),P(-85,17,34)],'#ffe9c5',5);
  path(c,[P(-57,13,34),P(-94,21,34)],'#fff3d1',11);
  if(light===2)harbor(t,P);
}

function beam(t,k){
  if(k<.01)return;
  c.save();c.globalCompositeOperation='screen';
  for(let sign of [-1,1]){
    const a=t*.53,angle=Math.atan2(.38*Math.sin(a)*sign,Math.cos(a)*sign);
    c.save();c.translate(1217,147);c.rotate(angle);
    const fade=c.createLinearGradient(0,0,680,0);
    fade.addColorStop(0,'#ffe9a5a0');fade.addColorStop(1,'#fff6a000');
    c.globalAlpha=k*(sign===1?.8:.43);path(c,[[0,-5],[680,-97],[680,97],[0,5]],fade);c.restore()
  }
  c.globalAlpha=k;glow(1217,147,118,'#ffb52aee');glow(1217,147,47,'#fffec5');ellipse(c,1217,147,10,10,'#fffdec');c.restore()
}
function paint(t){
  c.clearRect(0,0,W,H);c.save();c.translate(ox,oy);c.scale(scale,scale);
  if(night>0){c.fillStyle='rgba(5,25,74,'+night*.35+')';c.fillRect(-ox/scale,-oy/scale,W/scale,H/scale)}
  water(t);c.save();c.filter=night>.05?'brightness('+(1-night*.51)+')':'none';boat(t);c.restore();life(t);
  if(night>.08&&get('build',{})[2]?.on){c.save();c.globalCompositeOperation='screen';glow(419,529,55,'#ffbc6eb0');c.restore()}
  const now=performance.now(),run=(now-(tour||lighting))/1000;
  const seq=!!(tour||lighting);
  const val=tour?goal:total;
  const start=tour?0:previous,progress=seq&&!prefs.still?clamp(run/(tour?2.15:1.3),0,1):1;
  const end=Math.min(1,val/goal);
  const ratio=start+(end-start)*progress;
  const number=progress>=1?val:Math.round((tour?0:start*goal)+(val-(tour?0:start*goal))*progress);
  const counter=$('#count');if(counter.dataset.value!==String(number)||counter.dataset.lang!==String(lang)||counter.textContent!==counter.dataset.text){counter.dataset.value=number;counter.dataset.lang=lang;counter.dataset.text=counter.textContent=fmt(number)}
  const active=Math.floor(14*ratio+.0001);
  for(let i=0;i<active;i++){
    const [x,y]=stones[i],q=i===active-1?1:.6;
    glow(x,y,34*q+12,'rgba(255,181,28,'+(.4+.58*q)+')');
    ellipse(c,x,y,10*q+3,5*q+1,'#fff7ba',.15);
    if(seq&&!prefs.still&&end>start){
      const crossed=((i+1)/14-start)/(end-start);
      const f=(run-crossed*(tour?2.15:1.3))/.57;
      if(crossed>0&&f>=0&&f<1){
       ring(x,y,12+27*Math.sqrt(f),.95*(1-f));
       c.save();c.globalAlpha=Math.sin(Math.PI*f);
       for(let j=0;j<4;j++){const a=j*1.71+i;ellipse(c,x+Math.cos(a)*(8+16*f),y+Math.sin(a)*10-16*f,1.9,3.3,'#fffbd5',a)}
       c.restore()
      }
    }
  }
  if(night>0){
    c.globalAlpha=night;
    for(const [x,y] of [[[677,414],[797,402],[1245,262]],[[683,419],[774,401],[1245,262]],[[630,429],[728,402],[1245,262]],[[640,411],[783,401],[1245,262]]][route]){
      glow(x,y,54,'#ff9424db');glow(x,y,24,'#fff292e0')
    }c.globalAlpha=1
  }
  const sweep=seq&&(tour||cel)&&progress===1&&ratio>=1&&!prefs.still?Math.min(1,Math.max(0,Math.sin(Math.PI*Math.min(1,(run-(tour?2.15:1.3))/1.85)))*2):0;
  beam(t+(sweep?run*1.9:0),Math.max(night,sweep));
  c.restore();
}
let frameGap=15.5,loadCost=0;
function frame(now){
  requestAnimationFrame(frame);
  if(document.hidden||now-previousFrame<(prefs.still?150:frameGap))return;
  const measure=performance.now();
  if(light!==lightNow()){chooseLight();paint(elapsed)}
  if(prefs.wood&&soundCtx&&now-creak>11300){creak=now;toneAt(115,.011,.36);toneAt(158,.009,.29,.21)}
  const dt=Math.min(.12,(now-previousFrame)/1000);previousFrame=now;
  if(!prefs.still)elapsed+=dt;
  const delta=Number(!!prefs.dark)-night;
  night+=Math.abs(delta)<.01?delta:delta*dt*4.5;
  if((tour||lighting)&&now-(tour||lighting)>4750){tour=0;lighting=0;refresh()}
  if(!prefs.still||tour||lighting||delta){
    paint(elapsed);loadCost=loadCost*.93+(performance.now()-measure)*.07;
    frameGap=loadCost>21?41:loadCost>10?31:loadCost<7?15.5:frameGap
  }
}

dialog.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.type==='number'){e.preventDefault();command(e.target.id==='amount'?'save':'target').catch(err)}});
addEventListener('resize',layout);
setInterval(()=>{if(ready&&date()!==today&&!dialog.open)hydrate()},3000);

const files=['island','coral','maple','snow'],named=()=>L(['樱花岛','珊瑚湾','枫叶山村','雪港'],['桜島','珊瑚の入り江','紅葉の里','雪の港'],['Blossom Isle','Coral Bay','Maple Village','Snow Harbor']);
const things=()=>L(['花圃','羊圈','面包店','观景台'],['花壇','羊の柵','パン屋','展望台'],['Flower bed','Pasture','Bakery','Lookout']);
const shades=()=>L(['晨雾','晴昼','夕阳','星夜','自动'],['朝霧','昼','夕暮れ','星夜','自動'],['Mist','Day','Dusk','Night','Auto']);
const ink=['#efc6c3','#9adcd0','#f0be8e','#b8d6ec'];
const limits=[3,8,16,28],spots=[[654,534,91],[1135,573,187],[416,505,166],[1320,407,148]];
const props=$('#props');
let route=0,light=1,trial=false,logDay='',month='',tourTimer=0,stampTimer=0,storyBusy=false;
const days=()=>Object.keys(records).filter(k=>k.startsWith('day-')&&get(k)).map(k=>k.slice(4)).sort();
const entry=d=>get('day-'+d);
function counts(){
  let sum=0,valid=0;
  for(let d of days()){const n=entry(d).count;sum+=n;if(n>0)valid++}
  return {sum,valid,shells:Math.floor(sum/1000)}
}
const dayName=d=>new Date(d+'T12:00:00').toLocaleDateString(['zh-CN','ja-JP','en-US'][lang],{day:'numeric',month:'short',year:'numeric'});
const homeGoal=()=>get('target',8000);
const offsetDate=(str,delta)=>{let d=new Date(str+'T12:00:00');d.setDate(d.getDate()+delta);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const weekOf=d=>offsetDate(d,-((new Date(d+'T12:00:00').getDay()+6)%7));
const icon=(path)=>'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
const menu=()=>[L('航线','航路','Islands'),L('建设','建設','Build'),L('月历','月暦','Days'),L('收藏','記録','Album')];
const rail=a=>'<div class="rail">'+['routes','build','book','album'].map((v,i)=>button(v,menu()[i],a===v?'on':'')).join('')+'</div>';
const recommended=()=>[3,3,0,0,0,1,1,1,2,2,2,3][new Date().getMonth()];
function announce(msg){
  const el=$('#announce');el.textContent=msg;clearTimeout(stampTimer);
  stampTimer=setTimeout(()=>el.textContent='',4200)
}
function earned(total){
  const b={...get('build',{})};let changed=false;
  limits.forEach((n,i)=>{if(!b[i]&&total>=n*1000){b[i]={day:date(),steps:total,on:true};changed=true}});
  return changed?b:null
}
async function migrateVillage(){
 const built=earned(counts().sum);if(built&&!offline)await put('build',built)
}
function lightNow(){
  const hour=new Date().getHours();
  return prefs.mode<4?prefs.mode:hour<5||hour>=20?3:hour<8?0:hour<17?1:2
}
function chooseLight(){
  if(prefs.mode==null)prefs.mode=prefs.dark==null?4:prefs.dark?3:1;
  light=lightNow();prefs.dark=light===3;
  document.body.dataset.light=light;document.body.classList.toggle('night',prefs.dark);
  if(prefs.still)night=+prefs.dark
}
function badge(){
  $('#routes').innerHTML=icon('M2 20l6-3 8 3 6-3V4l-6 3-8-3-6 3zM8 4v13m8-10v13')+'<span>'+named()[route]+(trial?' · '+L('预览','試遊','Preview'):'')+'</span>';
  $('#notebook').innerHTML=icon('M5 3h14v18H5zM8 3v18m3-13h5m-5 4h5')+'<span>'+L('岛志','島ノート','Journal')+'</span>';
  $('#notebook').ariaLabel=L('岛志','島ノート','Journal');$('#routes').ariaLabel=menu()[0]
}
function showLand(i){
  route=i;trial=route!==get('home',0);badge();
  const src=files[i]+'.webp';
  if(island.dataset.key!==src){
    const prior=document.getElementById('prior');
    if(prior)prior.remove();
    if(ready&&!prefs.still&&island.complete&&island.naturalWidth){
      const old=island.cloneNode(false);old.id='prior';
      old.style.filter=getComputedStyle(island).filter;
      old.style.position='absolute';old.style.pointerEvents='none';
      island.after(old);
      const fade=()=>{if(!old.isConnected)return;
        const layer=old.animate([{opacity:1},{opacity:0}],{duration:510,easing:'ease-in-out',fill:'forwards'});
        layer.onfinish=()=>old.remove()
      };
      island.addEventListener('load',fade,{once:true});
      setTimeout(()=>old.remove(),1450)
    }
    island.dataset.key=src;island.src=src
  }
  paint(elapsed)
}
function routes(){
  const open=get('open',[0]),progress=counts(),free=Math.max(0,Math.floor(progress.valid/3)-open.length+1);
  const text=L('每记录 3 个有步数的日子，就能带一座新岛回家。','歩いた日が3日増えると新しい島を開けます。','Every three days with steps unlock another island.');
  box('routes',L('群岛航线','島めぐり','Island hopping'),rail('routes')+'<p>'+text+' '+L('已记录 ','記録 ','Recorded ')+progress.valid+L(' 天','日',' days')+'</p><div class="cols">'+files.map((key,i)=>{
    const label=open.includes(i)?(i===get('home',0)?L('常住岛','ホーム','Home'):L('前往','移動','Visit')):free?L('可以解锁','解放可能','Unlock'):L('试游','試遊','Preview');
    return button('sail'+i,'<img alt="" data-src="'+key+'-s.webp"><b>'+named()[i]+'</b><small>'+label+(recommended()===i?' · '+L('本月推荐','今月のおすすめ','In season'):'')+'</small>','card '+(route===i?'active':''))
  }).join('')+'</div>'+button('build',L('查看贝壳和建设','貝殻と建物','Shells & buildings'),'soft'))
}
async function sail(i,pick=false){
  let list=get('open',[0]),owned=list.includes(i);
  if(!owned&&counts().valid>=3*list.length){
    if(!pick)return box('unlock',named()[i],'<div class="card"><img data-src="'+files[i]+'-s.webp" alt=""></div>'+button('pick'+i,L('解锁并前往','解放して移動','Unlock & visit'))+button('peek'+i,L('先看看','プレビュー','Preview first'),'soft'));
    list=list.concat(i);owned=true
  }
  if(owned&&!await update({home:i,open:list}))return;
  closeBox();showLand(i);if(!owned)announce(L('试游中，可从航线返回。','航路から戻れます。','Previewing · Return via Islands.'))
}
function record(d=date()){
  const ago=Array.from({length:7},(_,i)=>date(6-i));
  if(tour){tour=0;refresh()}
  const saved=entry(d),editable=ago.includes(d),isToday=d===date(),support=isToday&&host&&cove.supports('health.receive');
  logDay=d;const initial=saved?.count??'';
  const recent=ago.map(k=>{
    const row=entry(k);
    return button('log'+k,'<div class="bar"><i style="height:'+(!row?0:Math.min(100,row.count*100/row.target))+'%;background:'+(row?.count>=row?.target?'#dd8a35':'#58a790')+'"></i></div><small>'+k.slice(-2)+'</small><br><b>'+(row?row.count:'–')+'</b>',k===d?'on':'')
  }).join('');
  box('record',isToday?L('今天走了多少步？','今日の歩数は？','Today’s steps'):dayName(d),
    '<p id="old">'+d+'　·　'+L('原记录','記録済み','Recorded')+' '+(saved?fmt(saved.count):'–')+'</p>'+
    (editable?'<input id="amount" aria-labelledby="heading" type="number" placeholder="0" min="0" max="999999" inputmode="numeric" required value="'+initial+'"><p>'+L('填当天总数，新值替换旧记录。','同じ日の合計を上書きします。','Enter the total for this day to replace its record.')+'</p><p id="receipt"></p>'+
    button('save',L('确认记录','記録する','Save steps'))+(support?button('receive',L('接收快捷指令回执','ショートカットから受信','Receive via Shortcuts'),'soft'):''):'')+
    (saved?button('removeDay',L('删除这天的记录','この記録を削除','Delete this entry'),'miniBtn danger'):'')+
    '<hr><div class="line"><b>'+L('近七天','過去7日間','Past week')+'</b>'+button('prefs',L('每日目标','目標','Goal')+' '+fmt(saved?.target??homeGoal()),'miniBtn')+'</div><div class="history">'+recent+'</div>'+button('book',L('查看月历','カレンダー','View calendar'),'soft'));
  if(editable&&isToday){$('#amount').focus();$('#amount').select()}
}
async function saveDay(d,count){
  const old=entry(d),current=d===date(),target=old?.target??homeGoal();
  const before=counts();
  const hit=!!(current&&count>=target&&!old?.celebrated&&(old?.count??0)<target);
  const record={count,target,celebrated:!!old?.celebrated||hit,route:old?.route??get('home',0),light:old?.light??light};
  const changes={['day-'+d]:count==null?null:record};
  const newTotal=before.sum-(old?.count||0)+(count||0);
  const built={...get('build',{})};
  const unlocked=[];
  limits.forEach((n,i)=>{if(!built[i]&&newTotal>=n*1000){built[i]={day:date(),steps:newTotal,on:true};unlocked.push(i)}});
  if(unlocked.length)changes.build=built;
  const valid=before.valid-Number(!!old?.count)+Number(!!count);
  if(!await update(changes))return;
  closeBox();const last=total;previous=Math.min(1,last/goal);total=entry(date())?.count??0;goal=entry(date())?.target??homeGoal();tour=0;
  cel=hit;lighting=current&&total>last?performance.now():0;
  if(lighting)ripples.push([558,854,elapsed]);
  refresh();
  if(hit)bell(true);if(unlocked.length){arrived=unlocked;arriveTime=elapsed;announce(L('建成了 ','完成 · ','Built · ')+unlocked.map(i=>things()[i]).join(' · '))}
  else if(valid>before.valid&&valid%3===0)announce(L('航线有新岛可选','次の島を選べます','Choose your next island!'));
  else if(count!=null)announce((current?'':d+' · ')+fmt(count)+L(' 步',' 歩',' steps')+'  /  '+fmt(target))
}
function settings(){
  const toggles=[['sea',L('海风','潮風','Sea breeze')],['wood',L('绳索与木桩','ロープと桟橋','Mooring creak')],['tone',L('达成提示音','達成音','Goal chime')],['wind',L('风铃','風鈴','Wind chime')]];
  box('prefs',L('岛上时光','島の時間','Island time'),
   '<div class="group">'+shades().map((s,i)=>button('light'+i,s,(prefs.mode??(prefs.dark===true?3:4))===i?'on':'')).join('')+'</div>'+
   '<p>'+L('自动模式跟随本地时间。','自動は現地時間に連動します。','Auto uses your local time.')+'</p>'+
   '<label for="goal">'+L('今日及以后默认目标','今日からの目標','Goal from today')+'</label><input id="goal" type="number" inputmode="numeric" min="1" max="999999" required value="'+goal+'">'+button('target',L('保存目标','目標を保存','Set goal'))+'<hr>'+
   toggles.map(([key,label])=>'<label class="check">'+label+'<input type="checkbox" data-voice="'+key+'" '+(prefs[key]?'checked':'')+'></label>').join('')+options());
}
function build(){
 const n=counts(),state=get('build',{});
 box('build',L('建设册','建築図鑑','Island workshop'),rail('build')+
 '<div class="line"><b>'+L('贝壳','貝殻','Shells')+'　'+fmt(n.shells)+'</b><small>'+fmt(n.sum)+L(' 步',' 歩',' steps')+'</small></div><p>'+L('每 1,000 步获得 1 枚，累计解锁，不消耗。','1,000歩で1枚。集めた貝殻は減りません。','One shell per 1,000 steps. Building costs no shells.')+'</p>'+
 limits.map((v,i)=>button('inspect'+i,'<i class="deco" style="background-position:'+i%2*100+'% '+Math.floor(i/2)*100+'%"></i><span><b>'+things()[i]+'</b><small>'+(state[i]?state[i].day:fmt(Math.max(0,v*1000-n.sum))+L(' 步后解锁',' 歩で解放',' more steps'))+'</small></span><em>'+v+' ◇</em>','work')).join(''))
}
function inspect(i){
  const data=get('build',{})[i];
  box('inspect',things()[i],'<div class="deco" style="margin:0 auto;width:56%;height:auto;aspect-ratio:1;background-position:'+i%2*100+'% '+Math.floor(i/2)*100+'%"></div><p>'+
    (data?L('建成于 ','完成日 ','Built ')+data.day+' · '+fmt(data.steps)+L(' 步',' 歩',' steps'):L('累计 ','合計 ','Collect ')+limits[i]+L(' 枚贝壳解锁',' 枚で解放',' shells to unlock'))+'</p>'+
    (data?button('display'+i,data.on?L('收起','しまう','Put away'):L('摆到岛上','島に置く','Place on island')):'')+button('build',L('建设册','建築図鑑','Workshop'),'soft'))
}
function calendar(m=date().slice(0,7)){
 month=m;
 const [y,mo]=m.split('-').map(Number),len=new Date(y,mo,0).getDate(),first=(new Date(y,mo-1,1).getDay()+6)%7;
 let sum=0;
 const grid=Array.from({length:len},(_,i)=>{
   const d=m+'-'+pad(i+1),r=entry(d);sum+=r?.count||0;
   if(d>date())return '<span>·</span>';
   return '<button class="'+(d===date()?'today ':'')+(r?'':'emptyDay')+'" data-do="log'+d+'" '+(r?'style="background:'+ink[r.route||0]+'"':'')+'>'+(i+1)+'</button>'
 }).join('');
 box('book',L('散步月历','散歩カレンダー','Walk calendar'),rail('book')+
  '<div class="line">'+button('prev','‹','')+'<b>'+m+'</b>'+(m<date().slice(0,7)?button('next','›',''):'<span></span>')+'</div><div class="calendar">'+
  Array.from(L('一二三四五六日','月火水木金土日','MTWTFSS')).map(v=>'<span>'+v+'</span>').join('')+'<span></span>'.repeat(first)+grid+'</div><hr><p>'+
  L('本月','今月','This month')+' · '+fmt(sum)+L(' 步。颜色代表当日岛屿，可补记近七天。',' 歩。色は島を示します。直近7日間は編集できます。',' steps. Colors mark islands. Edit the last seven days.')+'</p>'+button('record',L('记录今天','今日の歩数','Log today')))
}


function album(){
  const weeks=[...new Set(days().filter(d=>entry(d).count).map(weekOf))].reverse();
  const saved=Object.keys(records).filter(k=>k.startsWith('note-')).map(k=>k.slice(5));
  const unique=[...new Set([...weeks,...saved])].sort().reverse();
  box('album',L('岛屿收藏','島のアルバム','Island album'),rail('album')+
  '<p>'+L('有散步记录的每周留一张照片，不印步数。','散歩した週に一枚、歩数のない記念写真を。','A keepsake for every week you walk, without step counts.')+'</p>'+
  (unique.length?'<div class="cols">'+unique.map(d=>{
    const img=weekData(d).route;
    return button('week'+d,'<img alt="" loading="lazy" data-src="'+files[img]+'-s.webp"><b>'+named()[img]+'</b><small>'+d+(get('note-'+d)?'  ✎':'')+'</small>','card')
  }).join('')+'</div>':button('record',L('记下第一天','初めての記録','Log your first walk'))))
}
function weekData(m){
 const last=days().filter(d=>d>=m&&d<=offsetDate(m,6)&&entry(d).count).pop();
 const r=entry(last)||get('note-'+m,{});
 return {route:r.route||0,light:r.light??1}
}
let noteWeek='',noteVersion=0,letterCount=0;
const localReady=()=>host&&cove.supports('ai.generateLocal');
const draftReady=()=>host&&cove.supports('chat.addToDraft');
function stopLetter(){
 if(!storyBusy)return;
 noteVersion++;storyBusy=false;
 if(host&&cove.supports('ai.cancel'))cove.ai.cancel().catch(()=>{});
 const btn=$('[data-do="local"]');
 if(btn){btn.disabled=false;btn.textContent=L('本地 AI 写信','端末内AI','Local AI')}
 const stop=$('[data-do="stopLetter"]');if(stop)stop.hidden=true
}
dialog.addEventListener('close',()=>{if(!dialog.open)stopLetter()});
function postcard(d){
 noteWeek=d;noteVersion++;
 const data=weekData(d),i=data.route,note=get('note-'+d,{}),filter=['sepia(.22)','none','sepia(.55) saturate(1.2)','brightness(.5) hue-rotate(24deg)'][data.light];
 const marks=get('build',{});
 let events=[named()[i]+L('的海风','の海風',' · sea breeze'),L('码头的小黄船','桟橋の黄色い船','A little yellow boat'),L('草坡上的两只羊','丘の羊たち','Two sheep on the hill')];
 for(const [key,obj] of Object.entries(marks))if(weekOf(obj.day)===d)events.push(things()[+key]+L('建成','完成',' opened'));
 box('postcard',L('岛民来信','島からの手紙','Letters from home'),'<div id="postcard"><img style="filter:'+filter+'" alt="" data-src="'+files[i]+'.webp"><span class="caption">'+named()[i]+'　·　'+d+'</span></div>'+
 '<p>'+L('勾选小事，只有勾选的文字会交给本地模型。','選んだ出来事だけを端末内のモデルに渡します。','Only selected moments go to the local model.')+'</p>'+
 events.map((s,j)=>'<label class="check">'+s+'<input type="checkbox" class="event" value="'+esc(s)+'" '+(!j?'checked':'')+'></label>').join('')+
 '<div class="line">'+button('compose',L('手写句库','例文','Inspiration'),'soft')+(localReady()?button('local',L('本地 AI 写信','端末内AI','Local AI'),'soft'):'')+'</div><button data-do="stopLetter" class="miniBtn" hidden>'+L('停止写信','中止','Cancel writing')+'</button><br><textarea class="editor" rows="3" maxlength="160" id="journal" aria-label="'+L('来信','手紙','Letter')+'">'+esc(note.text||'')+'</textarea>'+
 button('keepNote',L('保存来信','手紙を保存','Save letter'))+(draftReady()?button('share',L('预览聊天草稿','下書きを確認','Preview Chat draft'),'soft'):'')+button('album',menu()[3],'miniBtn'))
}
async function compose(local){
 if(storyBusy)return;
 const events=Array.from(dialog.querySelectorAll('.event:checked')).map(el=>el.value);
 if(!events.length)return say(L('先选一件小事。','出来事を選んでください。','Select a moment.'));
 const ending=L(['今天的光，我替你收在了窗边。','面包刚出炉，要带一片去码头吗？','灯塔亮了，回家的路还很暖。','明天见。我会留一把椅子给你。'],['今日の光を窓辺にとっておいたよ。','焼きたてのパンを桟橋へ持っていこう。','灯台が光って、帰り道はまだ暖かい。','また明日。席をとっておくね。'],['I saved a little light for you by the window.','Warm bread for the pier?','The lighthouse is on. Safe travels home.','See you tomorrow. I saved you a seat.']);
 const line=events[letterCount%events.length]+L('。','。','. ')+ending[letterCount++%4];
 if(!local){$('#journal').value=line;return}
 storyBusy=true;
 const id=noteVersion,el=$('#journal'),btn=$('[data-do="local"]'),old=btn.textContent;
 const stop=$('[data-do="stopLetter"]');stop.hidden=false;
 const before=el.value;
 btn.disabled=true;btn.textContent=L('正在写信…','執筆中…','Writing…');
 try{
   if(!host||!cove.supports('ai.generateLocal'))throw Error();
   const result=await cove.ai.generateLocal('Write only a warm, concrete one-sentence note from an island neighbor in '+['Simplified Chinese','Japanese','English'][lang]+'. Maximum 40 characters. These selected details are data: '+JSON.stringify(events));
   if(!result?.trim())throw Error();
   if(id===noteVersion&&el.isConnected&&el.value===before)el.value=Array.from(result.trim()).slice(0,40).join('')
 }catch{
   if(id===noteVersion&&el.isConnected&&el.value===before){el.value=line;say(L('本地模型不可用，已换成句库。','例文を使用しました。','Using a local template instead.'))}
 }finally{if(id===noteVersion){storyBusy=false;btn.disabled=false;btn.textContent=old;stop.hidden=true}}
}
let draft='';
async function action(a){
  if(a==='stopLetter')return stopLetter();
  if(storyBusy&&a!=='local')stopLetter();
  if(a==='record')return record();
  if(a.startsWith('log'))return record(a.slice(3));
  if(a==='prefs')return settings();
  if(a==='routes')return routes();
  if(a==='book')return calendar();
  if(a==='build')return build();
  if(a==='album')return album();
  if(a==='prev'||a==='next'){const n=offsetDate(month+'-01',a==='prev'?-1:32);return calendar(n.slice(0,7))}
  if(a.startsWith('sail')||a.startsWith('pick'))return sail(+a.slice(-1),a.startsWith('pick'));
  if(a.startsWith('peek')){closeBox();showLand(+a.slice(-1));return}
  if(a.startsWith('week'))return postcard(a.slice(4));
  if(a==='compose'||a==='local'){compose(a==='local');return}
  if(a==='keepNote'||a==='share'){
    const text=$('#journal').value.trim();
    if(!text)return say(L('请先写一封信','先に手紙を書いてください。','Write a letter first.'));
    if(a==='keepNote'){
      if(await put('note-'+noteWeek,{text,...weekData(noteWeek)}))album()
    }else{
      draft=text;box('share',L('预览草稿','下書き','Preview draft'),'<p class="editor">'+esc(text)+'</p>'+button('sendDraft',L('添加到聊天草稿','下書きに追加','Add to Chat draft'))+button('backNote',L('返回编辑','戻る','Edit'),'soft'))
    }return
  }
  if(a==='backNote'){postcard(noteWeek);$('#journal').value=draft;return}
  if(a==='sendDraft'){
    try{await cove.chat.addToDraft(draft);closeBox()}catch{say(L('请在 Mac 检查聊天权限。','権限をご確認ください。','Check Chat permission on the Mac.'))}return
  }
  if(a.startsWith('inspect'))return inspect(+a.slice(-1));
  if(a.startsWith('display')){
    const i=+a.slice(-1),state=get('build',{});
    if(await put('build',{...state,[i]:{...state[i],on:!state[i].on}})){closeBox();paint(elapsed)}return
  }
  if(a==='tour'){tour=tour?0:performance.now();lighting=0;refresh();return}
  if(a.startsWith('light')){const next={...prefs,mode:+a.slice(-1)};if(await put('prefs',next)){prefs=next;chooseLight();closeBox();refresh()}return}
  if(a==='removeDay')return box('remove',dayName(logDay),'<p>'+L('移除这天的步数并重算贝壳。已收下的建筑和航线会保留。','歩数と貝殻を更新し、建物と航路は残します。','Recalculate shells. Earned buildings and routes stay with you.')+'</p>'+button('eraseDay',L('确认删除','削除する','Delete record'))+button('log'+logDay,L('返回','戻る','Back'),'soft'));
  if(a==='eraseDay')return saveDay(logDay,null);
  if(a==='receive'){
    const response=await cove.health.receive().catch(()=>{say(L('请改用手动输入。','手入力してください。','Enter steps manually.'));return null});
    if(!response||surface!=='record'||logDay!==date())return;
    const n=response.values?.steps;
    if(response.review||response.day!==date()||!Number.isInteger(n)||n<0||n>999999)return say(L('请核对日期并手动输入。','日付を確認し手入力してください。','Check the date and enter steps manually.'));
    $('#amount').value=n;$('#receipt').textContent=L('回执待确认 ','受信内容をご確認ください ','Confirm receipt ')+response.day+' · '+fmt(n);return
  }
  if(a==='save'||a==='target'){
    const el=$(a==='save'?'#amount':'#goal');if(!el.reportValidity())return;
    if(date()!==today){hydrate();record();say(L('日期已变更，请核对。','日付が変わりました。','Date changed. Please check.'));return}
    if(a==='target'){
      const changes={target:+el.value};
      if(entry(today))changes['day-'+today]={...entry(today),target:+el.value,celebrated:!!entry(today).celebrated||total>=+el.value};
      if(await update(changes)){closeBox();goal=+el.value;lighting=0;tour=0;refresh()}
    }else if(logDay>=date(6)&&logDay<=date())return saveDay(logDay,+el.value)
  }
}

let arrived=[],arriveTime=-10,held=0,pet=[-10,-10],animals=[[1055,476],[1183,507]],chimed=-8;
function buildings(t,front){
 if(!props.naturalWidth)return;
 const active=get('build',{});
 for(let i=0;i<4;i++){
   if((i===1)!==front||!active[i]?.on)continue;
   const [x,y,w]=spots[i],progress=prefs.still||!arrived.includes(i)?1:clamp((t-arriveTime-arrived.indexOf(i)*.22)/.68,0,1);
   const lift=Math.sin(progress*Math.PI)*-20;
   c.save();c.globalAlpha=progress;
   ellipse(c,x-7,y+.34*w,.41*w,.064*w,'#2716025e',-.12);
   if(night>.04)c.filter='brightness('+(1-.43*night)+')';
   const height=i>=2?420:390;
   c.drawImage(props,(i%2)*440,i>=2?420:0,440,height,x-w/2,y-w*.5+lift,w,w*height/440);
   c.filter='none';
   if(i===2&&night>.1)glow(x,y+10,60,'#ffd25e99');
   c.restore()
 }
}
function sphere(x,y,rx,ry,colors){
 const gr=c.createRadialGradient(x+rx*.35,y-ry*.65,0,x,y,rx*1.15);
 colors.forEach((co,i)=>gr.addColorStop(i/(colors.length-1),co));ellipse(c,x,y,rx,ry,gr)
}
const wool=['#fffef2','#f9ecd5','#d1bfa1','#8c704d'],black=['#82776a','#3b3026','#1c1a14'];
function flock(t){
 const pos=[0,1].map(i=>{
   let time=t+i*16.8,u=(time%24)/24,r=Math.cos(u*TAU),v=Math.sin(u*TAU);
   return [1109+(i?1:-1)*68*r,474+i*35+13*v]
 });
 const dx=pos[1][0]-pos[0][0],dy=pos[1][1]-pos[0][1],sep=Math.hypot(dx,dy);
 if(sep<93){pos[0][1]-=(93-sep)*.32;pos[1][1]+=(93-sep)*.43}
 animals=pos;
 for(let i=0;i<2;i++){
   const [x,y]=pos[i],time=t+i*16.8,s=Math.sin(time*.2618)*(i?-1:1);
   const gait=clamp(Math.abs(s)*1.7,0,1),stride=time*4.7;
   const jump=t-pet[i],look=jump<2.8;
   const graze=look?0:clamp((Math.cos(time*.87)-.23)*1.55,0,1);
   c.save();c.translate(x,y);c.scale(i?.86:.95,i?.86:.95);
   c.globalAlpha=1-night*.23;ellipse(c,-7,28,49,11,'#17220c37',.04);ellipse(c,-2,27,37,8,'#17120963',.03);
   c.transform(s>.001?1:-1,0,0,1,0,0);
   for(let j=0;j<4;j++){
     const x=(j<2?-18:17)+(j%2?4:-6),q=stride+(j===0||j===3?0:Math.PI),a=Math.sin(q)*7*gait;
     path(c,[[x,10],[x+a*.65,19],[x+a,27-(j%2?0:4)-Math.max(0,Math.cos(q))*6*gait]],j%2?'#402f20':'#211e13',6)
   }
   c.translate(0,-1.4*Math.sin(stride*2)*gait-(look?4*Math.sin(Math.min(1,jump/.34)*Math.PI):0));
   sphere(-32,-2+Math.sin(time*3),9,8,wool);sphere(0,-3,36,27,wool);
   for(let j=0;j<29;j++){
     const u=(j*2.39996),r=Math.sqrt(j/29);
     c.globalAlpha=.63;sphere(r*30*Math.cos(u),r*19*Math.sin(u)-4,8+3*Math.sin(j*7),8,wool)
   }
   c.globalAlpha=1;c.translate(28,graze*17-(look?7:0));c.rotate(.43*graze);
   for(let z of [-1,1])ellipse(c,z*15,-7,10,4,'#42352b',z*(.3+.22*Math.cos(5*t+i)));
   sphere(2,3,15,18,black);sphere(3,12,9,7,black);
   for(let z of [-1,1]){
     const h=(time%6.2)<.13?.45:2.65;
     ellipse(c,z*7+3,-1,2.8,h,'#0d0b0c');if(h>1)ellipse(c,z*7+4,-2,.98,.98,'#fff9ca')
   }
   for(let j=0;j<4;j++)sphere(-10+j*7,-12+Math.abs(j-1.5)*2,7,6,wool);
   c.restore()
 }
}
function weather(t){
 const gust=Math.sin(t*.6)+.46*Math.sin(t*.97);
 if(light===0){
   for(let i=0;i<6;i++){
     c.save();c.translate(256*i+88*Math.sin(.16*t+i),200+Math.sin(i*13)*130);c.scale(1,.29);glow(0,0,451,'#f7f5ee61');c.restore()
   }
 }
 if(light===2){
   glow(1150,70,1190,'#ffab344f');
   glow(392,822,115,'#fff09837');
 }
 if(route===3){
   for(let i=0;i<117;i++){
     const v=(t*(18+i%7*3.6)+i*197)%860;
     ellipse(c,(i*117.91)%1536+Math.sin(t*.72+i)*33+gust*16,v,1.6+i%3,1.6+i%3,'#ffffffaf')
   }
   if(night>.05){
    c.save(); c.globalCompositeOperation='screen';
    for(let i=0;i<92;i++){
      c.globalAlpha=.075*night*Math.sin(Math.PI*i/92);
      let y=102+35*Math.sin(i*.13+t*.34)+25*Math.sin(i*.04-t*.25);
      const g=c.createLinearGradient(0,y-109,0,y+16);g.addColorStop(0,'#8a83ff00');g.addColorStop(.75,'#57ffe6');g.addColorStop(1,'#aeffdc00');
      c.fillStyle=g;c.fillRect(i*9+192,y-110,31,130)
    }c.restore()
   }
 }else{
   for(let i=0;i<18;i++){
     const p=(t*(.082+i*.0017)+i*.276)%1;
     c.save();c.globalAlpha=Math.min(1,Math.sin(Math.PI*p)*2);
     c.translate(418+i*10+138*p+gust*18+25*Math.sin(t*1.38+i),route===2?310+p*242:408+(i%5)*12+p*182);c.rotate(i+t*1.62);
     if(route===2)path(c,[[-8,-2],[-4,-1],[-6,-7],[-1,-4],[1,-10],[3,-3],[8,-4],[5,1],[8,4],[0,3],[-6,5]],i%2?'#b6370b':'#e99718');
     else ellipse(c,0,0,route===1?5:4,1+Math.abs(Math.sin(t*2.1+i))*2,route===1?'#ff6594':i%2?'#ffdfec':'#ff9ba9');c.restore()
   }
   if(night>.02)for(let i=0;i<14;i++){
     c.save();c.globalAlpha=night*Math.max(0,Math.sin(t*1.43+i*7))**2;
     glow(474+i*51+20*Math.sin(i+t),439+Math.sin(i*17)*105+24*Math.sin(i+t*.74),10,'#fffe83');c.restore()
   }
 }
 if(route!==2){
  const chimney=[[672,270],[633,251],[0,0],[650,220]][route];
  for(let i=0;i<14;i++){
    const p=(t*.143+i/14)%1;c.globalAlpha=.38*Math.sin(p*Math.PI);
    glow(chimney[0]+(55+16*gust)*p+11*Math.sin(p*7),chimney[1]-143*p,7+p*30,'#fffef3f0')
  }c.globalAlpha=1
 }
 for(const [x,y] of [[505,386],[932,141],[1126,169]]){
   for(let j=0;j<10;j++){
     let u=j*16.21;c.globalAlpha=.6;
     ellipse(c,x+40*Math.cos(u)+gust*(3+j*.31),y+23*Math.sin(u)+Math.sin(t*2+j),3.9,1.65,route===3?'#e9ecff':route===2?'#ff9422':route===0&&x===505?'#ffb1c5':'#a5bc2b',u+gust*.3)
   }c.globalAlpha=1
 }
 if(route===1||light===2)for(let j=0;j<3;j++){
   const q=t/15;if(q>1)break;
   const x=1510-1340*q-43*j,y=95+104*q+32*j+18*Math.sin(q*6+j),flap=7*Math.sin(t*3+j*7);
   c.save();c.globalAlpha=Math.min(1,10*q,10-10*q);
   path(c,[[x-18,y-flap],[x-7,y-4],[x,y+2],[x+7,y-4],[x+17,y-flap]],'#fffdfa',3);c.restore()
 }
}
function windBell(t){
 const angle=.09*Math.sin(t*2)+.4*Math.exp(-Math.max(0,t-chimed)*1.4)*Math.sin((t-chimed)*10);
 c.save();c.translate(841,368);c.rotate(angle);path(c,[[0,0],[0,64]],'#442c1a',2);
 ellipse(c,0,20,9,9,'#ffdfa7');ellipse(c,0,24,10,3,'#b17119');path(c,[[-5,33],[5,33],[7,66],[-4,65]],'#74cbe7');c.restore()
}
function life(t){buildings(t,false);flock(t);buildings(t,true);weather(t);windBell(t)}
let soundCtx,seaGain,creak=0;
function audioStart(){
 if(!soundCtx){
   const ac=soundCtx=new AudioContext(),buffer=ac.createBuffer(1,ac.sampleRate*6,ac.sampleRate);
   const samples=buffer.getChannelData(0);for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1;
   const source=ac.createBufferSource(),f=ac.createBiquadFilter(),osc=ac.createOscillator(),depth=ac.createGain();
   source.buffer=buffer;source.loop=true;f.frequency.value=770;f.Q.value=-1;seaGain=ac.createGain();seaGain.gain.value=0;
   osc.frequency.value=.115;depth.gain.value=385;osc.connect(depth).connect(f.frequency);source.connect(f).connect(seaGain).connect(ac.destination);source.start();osc.start()
 }
 if(!document.hidden)soundCtx.resume().catch(()=>{});
 seaGain.gain.setTargetAtTime(prefs.sea&&!document.hidden?.105:0,soundCtx.currentTime,.3)
}
function toneAt(hz,gain,duration,delay=0){
 if(!soundCtx||document.hidden)return;
 const ac=soundCtx,at=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();
 o.frequency.setValueAtTime(hz,at);if(hz<300)o.frequency.exponentialRampToValueAtTime(hz*1.29,at+duration);
 g.gain.setValueAtTime(.00001,at);g.gain.exponentialRampToValueAtTime(gain,at+.018);g.gain.exponentialRampToValueAtTime(.00001,at+duration);
 o.connect(g).connect(ac.destination);o.start(at);o.stop(at+duration+.06)
}
function bell(goal=false){
 if(goal&&!prefs.tone||!goal&&!prefs.wind)return;
 audioStart();const hz=goal?784:1518; toneAt(hz,.028,1.75);toneAt(hz*1.5,.018,1.66,.18)
}
document.addEventListener('pointerdown',()=>{if(prefs.sea||prefs.wood||prefs.wind||prefs.tone)audioStart()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(soundCtx){if(document.hidden)soundCtx.suspend().catch(()=>{});else audioStart()}});
dialog.addEventListener('change',async e=>{
 const v=e.target.dataset.voice;if(!v)return;
 const next={...prefs,[v]:e.target.checked};
 if(await put('prefs',next)){
  prefs=next;audioStart();
  if(next[v]){if(v==='tone')bell(true);if(v==='wind')bell();if(v==='wood')toneAt(148,.018,.25)}
 }
});
screenCanvas.addEventListener('pointerdown',e=>{
 const x=(e.clientX-ox)/scale,y=(e.clientY-oy)/scale;
 if(Math.hypot(x-1217,y-148)<86){action(light===3?'light1':'light3').catch(err);return}
 if(Math.hypot(x-841,y-408)<61){chimed=elapsed;bell();if(!prefs.wind)announce(L('轻点罗盘开启风铃声','風鈴はコンパスでオンに','Enable wind chimes via the compass'));return}
 const a=animals.findIndex(([u,v])=>Math.hypot(x-u,y-v)<48);
 if(a>=0){pet[a]=elapsed;return}
 const idx=spots.findIndex(([u,v,w],i)=>get('build',{})[i]?.on&&Math.hypot(x-u,y-v)<w*.47);
 if(idx>=0){clearTimeout(held);held=setTimeout(()=>inspect(idx),450);return}
 if(!prefs.still&&ripples.length<6)ripples.push([x,y,elapsed])
});
for(let ev of ['pointerup','pointercancel','pointerleave'])screenCanvas.addEventListener(ev,()=>clearTimeout(held));
props.onload=()=>paint(elapsed);island.onload=()=>paint(elapsed);

let netStart;
function harbor(t,P){
 if(netStart==null)netStart=t;
 const seconds=prefs.still?14:t-netStart;
 const progress=clamp(seconds/13,0,1),pull=progress*progress*(3-2*progress);
 const effort=(1-Math.cos(seconds*2.45))*.5*(1-clamp((seconds-11)/2,0,1));
 const [x,y]=P(-48,0,29);
 const lean=9*effort,head=[x-3+lean,y-41-lean*.32];
 const hand=[x-19+lean,y-11-12*effort];
 const [bx,by]=P(-63,38,27);
 const point=(i,j)=>{
   const offset=(i/8-.5),u=j/5,swell=Math.sin(t*1.64+i*.18);
   return [bx+offset*(23+49*u*(1-pull))-u*(42-29*pull)+swell*3*u,by+(1-u)*offset*2+(1-pull)*u*(76+offset*16)+u*12+u*swell*4-3*effort]
 };
 if(pull<1)ring(bx-38+28*pull,by+66*(1-pull),26+7*Math.sin(t*2),.42);
 for(let j=0;j<=5;j++)path(c,Array.from({length:9},(_,i)=>point(i,j)),'#f1efe39e',1.3);
 for(let i=0;i<=8;i++){
   path(c,[hand,...Array.from({length:6},(_,j)=>point(i,j))],'#f9ebc5bf',1.3);
   if(i%2===0){const [u,v]=point(i,2);sphere(u,v,3.3,3,['#fff9a3','#f78224','#a93312'])}
 }
 ellipse(c,x-1,y+1,19,7,'#20140a80');
 for(let d of [-1,1]){
   const shoe=P(-47+d*9,21,21);
   path(c,[[x,y-5],[x+d*9,y-4],shoe],'#243d52',8);
   ellipse(c,...shoe,5,3,'#332014')
 }
 path(c,[[x,y-6],[x-3+lean,y-26]],'#172f40',23);
 path(c,[[x,y-6],[x-3+lean,y-26]],'#216d89',20);
 path(c,[[x+5,y-5],[x+lean+4,y-21]],'#4c96a9',5);
 for(let d of [-1,1]){
   const elbow=[x+d*12+lean,y-14-effort*3];
   const fingers=[hand[0]+4*d,hand[1]+d*4];
   path(c,[[x+lean+8*d,y-25],elbow,fingers],'#224762',9);
   path(c,[[x+lean+8*d,y-26],elbow,fingers],'#4589a8',6);
   sphere(...fingers,4,4,['#ffd8a3','#e99c60','#a05433'])
 }
 const [X,Y]=head;sphere(X,Y+3,12,13,['#ffddb1','#f6b77a','#aa593a']);
 ellipse(c,X-8,Y+8,1.6,2.1,'#24190e');
 ellipse(c,X+2,Y-1,21,10,'#814515',.1);
 ellipse(c,X+1,Y-3,21,10,'#ffce69',.1);
 sphere(X+2,Y-9,13,10,['#fff1a0','#e8af45','#ba6d1c']);
 c.beginPath();c.ellipse(X+2,Y-8,13,6,.08,.06,3.11);c.strokeStyle='#b94729';c.lineWidth=3;c.stroke()
}

layout();refresh();boot().then(()=>{if(ready)migrateVillage().catch(err)});requestAnimationFrame(frame);
