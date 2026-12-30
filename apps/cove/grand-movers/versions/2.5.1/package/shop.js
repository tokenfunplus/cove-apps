(()=>{
'use strict';
const $=id=>document.getElementById(id),A=Studio,M=Motor,{clamp}=M,{t}=Words;
const mounts=[[-43,-16],[15,-35],[0,29],[-12,-18],[-31,-39],[32,-47],[28,-14],[-15,3],[2,39],[-16,-11],[28,-11],[-69,-32],[39,-27],[45,-28]];
function workshop({car,img,track,modal,actions,btn,apply,click,slots,pin}){
 const presets=Array.from({length:4},(_,i)=>'<button data-load="'+i+'"><canvas></canvas>'+t('set'+i)+'</button>').join('');
 modal(t('kit')+' · '+t(car.i),`<div id="hangar">
 <div class="fixtures">${presets}</div>
 <div class="block"><canvas width="820" height="434" id="craft" tabindex="0" aria-label="${t('move')}"></canvas>
 <div id="mounts"></div></div>
 <div id="bins">${mounts.map((_,i)=>'<button data-part="'+i+'" aria-label="'+t('part'+i)+'"><canvas></canvas><span>'+t('part'+i)+'</span></button>').join('')}</div>
 <div id="kitnote" class="card" role="status"></div>
 <div id="tweaks">
 ${['tilt','ramp'].map(k=>'<label for="'+k+'">'+t(k)+' <output id="'+k+'Value"></output><input type="range" min="'+(k==='ramp'?12:-90)+'" max="'+(k==='ramp'?40:90)+'" id="'+k+'"></label>').join('')}
 </div>
 <div class="repair">${btn('undo','↶ '+t('undo'))+btn('eject','− '+t('eject'))+btn('clearKit',t('clearKit'))}</div>
 </div>`+(car.i===4?'':'<div id="saves">'+[0,1].map(i=>'<div>'+btn('pin'+i,t('storeCar')+' '+(i?'B':'A'))+btn('load'+i,'')+'</div>').join('')+'</div>')+
 actions(btn('ok',t('cancel')),btn('equip',t('equip'),'green'),btn('testRig',t('testRig')+' ▶','red')),'grin');
 let d=structuredClone(car),selected=0,drag=null,history=[];
 d.parts??=[];
 const canvas=$('craft'),buttons=[...document.querySelectorAll('[data-part]')];
 function snap(){
  history.push([structuredClone(d),selected]);if(history.length>60)history.shift();
 }
 function paint(){
  const c=A.setup(canvas,820,434),g=M.geometry(d);
  c.drawImage(A.images.wall2,0,0,820,434);c.fillStyle='#1b0e0999';c.fillRect(0,0,820,434);
  c.save();c.translate(410,245);c.scale(2.55,2.55);
  for(let i=-5;i<=5;i++)A.line(c,i*20,-76,i*20,55,'#ffe09229',.75);
  for(let i=-4;i<=3;i++)A.line(c,-100,i*20,100,i*20,'#ffe09229',.75);
  c.drawImage(A.images.wood,-165,55,330,32);
  A.shadow(c,0,57,109,10);
  A.car(c,d,g,{x:g.cx,y:g.cy,a:0,s:[],spin:[]},img);
  for(const [i,[id,x,y,r]] of d.parts.entries()){
   c.save();c.translate(x,y);
   if(i===selected){
    c.strokeStyle='#ffdb68';c.lineWidth=1.4;c.setLineDash([3,2]);c.beginPath();c.arc(0,0,21,0,7);c.stroke();c.setLineDash([]);
    if([0,1,2,3,11].includes(id)){
     c.rotate(r*Math.PI/180-(id>0?Math.PI/2:0));
     for(const [color,w] of [['#522216',4],['#fff394',2.2]]){
      A.line(c,10,0,47,0,color,w);
      for(const s of [-1,1])A.line(c,40,s*5,47,0,color,w);
     }
    }
   }
   A.oval(c,0,0,7.3,7.3,'#531f0d');A.oval(c,0,0,6.2,6.2,i===selected?'#ffcd55':'#ffedc0');
   c.fillStyle='#442012';c.font='bold 9px system-ui';c.textAlign='center';c.fillText(i+1,0,3);c.restore();
  }
  const {cx,cy}=g;
  A.oval(c,cx,cy,5,5,'#122d2c');A.oval(c,cx,cy,3,3,'#7ff1e5');
  A.line(c,cx,cy-8,cx,cy+8,'#8df8e7',.85);A.line(c,cx-8,cy,cx+8,cy,'#8df8e7',.85);
  c.restore();
  c.font='700 25px system-ui';c.fillStyle='#94f4e3';c.fillText('⊕ '+t('balance'),22,37);
  c.textAlign='right';c.fillStyle='#ffdfa5';c.fillText(d.parts.length+' / 5',791,37);
  c.textAlign='left';c.fillText(t('move'),22,423,775);
 }
 function refresh(){
  selected=clamp(selected,0,Math.max(0,d.parts.length-1));
  const q=d.parts[selected],id=q?.[0];
  $('mounts').innerHTML=Array.from({length:5},(_,i)=>'<button data-mount="'+i+'" '+(d.parts[i]?'aria-label="'+t('part'+d.parts[i][0])+' '+(i+1)+'"':'disabled')+' aria-pressed="'+(i===selected&&!!q)+'">'+(i+1)+'<canvas></canvas></button>').join('');
  for(const [i,el] of [...$('mounts').children].entries()){
   if(d.parts[i])Rig.sticker(d.parts[i][0],el.lastChild);
   el.onclick=()=>{selected=i;refresh();$('mounts').children[i].focus({preventScroll:true})};
  }
  buttons.forEach((el,i)=>{el.disabled=d.parts.length>=5;el.setAttribute('aria-pressed',i===id)});
  $('tilt').disabled=![0,1,2,3,11].includes(id);
  $('eject').disabled=$('clearKit').disabled=!q;$('undo').disabled=!history.length;
  $('tilt').value=q?.[3]??0;$('ramp').value=d.ramp??24;
  for(const k of ['tilt','ramp'])$(k+'Value').textContent=$(k).value+'°';
  $('kitnote').innerHTML=q?'<b>'+t('part'+id)+'</b> · '+(d.parts.length===5?t('full')+' ':'')+t('does'+id):t('kitHint');
  paint();
 }
 function append(i,x,y){
  if(d.parts.length>=5)return;
  snap();const [a,b]=mounts[i];x??=a;y??=b;
  if(d.parts.some(q=>q[1]===x&&q[2]===y))x=clamp(x+28,-94,94);
  selected=d.parts.push([i,x,y,0])-1;
  refresh();click(310);
 }
 function pt(e){
  const r=canvas.getBoundingClientRect();
  return [Math.round(((e.clientX-r.x)*820/r.width-410)/2.55),Math.round(((e.clientY-r.y)*434/r.height-245)/2.55)];
 }
 function move(a,b){
  const q=d.parts[selected];if(!q)return;
  q[1]=clamp(a,-94,94);q[2]=clamp(b,-72,52);paint();
 }
 canvas.onpointerdown=e=>{
  const [x,y]=pt(e);let reach=30,id=-1;
  d.parts.forEach((q,i)=>{const dist=Math.hypot(x-q[1],y-q[2]);if(dist<=reach){id=i;reach=dist}});
  if(!d.parts.length)return;
  snap();if(id>=0)selected=id;
  const q=d.parts[selected];drag={id:e.pointerId,x:id<0?0:x-q[1],y:id<0?0:y-q[2]};
  canvas.setPointerCapture(e.pointerId);if(id<0)move(x,y);refresh();
 };
 canvas.onpointermove=e=>{if(drag?.id===e.pointerId){const [x,y]=pt(e);move(x-drag.x,y-drag.y)}};
 canvas.onlostpointercapture=()=>drag=null;
 canvas.onkeydown=e=>{
  const q=d.parts[selected];if(!q)return;
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();$('eject').click()}
  if(e.key.startsWith('Arrow')){
   e.preventDefault();if(!e.repeat)snap();
   const k=e.shiftKey?8:2;
   move(q[1]+k*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),q[2]+k*((e.key==='ArrowDown')-(e.key==='ArrowUp')));$('undo').disabled=false;
  }
 };
 buttons.forEach((el,i)=>{
  Rig.sticker(i,el.firstChild);
  el.title=t('part'+i)+' · '+t('does'+i);
  el.onclick=()=>append(i);
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId)};
  el.onpointerup=e=>{
   const [x,y]=pt(e);
   if(Math.abs(x)<155&&y>=-96&&y<=73){
    const prevent=e=>e.stopImmediatePropagation();
    el.addEventListener('click',prevent,{once:true,capture:true});setTimeout(()=>el.removeEventListener('click',prevent,true),100);
    append(i,clamp(x,-94,94),clamp(y,-72,52));
   }
  };
 });
 document.querySelectorAll('[data-load]').forEach((el,i)=>{
  Rig.sticker([0,3,4,2][i],el.firstChild);
  el.onclick=()=>{snap();const kit=M.build(i);d.parts=kit.parts;d.ramp=kit.ramp;selected=0;refresh();click()};
 });
 for(const k of ['tilt','ramp']){
  const el=$(k);let changed=false;
  el.onchange=()=>{changed=false};
  el.oninput=()=>{if(!changed){snap();changed=true}
   if(k==='tilt')d.parts[selected][3]=+el.value;else d.ramp=+el.value;
   $(k+'Value').textContent=el.value+'°';$('undo').disabled=false;paint()};
 }
 $('eject').onclick=()=>{snap();d.parts.splice(selected,1);refresh()};
 $('undo').onclick=()=>{if(history.length){[d,selected]=history.pop();refresh()}};
 $('clearKit').onclick=()=>{snap();d.parts=[];refresh()};
 if(car.i!==4)for(let i=0;i<2;i++){
  const label=()=>{const s=slots[i];$('load'+i).textContent=s?'↗ '+t(s.i)+' · '+(s.parts?.length||0):'—';$('load'+i).disabled=!s};
  label();$('pin'+i).onclick=()=>{pin(i,structuredClone(d));label();click(488)};
  $('load'+i).onclick=()=>{snap();d=structuredClone(slots[i]);d.parts??=[];selected=0;refresh()};
 }
 $('equip').onclick=()=>apply(d,false);$('testRig').onclick=()=>apply(d,true);
 refresh();
}
window.BoltShop={workshop};
})();
