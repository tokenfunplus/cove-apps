(()=>{
'use strict';
const M=Motor,A=Studio,{t}=Words,{clamp}=M,$=id=>document.getElementById(id);
function bay({car,run,save,exit,reroll,click}){
 const field=!!run,lot=!!run?.lot,small=!field||run?.pilot&&!!run.d.scale;
 const box=document.createElement('dialog');box.id='bay';box.setAttribute('aria-labelledby','bayTitle');
 const title=lot?'auction':field?'repair':'pod';
 const label=it=>it.kind==='w'?t('wheel')+' '+it.v[2]:it.kind==='p'?t('part'+it.v[0]):t(it.v);
 const kits=()=>[0,1,2,3].map(v=>({kind:'h',v})).concat([{kind:'w',v:[0,17,20]},...car.w.filter(w=>w[3]).map(w=>({kind:'w',v:w}))],[2,1,0,12,13,3,4,5,6,8,9,10,11].map(id=>({kind:'p',v:[id,0,0,0]})));
 let bag=field?structuredClone(run.bag):kits(),d=field?run.walk||run.rider?{i:-1,w:[],parts:[],spring:60,power:85,tyre:0}:structuredClone(run.d):structuredClone(car.pod||M.pod());
 if(run?.rider)bag.push(...M.loadout(run));
 const undo=[];let index=0,drag,armed=false,dirty=false,wasSaved=false;
 const ranges=(field?[]:[['dockX',-146,146],['dockY',-139,-28],['capacity',20,100],['soft',0,100]]).map(([k,min,max])=>'<label for="'+k+'">'+t(k)+' <output id="'+k+'N"></output><input id="'+k+'" min="'+min+'" max="'+max+'" type="range"></label>').join('');
 box.innerHTML='<div class="lid"><canvas id="crest"></canvas><h2 id="bayTitle">'+t(title)+'</h2><button class="sq" id="bayX" aria-label="'+t('close')+'">×</button></div>'+
 '<div class="tray"><section><canvas id="drydock" width="720" height="374" tabindex="0" aria-label="'+t('fitNote')+'"></canvas><div id="bayOn"></div>'+
 '<div id="toolStrip"><button id="bayUndo">↶ '+t('undo')+'</button><button id="bayRemove">− '+t('eject')+'</button><label for="toolSize"><span id="toolLabel"></span> <output id="toolN"></output><input id="toolSize" type="range"></label></div>'+
 '<div class="trim">'+ranges+'</div></section><section><b id="partsTitle"></b><div id="loose"></div></section></div><div class="card" id="fitStatus" role="status"></div>'+
 '<div class="actions">'+(lot?'<button id="newLot">'+t('newLot')+'</button>':'')+(field?'<button id="skipBay">'+t(lot?'garage':'resume')+'</button>':'<button id="dropPod">'+t('noPod')+'</button>')+'<button id="bolt" class="red">'+t(field?'backRoad':'dock')+' ▶</button></div>';
 document.body.append(box);box.showModal();
 const canvas=$('drydock'),W=720,H=374,zoom=small?2.12:1.83;
 const fitted=()=>M.loadout({d});
 function paint(){
  const c=A.setup(canvas,W,H),o=A.setup($('crest'),120,97);
  Junk.prop(o,7,60,50,105);
  c.drawImage(A.images.wall2,0,-10,W,422);c.fillStyle='#1c201fc2';c.fillRect(0,0,W,H);
  c.drawImage(A.images.wood,0,310,W,110);c.fillStyle='#f1c68177';
  for(let j=0;j<48;j++)c.fillRect(j*15,316,2,j%5?8:18);
  for(let i=-5;i<=5;i++)A.line(c,360+i*42,45,360+i*42,310,'#fce39f25',1);
  for(let j=-3;j<4;j++)A.line(c,110,183+j*42,610,183+j*42,'#fce39f25',1);
  A.shadow(c,368,321,197,20);Junk.prop(c,dirty?11:10,62,dirty?237:261,dirty?113:123);
  if(d.i>=0){
   c.save();c.translate(360,180);c.scale(zoom,zoom);
   const build=field?d:M.life(d),g=M.geometry(build);
   A.car(c,build,g,{x:g.cx,y:g.cy,a:0,spin:[],s:[],pilot:true});
   const it=fitted()[index];
   if(it){
    const [x,y]=it.kind==='w'?[it.v[0],it.v[1]+6]:it.v.slice(1,3);
    c.beginPath();c.setLineDash([4,3]);c.arc(x,y,it.kind==='w'?M.extent(it.v)+6:25,0,7);c.strokeStyle='#70ffdf';c.lineWidth=2;c.stroke();c.setLineDash([]);
   }
   A.oval(c,g.cx,g.cy,4,4,'#fffab3');c.restore();
  }
  c.fillStyle='#ffe5a0';c.font='bold 22px system-ui';c.textAlign='left';
  c.fillText(d.i>=0?t(d.i):t('needBody'),19,31,290);
  c.textAlign='right';c.fillText(t('wheel')+' '+d.w.length+'/4    ⚙ '+d.parts.length+'/5',W-19,31,335);
  if(!field){
   const m={...car,pod:d};c.save();c.translate(520,192);
   c.fillStyle='#321807c7';c.beginPath();c.roundRect(5,3,185,111,13);c.fill();
   c.translate(8,6);Mischief.drawBuild(c,m,null,180,102);c.restore();
  }
  c.font='bold 20px system-ui';c.fillText(t('fitNote'),W-16,359,670);
 }
 function snap(){undo.push(structuredClone([d,bag,index,dirty]));if(undo.length>40)undo.shift();dirty=true;$('bayUndo').disabled=false}
 function move(x,y){
  const it=fitted()[index];if(!it)return;
  const w=it.kind==='w',k=w?0:1;
  it.v[k]=clamp(Math.round(x),w?-85:-94,w?85:94);
  it.v[k+1]=clamp(Math.round(y-(w?6:0)),w?-62:-72,w?62:52);paint();
 }
 function mount(j,at){
  const it=structuredClone(bag[j]);if(!it)return;
  const {kind,v}=it;
  if(kind!=='h'&&d.i<0)return;
  if(kind==='w'&&d.w.length>=4||kind==='p'&&d.parts.length>=5)return;
  snap();if(field)bag.splice(j,1);
  if(kind==='h'){
   if(field&&d.i>=0)bag.push({kind:'h',v:d.i});d.i=v;index=0;
  }else if(kind==='w'){
   const x=[-1,1,-1,1][d.w.length]*(small?34:51),y=d.w.length<2?small?14:21:small?-25:-35;
   index=d.w.push([x,y,...v.slice(2)])-1;
  }else{
   const [x,y]=[[ -30,-7],[0,-18],[0,small?14:22],[0,-24],[-30,-28],[0,-42],[2,0],[0,5],[0,25],[-8,-10],[18,0],[-38,-16],[27,-12],[13,-18]][v[0]];
   index=d.w.length+d.parts.push([v[0],x,y,v[3]||0])-1;
  }
  if(at&&kind!=='h')move(...at);
  click(378);refresh();if(at)canvas.focus({preventScroll:true});
 }
 function pt(e){const r=canvas.getBoundingClientRect();return [((e.clientX-r.x)*W/r.width-360)/zoom,((e.clientY-r.y)*H/r.height-180)/zoom]}
 function redraw(){
  const it=fitted()[index],r=$('toolSize'),wheel=it?.kind==='w';
  $('toolLabel').textContent=t(wheel?'radius':'tilt');
  r.min=wheel?13:-90;r.max=wheel?34:90;
  r.disabled=!it||wheel&&field||!wheel&&![0,1,2,3,11].includes(it?.v[0]);
  r.value=wheel?it.v[2]:it?.v[3]||0;
  $('toolN').textContent=it?r.value+(wheel?'':'°'):'–';
  for(const [id,key] of [['dockX','x'],['dockY','y'],['capacity','power'],['soft','spring']])if(!field){$(id).value=d[key];$(id+'N').textContent=d[key]}
  if(lot)$('newLot').disabled=dirty;
  $('bolt').disabled=d.i<0||!d.w.length||field&&!dirty;
  $('bayUndo').disabled=!undo.length;$('bayRemove').disabled=!it;
  $('fitStatus').textContent=t(d.i<0?'needBody':!d.w.length?'needWheels':field?dirty?'repairNote':'fitFirst':'podNote');
  paint();
 }
 function refresh(){
  const it=fitted();index=clamp(index,0,Math.max(0,it.length-1));
  $('partsTitle').textContent=t(field?'finds':'pickParts')+(field?' × '+bag.length:'');
  $('bayOn').innerHTML=it.map((q,j)=>'<button aria-pressed="'+(index===j)+'" data-attached="'+j+'">'+(j+1)+' '+label(q)+'</button>').join('');
  for(const el of $('bayOn').children)el.onclick=()=>{index=+el.dataset.attached;refresh();canvas.focus({preventScroll:true})};
  $('loose').innerHTML=bag.map((q,j)=>'<button data-loot="'+j+'"><canvas></canvas>'+label(q)+'</button>').join('')||'<p>'+t('emptyBag')+'</p>';
  for(const [j,el] of [...$('loose').children].entries()){
   if(!bag[j])continue;
   const it=bag[j];const c=A.setup(el.firstChild,98,62);
   Junk.scrap(c,it,49,31,0,it.kind==='h'?91:57);
   el.disabled=it.kind==='h'?d.i===it.v:d.i<0||(it.kind==='w'?d.w.length>=4:d.parts.length>=5);
   el.onclick=()=>mount(j);el.onpointerdown=e=>el.setPointerCapture(e.pointerId);
   el.onpointerup=e=>{const r=canvas.getBoundingClientRect();if(e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom)mount(j,pt(e))};
  }
  redraw();
 }
 $('bayUndo').onclick=()=>{if(undo.length){[d,bag,index,dirty]=undo.pop();refresh()}};
 $('bayRemove').onclick=()=>{const it=fitted()[index];if(!it)return;snap();if(field)bag.push(it);
  if(it.kind==='w')d.w.splice(index,1);else d.parts.splice(index-d.w.length,1);refresh()};
 canvas.onpointerdown=e=>{
  const [x,y]=pt(e);if(!fitted().length||drag)return;
  let best=31,m=-1;fitted().forEach(({kind,v},j)=>{
   const k=kind==='w'?0:1,L=Math.hypot(x-v[k],y-v[k+1]-(k?0:6));if(L<best){best=L;m=j}
  });
  if(m>=0)index=m;
  const q=fitted()[index],v=q.v,k=q.kind==='w'?0:1;
  drag={id:e.pointerId,dx:m<0?0:x-v[k],dy:m<0?0:y-v[k+1]-(k?0:6)};canvas.setPointerCapture(e.pointerId);
  if(m<0){snap();drag.moved=true;move(x,y)}refresh();
 };
 canvas.onpointermove=e=>{if(drag?.id===e.pointerId){
  if(!drag.moved){snap();drag.moved=true}
  const [x,y]=pt(e);move(x-drag.dx,y-drag.dy);redraw();
 }};
 canvas.onlostpointercapture=()=>drag=null;
 canvas.onkeydown=e=>{
  const it=fitted()[index];if(!it)return;
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();$('bayRemove').click()}
  if(e.key.startsWith('Arrow')){
   e.preventDefault();if(!e.repeat)snap();
   const k=e.shiftKey?10:2,a=it.kind==='w'?0:1;
   move(it.v[a]+k*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),it.v[a+1]+(a?0:6)+k*((e.key==='ArrowDown')-(e.key==='ArrowUp')));redraw();
  }
 };
 for(const el of box.querySelectorAll('input')){
  el.oninput=()=>{if(!armed)snap();armed=true;
   if(el.id==='toolSize'){
    const it=fitted()[index];it.v[it.kind==='w'?2:3]=+el.value;
   }else d[({dockX:'x',dockY:'y',capacity:'power',soft:'spring'})[el.id]]=+el.value;
   redraw()};
  el.onchange=()=>armed=false;
 }
 function leave(){box.close();box.remove();if(!wasSaved)exit?.()}
 box.oncancel=e=>{e.preventDefault();leave()};
 $('bayX').onclick=leave;
 if(lot)$('newLot').onclick=()=>{wasSaved=true;leave();reroll()};
 if(field)$('skipBay').onclick=leave;
 else{$('dropPod').disabled=!car.pod;$('dropPod').onclick=()=>{wasSaved=true;leave();save(null)}}
 $('bolt').onclick=()=>{
  if(!field&&!M.valid({...car,pod:d})){$('fitStatus').textContent=t('invalid');return}
  d.pilot=field||undefined;
  if(!field)delete d.pilot;
  wasSaved=true;leave();click(455);save(d,bag);
 };
 refresh();$('bayX').focus({preventScroll:true});
}
window.Rescue={bay};
})();
