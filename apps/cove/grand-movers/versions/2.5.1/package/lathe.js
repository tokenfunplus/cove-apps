(()=>{
'use strict';
const {t}=Words,M=Motor,A=Studio,N=M.N,$=id=>document.getElementById(id);
const two=Math.PI*2,angle=i=>two*i/N,slot=(x,y)=>(Math.round(Math.atan2(y,x)*N/two)+N)%N;
const raw=s=>Array.from(s,x=>parseInt(x,36));
const pack=q=>q.map(v=>Math.round(v).toString(36)).join('');
const stamp=f=>pack([...Array.from({length:N},(_,i)=>f(angle(i),i)),10,10]);
const forms=[
 M.plain,stamp(a=>18/Math.max(Math.abs(Math.sin(a)),Math.abs(Math.cos(a)))),
 stamp((a,i)=>i%2?15:26),stamp(a=>20+6*Math.cos(3*a)),stamp(a=>19+7*Math.cos(2*a)),M.plain.slice(0,N)+'fe'
];
function point(e,canvas,w,h){
 const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height];
}
function pathStroke(c,w,h){
 c.fillStyle='#204643';c.fillRect(0,0,w,h);
 for(let i=12;i<w;i+=20)for(let j=10;j<h;j+=20)A.oval(c,i,j,1.4,1.4,'#fff2c04d');
}
function wheelshop({car,index,saved,modal,actions,btn,close,apply,reduce}){
 const draft=structuredClone(car);
 let w=draft.w,current=index,tool=0,held=null,last,chosen=0,spin=true;
 const body=()=>'<div class="wheelStrip"><button id="less" aria-label="'+t('fewer')+'">−</button><div id="hubs"></div><button id="more" aria-label="'+t('more')+'">＋</button></div>'+
 '<canvas id="lathe" width="540" height="260" tabindex="0" aria-label="'+t('formHint')+' '+t('formKeys')+'"></canvas>'+
 '<div class="slim" id="formHint" role="status"></div><div id="forms">'+forms.map((_,i)=>'<button data-form="'+i+'" title="'+t('form'+i)+'" aria-label="'+t('form'+i)+'"><canvas width="72" height="72"></canvas></button>').join('')+'</div>'+
 '<div class="row pack">'+btn('pin')+btn('copyAll')+btn('shelf')+'</div>'+
 '<label for="toolRadius" class="toollabel">'+t('radius')+' <output id="radiusText"></output><input type="range" min="13" max="34" id="toolRadius"></label>'+
 actions(btn('undoCast',t('cancel')),btn('fit',t('fit'),'green'));
 modal(t('forge'),body(),'point');
 const canvas=$('lathe'),r=73;
 const dial=()=>w[current][3]||M.plain;
 function rim(s){
  if(s===M.plain)w[current].length=3;
  else w[current][3]=s;
 }
 function draw(tick){
  if(!canvas.isConnected)return;
  const c=A.setup(canvas,540,260),s=dial(),q=raw(s),offset=[q[N]-10,q[N+1]-10];
  pathStroke(c,540,260);
  const u=151,v=130,x=u+offset[0]*r/20,y=v+offset[1]*r/20;
  A.shadow(c,u,v+21,133,103);
  c.lineWidth=2;c.strokeStyle='#ffe39461';c.setLineDash([5,6]);
  for(const k of [.5,1,1.5]){c.beginPath();c.arc(u,v,r*k,0,two);c.stroke()}
  c.setLineDash([]);
  c.save();c.translate(x,y);A.tyre(c,[0,0,r,s],draft.tyre);c.restore();
  for(let i=0;i<N;i++){
   const a=u+Math.cos(angle(i))*r*q[i]/20,b=v+Math.sin(angle(i))*r*q[i]/20;
   A.oval(c,a,b,6.8,6.8,'#422414');
   A.oval(c,a,b,5,5,chosen===i&&tool===0?'#fff':'#f3b74f');
  }
  A.oval(c,x,y,9,9,tool?'#fff':'#f8b24b');
  A.oval(c,x,y,4,4,'#4c2a1b');A.line(c,299,16,299,244,'#102c2b',4);
  const a=tick*.16,points=M.profile([0,0,51,s])?.points;
  const h=points?Math.max(...points.map(([a0,b0])=>Math.sin(a)*a0+Math.cos(a)*b0)):51;
  c.drawImage(A.images.wood,301,202,239,58);
  A.line(c,302,202,540,202,'#e0b079',5);A.shadow(c,418,204,89,9);
  c.save();c.translate(418,200-h);c.rotate(a);A.tyre(c,[0,0,51,s],draft.tyre);c.restore();
  A.line(c,418,200-h,418,52,'#492c19',9);A.line(c,418,200-h,418,52,'#d5903f',5);
  A.oval(c,418,200-h,8,8,'#f7ce75');A.oval(c,418,200-h,4,4,'#653118');
  c.textAlign='center';c.font='bold 20px system-ui';c.fillStyle='#ffe4b6';c.fillText(t('spin'),416,31);c.fillText('× '+w.length,416,240);
 }
 let tick=0,next=0;
 function frame(now){
  if(!canvas.isConnected)return;
  if(now>=next&&!document.hidden){if(spin)draw(++tick);next=now+82}
  requestAnimationFrame(frame);
 }
 function refresh(){
  $('hubs').innerHTML=w.map((_,i)=>'<button data-hub="'+i+'" aria-pressed="'+(i===current)+'">'+(i+1)+'</button>').join('');
  for(const b of $('hubs').children)b.onclick=()=>{current=+b.dataset.hub;refresh();$('hubs').children[current].focus()};
  $('less').disabled=w.length<=1;$('more').disabled=w.length>=4;
  $('shelf').disabled=!saved;$('copyAll').disabled=w.length<2;
  $('pin').setAttribute('aria-pressed',!!tool);
  $('toolRadius').value=w[current][2];$('radiusText').textContent=w[current][2];
  $('formHint').textContent=t(tool?'pinHint':'formHint');
  for(const el of $('forms').children){
   const s=forms[+el.dataset.form];el.setAttribute('aria-pressed',dial()===s);
   const c=A.setup(el.firstElementChild,72,72);c.translate(36,36);A.tyre(c,[0,0,23,s],draft.tyre);
  }
  draw(tick);
 }
 function space(){
  const edge=Math.max(32,Math.min(74,Math.round(M.geometry(draft).w*.405)));
  for(const [i,q] of w.entries()){
   q[0]=w.length===1?0:Math.round(-edge+2*edge*i/(w.length-1));
   if(w.length>2)q[2]=Math.max(13,Math.min(q[2],Math.floor(edge/(w.length-1))-1));
  }
 }
 $('more').onclick=()=>{
  if(w.length===4)return;
  w.splice(current+1,0,[...w[current]]);current++;space();refresh();
 };
 $('less').onclick=()=>{if(w.length>1){w.splice(current,1);current=Math.min(current,w.length-1);space();refresh()}};
 for(const b of $('forms').children)b.onclick=()=>{rim(forms[+b.dataset.form]);tool=0;refresh()};
 $('toolRadius').oninput=e=>{w[current][2]=+e.target.value;refresh()};
 $('pin').onclick=()=>{tool^=1;refresh();canvas.focus({preventScroll:true})};
 $('copyAll').onclick=()=>{
  const v=w[current].slice(2);w.forEach(q=>q.splice(2,2,...v));refresh();$('formHint').textContent=t('allDone');
 };
 $('shelf').onclick=()=>{w[current].splice(2,2,...saved);refresh()};
 function sculpt(e,first){
  let [x,y]=point(e,canvas,540,260);x=(x-151)*20/r;y=(y-130)*20/r;
  const q=raw(dial()),n=slot(x,y),size=M.clamp(Math.round(Math.hypot(x,y)),10,30);
  if(first&&Math.hypot(x-(q[N]-10),y-(q[N+1]-10))<6)tool=1;
  if(tool){
   q[N]=M.clamp(Math.round(x),-5,5)+10;q[N+1]=M.clamp(Math.round(y),-5,5)+10;
  }else{
   if(last!==undefined){
    const steps=((n-last+24)%16)-8;
    for(let i=1;i<Math.abs(steps);i++)q[(last+i*Math.sign(steps)+16)%16]=q[last]+(size-q[last])*i/Math.abs(steps);
   }
   q[n]=size;chosen=last=n;
  }
  rim(pack(q));draw(tick);
  for(const el of $('forms').children)el.setAttribute('aria-pressed',dial()===forms[+el.dataset.form]);
 }
 canvas.onpointerdown=e=>{
  if(e.button||held!==null)return;
  if(point(e,canvas,540,260)[0]>298){tick+=2;spin=!spin;draw(tick);return}
  canvas.setPointerCapture(e.pointerId);held=e.pointerId;last=undefined;sculpt(e,true);
 };
 canvas.onpointermove=e=>{if(e.pointerId===held)sculpt(e,false)};
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===held){held=null;tool=0;refresh()}};
 canvas.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return;e.preventDefault();
  const q=raw(dial()),dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'),dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
  if(tool){q[N]=M.clamp(q[N]+dx,5,15);q[N+1]=M.clamp(q[N+1]+dy,5,15)}
  else{chosen=(chosen+dx+N)%N;q[chosen]=M.clamp(q[chosen]-dy,10,30)}
  rim(pack(q));refresh();
 };
 $('undoCast').onclick=close;
 $('fit').onclick=()=>{if(M.valid(draft))apply(draft,current,w[current].slice(2))};
 refresh();if(!reduce)requestAnimationFrame(frame);
}
function roadshop({modal,actions,btn,close,apply}){
 let points=raw(M.tracks[6].road),held=null,chosen=20;
 const last=points.length-1;
 modal(t('track6'),'<div class="slim">'+t('roadHint')+'</div><canvas id="road" width="620" height="278" tabindex="0" aria-label="'+t('roadHint')+'"></canvas>'+
  actions(btn('roadFlat',t('flat')),btn('roadMix',t('mix')),btn('roadReset',t('resetRoad')))+actions(btn('cancelRoad',t('cancel')),btn('lay',t('lay'),'green')),'grin');
 const canvas=$('road'),px=i=>20+i*580/last,py=n=>24+n*6.5;
 function paint(){
  const c=A.setup(canvas,620,278);pathStroke(c,620,278);
  for(let i=0;i<=last;i++){
   const x=px(i),y=py(points[i]);c.fillStyle=i%2?'#714425':'#80502f';c.fillRect(x-7,y,15,278-y);
   if(i)A.line(c,px(i-1),py(points[i-1]),x,y,'#ffdda0',5);
   if(i===chosen)A.oval(c,x,y,9,9,'#ffb93a');
   if([6,18,30].includes(i))A.medal(c,x,y-21,12);
  }
 }
 function visit(e,first){
  const [x,y]=point(e,canvas,620,278),i=M.clamp(Math.round((x-20)*last/580),0,last),v=M.clamp(Math.round((y-24)/6.5),0,35);
  if(!first&&i!==chosen){
   const diff=i-chosen,prev=points[chosen];
   for(let j=1;j<Math.abs(diff);j++)points[chosen+Math.sign(diff)*j]=Math.round(prev+(v-prev)*j/Math.abs(diff));
  }
  chosen=i;points[i]=v;paint();
 }
 canvas.onpointerdown=e=>{if(e.button||held!==null)return;held=e.pointerId;canvas.setPointerCapture(held);visit(e,true)};
 canvas.onpointermove=e=>{if(e.pointerId===held)visit(e,false)};
 canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=()=>{held=null};
 canvas.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return;e.preventDefault();
  chosen=M.clamp(chosen+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),0,last);
  points[chosen]=M.clamp(points[chosen]+(e.key==='ArrowDown')-(e.key==='ArrowUp'),0,35);paint();
 };
 $('roadFlat').onclick=()=>{points.fill(17);paint()};
 $('roadReset').onclick=()=>{points=raw(M.defaultRoad);paint()};
 $('roadMix').onclick=()=>{
  const phase=Math.random()*5,freq=.28+Math.random()*.3;
  points=points.map((_,i)=>Math.round(17+Math.sin(phase+freq*i)*8+Math.cos(.75*i+phase)*3));paint();
 };
 $('cancelRoad').onclick=close;$('lay').onclick=()=>apply(pack(points));paint();
}
window.Lathe={wheelshop,roadshop};
})();
