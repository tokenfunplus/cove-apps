(()=>{
'use strict';
const M=Motor,A=Studio,G=Mischief,{t}=Words,$=id=>document.getElementById(id);
const number=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const chip=(key,i,txt)=>'<button data-'+key+'="'+i+'"><canvas></canvas>'+txt+'</button>';
function preset(n){return M.machine(n-11)}
function workshop({d,img,track,modal,btn,actions,apply,click,preview}){
 let car=preview?M.machine(track-11):structuredClone(d),n=track,i=0,drag,prior=[],sample=!!preview,page=0,test=null,seq=0;
 const knobs=[['size',6,55,112,'%'],['pivot',8,10,90,'%'],['gear',9,-3,3,''],['angle',10,-90,90,'°'],['spring',11,0,100,'%'],['radius',12,12,36,'']];
 const values=()=>{const v=car.train[i];if(!v)return [];return v.length===9?[...v,2,0,61,M.trailer(v).w[0]?.[2]||20]:v};
 const blocks=[
  [7,4,6,4,0,'arm'],[7,2,6,3,0,'pogo'],[5,1,0,7,3,'boat'],[7,0,0,8,7,'engine'],
  [7,0,0,2,1,'fanBit'],[7,3,0,5,6,'blimp']
 ];
 const controls=knobs.map(([key,j,min,max])=>'<label for="knob'+j+'">'+t(key)+' <output id="val'+j+'"></output><input id="knob'+j+'" type="range" min="'+min+'" max="'+max+'"></label>').join('');
 car.train??=[];
 const opt=(key,count,skip=0)=>number(count,j=>'<option value="'+(j+skip)+'">'+t(key+(j+skip))+'</option>');
 const trackSelect='<select id="route" aria-label="'+t('tracks')+'">'+opt('track',6,22)+opt('track',6,16)+opt('track',5,11)+opt('track',11)+'</select>';
 modal(t('construct'),
 '<div id="forgeBody"><div id="plans"><div id="banks">'+btn('wildNew',t('wreckers'),'red')+btn('wild',t('wild'),'green')+btn('old',t('usual'))+'</div>'+number(17,j=>chip('plan',j,t('plan'+j)))+'</div>'+
 '<div id="jig"><canvas tabindex="0" id="layout" width="930" height="352" aria-label="'+t('rigHint')+'"></canvas><div id="wirebar">'+btn('lifeboat',t('pod'),'red')+'<select id="cable" aria-label="'+t('wire')+'"><option value="-1">'+t('dragMode')+'</option>'+opt('wire',4)+'</select>'+btn('wireCut','− '+t('wire'))+'</div><div id="members"></div><div id="blocks">'+blocks.map((v,j)=>chip('block',j,t(v[5]))).join('')+'</div><div class="bench-tools">'+btn('benchTest','▶ '+t('live'),'green')+btn('testF','F · '+t('fire'))+btn('testJ','J · '+t('release'))+'</div></div>'+
 '<div id="links"><div class="items">'+M.trailers.map(j=>chip('piece',j,t(j))).join('')+'</div>'+
 '<div id="joints">'+number(9,j=>'<button data-joint="'+j+'">'+['━','◉','∿','〰','↻','↺','⚙','↔','✂'][j]+' '+t('joint'+j)+'</button>')+'</div>'+
 '<div class="pairs">'+[['link',t('connect'),''],['axles',t('baseWheel'),opt('driveType',8)],['addon',t('extra'),[t('none'),...[0,1,2,10,5].map(x=>t('part'+x)),...[6,7,8,9].map(x=>t('tool'+x))].map((x,j)=>'<option value="'+j+'">'+x+'</option>').join('')]].map(([id,name,v])=>'<label>'+name+'<select id="'+id+'">'+v+'</select></label>').join('')+'</div>'+
 '<div id="trans">'+btn('solid',t('solid'))+btn('split',t('split'))+btn('twin',t('twin'))+'</div><div class="ranges">'+controls+'</div>'+
  actions(btn('unbuild','↶ '+t('undo')),btn('detach',t('eject')),btn('copyBit',t('clone')))+'</div>'+
 '<div id="forgeHint" class="card" role="status"></div>'+
 '<div id="forgeEnd">'+trackSelect+btn('assemble',t('equip'),'green')+btn('roll',t('testRig')+' ▶','red')+'</div></div>','grin');
 const canvas=$('layout'),active=()=>car.train[i];let wire=null;
 let cx=465,cy=216,s=1.21;
 function bank(j){
  page=j;
  for(const k of [0,1,2])$(['wild','old','wildNew'][k]).setAttribute('aria-pressed',j===k);
  for(const el of document.querySelectorAll('[data-plan]'))el.hidden=(+el.dataset.plan>=11?2:+el.dataset.plan>=5?0:1)!==j;
  for(const el of document.querySelectorAll('[data-plan]:not([hidden])')){
   const c=A.setup(el.firstChild,244,90);G.drawBuild(c,M.machine(+el.dataset.plan),null,244,90);
  }
 }
 $('wildNew').onclick=()=>bank(2);$('wild').onclick=()=>bank(0);$('old').onclick=()=>bank(1);
 function stop(){
  test=null;seq++;$('testF').setAttribute('aria-pressed','false');$('benchTest').textContent='▶ '+t('live');
  $('testF').disabled=$('testJ').disabled=true;
 }
 function bench(){
  stop();test=M.practice(structuredClone(car));const id=seq;
  $('benchTest').textContent='■ '+t('stopTest');$('testF').disabled=false;$('testJ').disabled=!test.nodes?.length;
  let at=performance.now(),debt=0;
  function tick(now){
   if(!canvas.isConnected||!test||id!==seq)return;
   debt+=Math.min(.05,(now-at)*.001);at=now;
   while(debt>=M.dt){
    M.step(test,{aux:true,gas:!test.pause,fire:test.fire,release:test.release});
    test.release=false;debt-=M.dt;
   }
   const b=test,c=A.setup(canvas,930,352);
   const p=G.bounds(car),z=Math.min(1.28,836/(p.r-p.l),231/(p.b-p.t));
   const x=465-(b.x+(p.l+p.r)/2)*z,y=Math.max(254,100-b.y*z);
   c.drawImage(A.images.wall2,0,-90,930,517);c.fillStyle='#1f181286';c.fillRect(0,0,930,352);
   c.save();c.translate(x,y);c.scale(z,z);
   for(let j=-2;j<=2;j++)c.drawImage(A.images.wood,Math.floor(b.x/550)*550+j*550,0,551,160);
   for(let j=-6;j<=6;j++){const x=(Math.floor(b.x/145)+j)*145;A.line(c,x,1,x,26,'#ffd875',4)}
   A.shadow(c,b.x,0,76,12);A.car(c,b.d,b.g,b,sample?null:img);c.restore();
   c.fillStyle='#ffe7ac';c.font='bold 24px system-ui';
   c.fillText(t('live')+'   '+Math.round(b.u*.25)+' km/h    '+t('stress')+' '+Math.round(Math.max(0,...(b.nodes||[]).filter(l=>!l.open).map(l=>l.load||0)))+'    '+t('release')+' ×'+b.breaks,23,37,875);
   if(b.time>=6){stop();$('benchTest').textContent='↻ '+t('live');return}
   requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
 }
 $('benchTest').onclick=()=>{if(test){stop();draw()}else bench()};
 $('testF').onclick=()=>{if(test){test.fire=!test.fire;$('testF').setAttribute('aria-pressed',test.fire)}};
 $('testJ').onclick=()=>{if(test)test.release=true};
 function changed(){const live=!!test;change();if(live)bench()}
 function rangeValues(){const v=values();for(const [,j,,,unit] of knobs)$('val'+j).textContent=v.length?(j===9&&v[j]===0?t('freewheel'):v[j]+unit):'–'}
 function fit(){
  const {l,r,t,b}=G.bounds(car);
  s=Math.min(1.52,880/(r-l),264/(b-t));
  cx=465-(r+l)*s/2;cy=184-(t+b)*s/2;
 }
 function pivotAt(v){
  const a=car.train[v[3]-1],x=a?.[1]||0,y=a?.[2]||0;
  return [x+(v[1]-x)*v[8]/100,y+(v[2]-y)*v[8]/100,x,y];
 }
 function snap(){prior.push([structuredClone(car),i,n,sample]);if(prior.length>32)prior.shift();$('unbuild').disabled=false}
 function draw(){
  const c=A.setup(canvas,930,352),g=M.geometry(car);
  c.drawImage(A.images.wall2,0,-90,930,517);c.fillStyle='#1f1812a6';c.fillRect(0,0,930,352);
  c.drawImage(A.images.wood,0,313,930,62);
  for(let x=cx%31;x<930;x+=31)A.line(c,x,27,x,312,'#ffc45933',1.3);
  for(let y=cy%31;y<313;y+=31)A.line(c,10,y,920,y,'#ffc45933',1.3);
  c.textAlign='left';c.font='bold 24px system-ui';c.fillStyle='#ffebb5';c.fillText(+$('cable').value>=0?t('wireHelp'):t('rigHint')+' '+t('extraDrag'),20,33,785);
  c.fillStyle='#ffc65b';c.fillText(car.train.length+' / 6',845,33);
  c.save();c.translate(cx,cy);c.scale(s,s);
  A.shadow(c,0,74,250,14);
  A.car(c,car,g,{x:g.cx,y:g.cy,a:0,spin:[],s:[]},sample?null:img);
  for(const [j,v] of car.train.entries()){
   if(i===j){c.beginPath();c.setLineDash([5,5]);c.strokeStyle='#ffde79';c.lineWidth=2;c.roundRect(v[1]-v[6]*.84-5,v[2]-v[6]*.48-6,v[6]*1.68+10,v[6]*1.09+12,15);c.stroke();c.setLineDash([])}
   A.oval(c,v[1],v[2],16,16,'#482514');A.oval(c,v[1],v[2],13,13,j===i?'#ffd877':'#ffefc9');
   c.textAlign='center';c.font='bold 16px system-ui';c.fillStyle='#492110';c.fillText(j+1,v[1],v[2]+6);
  }
  const v=active();
  if(v&&![3,6].includes(v[4])){
   const [x,y,px,py]=pivotAt(v);
   if(Math.hypot(v[1]-px,v[2]-py)>55){
    c.setLineDash([4,6]);A.line(c,px,py,v[1],v[2],'#ffde77',2.4);c.setLineDash([]);
    c.beginPath();c.arc(x,y,13,0,7);c.strokeStyle='#442417';c.lineWidth=5;c.stroke();c.strokeStyle='#7ffff1';c.lineWidth=3;c.stroke();
    A.oval(c,x,y,4,4,'#7ffff1');
   }
  }
  if(wire){
   A.line(c,wire.x,wire.y,wire.a,wire.b,'#ffda73',5);
   for(const [u,v] of [[wire.x,wire.y],[wire.a,wire.b]])A.oval(c,u,v,10,10,'#83ffdc');
  }
  c.restore();
  rangeValues();
 }
 function change(){
  stop();if(!drag)fit();const v=active();$('route').value=n;
  $('members').innerHTML=number(Math.max(3,car.train.length),j=>'<button data-unit="'+j+'" '+(car.train[j]?'aria-pressed="'+(i===j)+'"':'disabled')+'>'+(j+1)+' · '+(car.train[j]?t(car.train[j][0]):'—')+'</button>');
  for(const el of $('members').children)el.onclick=()=>{i=+el.dataset.unit;change();canvas.focus({preventScroll:true})};
  document.querySelectorAll('[data-piece],[data-block]').forEach(el=>el.disabled=car.train.length>=6);
  document.querySelectorAll('[data-joint]').forEach(el=>{el.disabled=!v;el.setAttribute('aria-pressed',v?.[4]===+el.dataset.joint)});
  $('link').innerHTML='<option value="0">'+t('mainCar')+'</option>'+number(i,j=>'<option value="'+(j+1)+'">'+(j+1)+' · '+t(car.train[j][0])+'</option>');
  for(const [k,j] of [['axles',5],['addon',7],['link',3]]){
   $(k).disabled=!v||k==='pivot'&&v[4]===3||k==='link'&&!i;
   if(v)$(k).value=v[j];
  }
  for(const [,j] of knobs){
   const range=$('knob'+j);
   range.disabled=!v||j===8&&[3,6].includes(v[4])||j===10&&![1,2,3,8].includes(v[7])||j>=11&&!v[5]||j===9&&!v[5]&&v[4]<4;
   if(v)range.value=values()[j];
  }
  for(const el of document.querySelectorAll('[data-plan]'))el.setAttribute('aria-pressed',sample&&+el.dataset.plan===n-11);
  $('lifeboat').textContent=(car.pod?'✓ ':'+ ')+t('pod');
  $('solid').setAttribute('aria-pressed',!!car.solid);
  $('split').setAttribute('aria-pressed',!!car.split);
  $('wireCut').disabled=!car.lines?.length;
  $('twin').disabled=!v||car.train.length+branch().length>6;
  $('detach').disabled=!v;$('copyBit').disabled=!v||car.train.length>=6;
  $('unbuild').disabled=!prior.length;
  $('forgeHint').textContent=+$('cable').value>=0?t('wireHelp'):car.split?t('splitHelp'):(day().i===car.i&&n===day().track?t('daily')+' '+cost(car)+'/5 · ':'')+(v?t('howJoint'+v[4]):t('addBit'))+' · '+t('about'+n);
  draw();
 }
 function branch(){
  const list=[];car.train.forEach((v,j)=>{if(i===j||list.includes(v[3]-1))list.push(j)});return list;
 }
 $('twin').onclick=()=>{
  const set=branch();if(!set.length||car.train.length+set.length>6)return;
  snap();const map=new Map([[0,0]]);
  for(const j of set){
   const v=car.train[j].slice();v[1]=-v[1];v[3]=map.get(v[3])??v[3];
   map.set(j+1,car.train.push(v));
  }
  for(const [k,a,b,x,y,u,v] of (car.lines||[]).slice()){
   if(car.lines.length<6&&map.has(a)&&map.has(b))car.lines.push([k,map.get(a),map.get(b),-x,y,-u,v]);
  }
  i=map.get(i+1)-1;change();click(490);
 };
 $('lifeboat').onclick=()=>{
  stop();Rescue.bay({car,click,save:p=>{snap();if(p)car.pod=p;else delete car.pod;change()}});
 };
 for(const key of ['solid','split'])$(key).onclick=()=>{
  snap();if(car[key])delete car[key];else car[key]=true;changed();
  $('forgeHint').textContent=t(key+'Help');
 };
 $('wireCut').onclick=()=>{if(car.lines?.length){snap();car.lines.pop();if(!car.lines.length)delete car.lines;change()}};
 function pin(x,y){
  const list=[[0,0],...car.train.map(v=>v.slice(1,3))];
  let id=-1,dist=106;
  list.forEach(([a,b],i)=>{const d=Math.hypot(a-x,(b-y)*1.33);if(d<dist){id=i;dist=d}});
  if(id<0)return;
  const [a,b]=list[id];return [id,M.clamp(x-a,-79,79),M.clamp(y-b,-43,43)];
 }
 function connect(A,B){
  if(!A||!B||A[0]===B[0]||car.lines?.length>=6){$('forgeHint').textContent=t('wireError');draw();return}
  snap();car.lines??=[];car.lines.push([+$('cable').value,A[0],B[0],A[1],A[2],B[1],B[2]]);
  change();click(336);$('forgeHint').textContent=t('wire'+$('cable').value)+' · '+(A[0]||t('mainCar'))+' ↔ '+(B[0]||t('mainCar'))+' · '+car.lines.length+'/6';
 }
 $('cable').onchange=()=>{wire=null;change()};
 function add(id,x,y,copy=false,block){
  if(car.train.length>=6)return;
  snap();const a=copy?active().slice():[id,0,0,0,1,2,79,0,50];
  const j=car.train.length;
  a[1]=x??[-146,146,-264,264,-393,393][j];a[2]=y??0;
  if(j>=2&&!copy)a[3]=j-1;
  if(copy){a[3]=i+1;a[1]=M.clamp(active()[1]+(active()[1]<0?-111:111),-480,480);a[2]=active()[2]}
  if(copy&&a[1]===active()[1])a[2]=-76;
  if(block){
   a[3]=0;a[4]=block[1];a[5]=block[2];a[6]=block[4]===3?78:57;a[7]=block[3];a[8]=block[1]===4?75:50;
   a.push(block[1]===4?1:2,0,61,24);
   if(y==null)a[2]=block[3]===5?-107:block[3]===2?47:block[3]===8?-28:0;
   if(x==null&&block[3]===2)a[1]=0;
  }
  i=j;car.train.push(a);change();click(369);
 }
 function local(e){
  const r=canvas.getBoundingClientRect();return [M.clamp(Math.round(((e.clientX-r.x)*930/r.width-cx)/s),-480,480),M.clamp(Math.round(((e.clientY-r.y)*352/r.height-cy)/s),-198,95)];
 }
 for(const el of document.querySelectorAll('[data-plan]')){
  const j=+el.dataset.plan;
  el.title=t('track'+(11+j));
  el.onclick=()=>{snap();sample=true;n=11+j;car=preset(n);i=0;change();click(289)};
 }
 for(const el of document.querySelectorAll('[data-piece],[data-block]')){
  const block=blocks[el.dataset.block],id=block?block[0]:+el.dataset.piece;
  el.setAttribute('aria-label','+ '+t(block?block[5]:id));
  if(block){
   const c=A.setup(el.firstChild,85,56);
   if(block[3]===3)Rig.part(c,2,42,28,23,55);
   else Circus.piece(c,block[4],42,28,block[4]===7?36:52);
  }else if(id<4)A.thumb(el.firstChild,M.stock(id));else G.icon(el.firstChild,id);
  el.onclick=()=>add(id,null,null,false,block);el.onpointerdown=e=>el.setPointerCapture(e.pointerId);
  el.onpointerup=e=>{
   const r=canvas.getBoundingClientRect();
   if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)return;
   const swallow=e=>e.stopImmediatePropagation();el.addEventListener('click',swallow,{once:true,capture:true});setTimeout(()=>el.removeEventListener('click',swallow,true),95);
   add(id,...local(e),false,block);
  };
 }
 for(const el of document.querySelectorAll('[data-joint]'))el.onclick=()=>{snap();active()[4]=+el.dataset.joint;changed();click()};
 for(const [id,j] of [['axles',5],['addon',7],['link',3]])$(id).onchange=()=>{snap();active()[j]=+$(id).value;if(j===7&&active()[j]===5)car.train[i]=values();changed()};
 for(const [,j] of knobs){
  const field=$('knob'+j);let begin=false;
  field.oninput=()=>{if(!begin)snap();begin=true;
   if(j>8)car.train[i]=values();
   active()[j]=+field.value;rangeValues();
   if(test)bench();else{fit();draw()}
  };
  field.onchange=()=>{begin=false};
 }
 $('route').onchange=()=>{n=+$('route').value;change()};
 $('unbuild').onclick=()=>{[car,i,n,sample]=prior.pop();change()};
 $('detach').onclick=()=>{
  snap();car.train.splice(i,1);
  if(car.lines){
   car.lines=car.lines.filter(l=>l[1]!==i+1&&l[2]!==i+1);
   for(const l of car.lines)for(const k of [1,2])if(l[k]>i+1)l[k]--;
   if(!car.lines.length)delete car.lines;
  }
  for(const v of car.train)if(v[3]===i+1)v[3]=0;else if(v[3]>i+1)v[3]--;
  i=Math.max(0,i-1);change();
 };
 $('copyBit').onclick=()=>add(active()[0],null,null,true);
 canvas.onpointerdown=e=>{
  if(test){stop();draw();return}
  if(+$('cable').value>=0){
   const [x,y]=local(e);wire={x,y,a:x,b:y,id:e.pointerId};canvas.setPointerCapture(e.pointerId);draw();return;
  }
  if(!active()||drag)return;
  const [x,y]=local(e),v=active(),[px,py,u,w]=pivotAt(v);
  if(![3,6].includes(v[4])&&Math.hypot(v[1]-u,v[2]-w)>55&&Math.hypot(x-px,y-py)<17){
   snap();drag={id:e.pointerId,pivot:true,u,w};canvas.setPointerCapture(e.pointerId);return;
  }
  let m=-1,l=77;car.train.forEach((v,j)=>{const h=Math.hypot(x-v[1],(y-v[2])*1.34);if(h<l){l=h;m=j}});
  snap();if(m>=0)i=m;
  drag={id:e.pointerId,x:m>=0?x-active()[1]:0,y:m>=0?y-active()[2]:0};
  if(m<0){active()[1]=x;active()[2]=y}
  canvas.setPointerCapture(e.pointerId);change();
 };
 canvas.onpointermove=e=>{
  if(wire?.id===e.pointerId){[wire.a,wire.b]=local(e);draw();return}
  if(!drag||drag.id!==e.pointerId||!active())return;
  const [x,y]=local(e);
  if(drag.pivot){
   const v=active(),dx=v[1]-drag.u,dy=v[2]-drag.w;
   v[8]=M.clamp(Math.round(((x-drag.u)*dx+(y-drag.w)*dy)*100/Math.max(1,dx*dx+dy*dy)),10,90);$('knob8').value=v[8];draw();return;
  }
  active()[1]=M.clamp(x-drag.x,-480,480);active()[2]=M.clamp(y-drag.y,-198,95);draw();
 };
 canvas.onpointerup=e=>{
  if(wire?.id===e.pointerId){const {x,y}=wire;wire=null;connect(pin(x,y),pin(...local(e)))}
 };
 canvas.onlostpointercapture=()=>{wire=null;drag=null;fit();draw()};
 canvas.onkeydown=e=>{
  if(test){if(e.code==='KeyF')$('testF').click();else if(e.code==='KeyJ')$('testJ').click();else if(e.key.startsWith('Arrow'))stop();else return}
  if(!active())return;
  if(+$('cable').value>=0&&e.key==='Enter'){
   e.preventDefault();connect([active()[3],0,0],[i+1,0,0]);return;
  }
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();$('detach').click();return}
  if(!e.key.startsWith('Arrow'))return;
  e.preventDefault();if(!e.repeat)snap();const v=active(),k=e.shiftKey?15:3;
  v[1]=M.clamp(v[1]+k*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),-480,480);
  v[2]=M.clamp(v[2]+k*((e.key==='ArrowDown')-(e.key==='ArrowUp')),-198,95);fit();draw();
 };
 function commit(test){if(!M.valid(car)){$('forgeHint').textContent=t('invalid');return}if(!car.train.length)delete car.train;apply(car,n,test,sample)}
 $('assemble').onclick=()=>commit(false);$('roll').onclick=()=>commit(true);bank(n>=11&&n<=15&&sample?1:n>=16&&n<22?0:2);change();
}
function day(){
 const d=new Date(),j=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
 return {j,track:11+j%5,i:Math.floor(j/5)%4};
}
function cost(d){return (d.parts?.length||0)+(d.train||[]).reduce((s,q)=>s+1+Number(q[7]>0),0)}
function match(d,n){const a=day();return n===a.track&&a.i===d.i&&cost(d)<=5}
function collect(album,r){
 if(r.d.i===4)return;
 if(r.score){
  const n=r.track;
  const wins=[r.rider&&n!==20,n===16&&r.breaks>=2,n===17&&r.tokens===7,n===18&&r.health>=94,n===19&&r.crew>=5,n===20&&r.smash>=17,n===21&&r.tokens===7,r.d.train?.some(v=>v[4]>=4&&v[4]<=6)];
  r.newBadges=[];
  wins.forEach((w,i)=>{if(w&&!((album.badges||0)&1<<i)){album.badges|=1<<i;r.newBadges.push(i)}});
  if(match(r.d,r.track))album.stamp=day().j;
  album.far=Math.max(album.far||0,r.distance||0);
  album.rolls=Math.max(album.rolls||0,r.flips||0);album.air=Math.max(album.air||0,r.maxAir||0);
  album.toss=Math.max(album.toss||0,r.range||0);
 }
 if(r.crash||r.rider||r.escaped||r.built){
  let index=r.frames.length-1;
  if(r.escaped||r.built){const k=r.frames.findIndex(f=>M.pose(f).pilot||M.pose(f).walk);if(k>=0)index=Math.min(index,k+17)}
  const v={...r,prior:null,frames:r.frames.slice(Math.max(0,index-33),index+1),cut:Math.max(0,index-33)};
  album.snaps.unshift(v);album.snaps.splice(6);
 }
}
window.Forge={workshop,day,cost,match,collect};
})();
