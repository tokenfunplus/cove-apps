// Artwork, play previews and the pack counter in the league.
globalThis.Elements=(()=>{
 'use strict';
 const {t}=L10n;
 const colors=['#ffeb39','#79eeff','#ffa0fc','#ff9045'];
 const shadows=['#076465','#1349b1','#7014a2','#ad1c0c'];
 const marks=['ϟ','❄','✦','♨'];
 const statNames={hit:'hit',heal:'heal',block:'block',stars:'star'};
 const descriptions=['Play second in a combo for an extra bonus.','Play on the first beat to trigger the bonus.',
  'Start the beat off camera to trigger the bonus.','Start the beat at 6 HP or less to trigger the bonus.'];
 const shouts=['Storm surge!','Instant freeze!','Starfall strikes!','Blaze ignited!'];
 const lines=['What a combo! The storm powers up {0}!','{0} opens with a blast of ice!',
  'Out of frame, into the fight! Here comes {0}!','Still standing! {0} flares up!'];
 const packOf=id=>Math.floor(Packs.index(id)/4);
 const theme=p=>'--ink:'+colors[p]+';--wash:'+shadows[p]+';';
 const pos=i=>(.45+i%4*33.03)+'% '+(.45+Math.floor(i/4)*33.03)+'%';
 const tile=i=>'<i class="element-print" aria-hidden="true" style="--pos:'+pos(i)+'"></i>';
 const gain=id=>{
  const {stat,amount}=Packs.bonus(id);
  return t('+1 '+statNames[stat]).replace('1',String(amount));
 };
 const label=id=>[t('Combo finish'),t('Open first'),t('Off air'),'HP≤6'][packOf(id)]+' '+gain(id);
 const title=(p)=>marks[p]+' '+t(Packs.sets[p].name);
 const stats=(id,card)=>{
  const range=card.conditional;
  const numeric=(value,stat)=>range?.stat===stat?value+'–'+(value+range.amount):value;
  const keys=Object.keys(statNames).filter(stat=>card[stat]&&stat!==card.stat);
  const ordered=[card.stat,...keys];
  return ordered.map(k=>{
   const value=numeric(card[k],k);
   if(k==='stars')return value+' ★';
   if(L10n.lang==='en')return k[0].toUpperCase()+k.slice(1)+' '+value;
   return t('+1 '+statNames[k]).replace('+1',value);
  }).join(' · ');
 };
 function preview(board,id,linked,step,resolved){
  const card=resolved?Circuit.effect(board,0,id,linked,step):Circuit.forecast(board,0,id,linked,step);
  const active=!card.conditional&&Packs.active(board,0,id,linked,step);
  return {text:stats(id,card),active,maybe:!!card.conditional};
 }
 function entry(p){
  const filled=p!=null;
  return '<button class="pack-pick" data-act="packs" style="'+theme(p??0)+'"><span class="swatches">'+
   [0,1,2,3].map(i=>tile(filled?p*4+i:[0,5,8,14][i])).join('')+
   '</span><span><small>'+t('Card packs')+'</small><b>'+(filled?title(p):'＋ '+t('Equip pack'))+'</b></span><strong>❯</strong></button>';
 }
 function view(p,fromHome,selected){
  const pack=Packs.sets[p];
  const tabs=Packs.sets.map((s,i)=>'<button class="suit" data-act="suit-'+i+'" aria-pressed="'+(p===i)+'" style="'+theme(i)+'">'+
   tile(i*4+[0,1,1,2][i])+'<b>'+t(s.name)+'</b></button>').join('');
  const cards=pack.ids.map((id,i)=>{
   const c=Roar.cards[id];
   return '<button class="print" style="--n:'+i+'" data-act="demo-'+i+'" aria-label="'+t(c.name)+', '+t(c.text)+', '+label(id)+'">'+
    '<span class="picture">'+tile(p*4+i)+'<em>'+t(c.type)+'</em><span class="print-play">▶</span></span>'+
    '<span class="print-caption"><b>'+t(c.name)+'</b><span>'+t(c.text)+'</span><strong>'+marks[p]+' '+gain(id)+'</strong></span></button>';
  }).join('');
  return '<div class="pack-counter" style="'+theme(p)+'"><div class="suits">'+tabs+'</div>'+
   '<div class="pack-brief"><h3>'+title(p)+'</h3><p>'+t(descriptions[p])+'</p></div>'+
   '<div class="pack-display"><div class="prints">'+cards+'</div><canvas aria-hidden="true" id="tryAura"></canvas><canvas aria-hidden="true" id="tryFx"></canvas></div>'+
   '<div class="pack-footer"><div><b>▶ '+t('Try a card')+'</b><p>'+t('Four cards join your deck. Start with one Hit and one Show from the pack.')+'</p></div>'+
   (selected!=null?'<button data-act="unpack" class="outline">'+t('Remove pack')+'</button>':'')+
   '<button data-act="equip" class="primary">'+t(fromHome?'Equip for Arcade':'Equip pack')+' ❯</button></div></div>';
 }
 function notes(board){
  const p=board.pack;
  if(p==null)return '';
  const set=Packs.sets[p];
  return '<div class="pack-notes" style="'+theme(p)+'"><b>'+title(p)+'</b> · '+t(descriptions[p])+
   '<div>'+set.ids.map(id=>'<span>'+tile(Packs.index(id))+'<span>'+t(Roar.cards[id].name)+'<small>'+gain(id)+'</small></span></span>').join('')+
   '</div><small>'+[1,2].map(i=>L10n.name(i)+' · '+title(board.packs[i])).join(' / ')+'</small></div>';
 }
 let rehearsal=false,timer;
 function leave(){
  if(!rehearsal)return;
  clearTimeout(timer);rehearsal=false;
  BurstFX.clear();Impact.init(document.getElementById('fx'));
 }
 function demo(p,i){
  const id=Packs.sets[p].ids[i],el=document.querySelector('[data-act="demo-'+i+'"]');
  const fx=document.getElementById('tryFx');
  if(!fx||!id||!el)return;
  clearTimeout(timer);
  rehearsal=true;
  Impact.init(fx);
  const box=el.querySelector('.picture').getBoundingClientRect(),area=fx.getBoundingClientRect();
  const a=[(box.x+box.width*.5-area.x)/area.width,(box.y+box.height*.51-area.y)/area.height];
  const hit=Roar.cards[id].hit;
  const dest=[a[0]>.5?.14:.86,Math.max(.18,a[1]-.08)];
  const duration=hit?445:265;
  BurstFX.cast(document.getElementById('tryAura'),p,a,1,true);
  if(hit)Impact.launch(a,dest,id,duration,true,true);
  else Impact.charm(a,id,true);
  Foley.spell(p,true,false);
  if(!Stage.reduce())el.animate([{scale:'1'},{scale:'.94',offset:.22},{scale:'1.045',rotate:'-1deg',offset:.49},{scale:'1'}],{duration:415});
  timer=setTimeout(()=>{
   if(!fx.isConnected||document.hidden)return;
   if(hit)Impact.smash(dest,'combo',15);
   Foley.spell(p,true,true);
  },duration);
 }
 return Object.freeze({colors,shadows,marks,packOf,pos,label,title,stats,preview,entry,view,notes,leave,demo,
  shout:p=>t(shouts[p]),line:id=>t(lines[packOf(id)],t(Roar.cards[id].name))});
})();

// A single, short-lived background burst belongs to the strongest card per beat.
// Keep the central action, captions and score plates free of foreground debris.
globalThis.BurstFX=(()=>{
 'use strict';
 const tau=Math.PI*2,ink='#130d2c',cos=Math.cos,sin=Math.sin;
 let c,frame=0,w,h;
 const rand=n=>{const v=sin(n*357.43+5.7)*4081;return v-Math.floor(v)};
 const ease=t=>1-(1-Math.min(1,t))**3;
 function clear(){
  cancelAnimationFrame(frame);frame=0;
  if(c)c.clearRect(0,0,w,h);
  c=null;
 }
 function polygon(points,fill,outline=0){
  c.beginPath();
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.closePath();
  if(outline){c.strokeStyle=ink;c.lineWidth=outline;c.stroke()}
  c.fillStyle=fill;c.fill();
 }
 function spark(x,y,r,color){
  c.save();c.translate(x,y);c.scale(r,r);
  polygon([0,-1.35,.19,-.16,1,0,.18,.2,0,1.35,-.17,.2,-1,0,-.14,-.15],color);
  c.restore();
 }
 function storm(t,x,y,u){
  const reach=ease(t*2.4);
  for(let k=0;k<5;k++){
   const endX=(k+.18)*.245*w;
   const n=k*33+Math.floor(t*7)*23;
   c.beginPath();c.moveTo(endX,-10);
   for(let j=1;j<=11;j++){
    const f=reach*j/11;
    c.lineTo(endX+(x-endX)*f+(rand(n+j)-.5)*u*.19*(1-f),f*y);
   }
   for(const [stroke,size] of [['#05c3ce91',.051],['#ffe325',.022],['#ffffef',.009]]){
    c.strokeStyle=stroke;c.lineWidth=u*size;c.stroke();
   }
  }
  for(let k=0;k<23;k++){
   const a=k*2.4,r=reach*(.15+rand(k)*.43)*u;
   spark(x+r*cos(a),y+r*sin(a)*.76,u*(.004+.015*rand(k+3)),k%2?'#fffbd3':'#62ffef');
  }
 }
 function frost(t,x,y,u){
  for(let k=0;k<24;k++){
   const up=k>11,py=up?h:0,px=(k%12+.1)*w/11.4,part=Math.min(1,Math.max(0,(t-rand(k+2)*.11)*3.9));
   const span=(up?.16:.13)+rand(k)*.18;
   const a=u*.075,b=ease(part)*h*span*(1-.25*t);
   c.save();c.translate(px,py);c.rotate((up?Math.PI:0)+.55*(px/w-.5));c.scale(1,1-t*t*.56);
   polygon([-a,0,-a*.51,b*.62,0,b,a*.88,b*.39,a,0],'#4ebefb',u*.006);
   polygon([-a*.74,0,0,b,a*.16,b*.3],'#eaffff');
   polygon([0,b,a*.18,b*.31,a*.72,b*.4],'#96ffff');
   c.restore();
  }
  for(let j=0;j<34;j++){
   const a=rand(j+8)*tau,r=ease(t)*u*(.22+rand(j)*.94);
   c.save();c.translate(x+cos(a)*r,y+sin(a)*r*.68+t*t*h*.27);c.rotate(j+t*7);
   const size=u*(.008+.018*rand(9*j));
   polygon([0,-size*1.6,size*.68,0,0,size,-size*.31,0],j%3?'#c1f4ff':'#44bafb',1);
   c.restore();
  }
 }
 function space(t,x,y,u){
  c.save();c.translate(x,y);c.rotate(-.28);
  for(let k=0;k<3;k++){
   c.save();c.scale(1,.37+k*.07);c.rotate((t+k)*3.8);
   c.beginPath();c.arc(0,0,u*(.29+.13*k+ease(t)*.28),0,4.2);
   c.lineWidth=u*.016;c.strokeStyle=['#f858ee','#937afb','#fff5a5'][k];c.stroke();
   c.restore();
  }
  for(let j=0;j<44;j++){
   const a=j*2.4+t*.46,r=(.12+rand(j+2)*1.28)*u*(.18+ease(t)*.85);
   c.save();c.rotate(a);
   polygon([r*.61,0,r,u*.006,r,-u*.006],j%2?'#ffd75f':'#ff8bff');
   spark(r,0,u*(.007+.022*rand(j+9)),j%3?'#ffffce':'#ff99fb');
   c.restore();
  }
  c.restore();
 }
 function blaze(t,x,y,u){
  const scale=ease(t*3);
  for(let j=0;j<22;j++){
   c.save();
   const sx=w*(j+.4)/22,tilt=.32*sin(j*2.7+t*5),dy=scale*h*(.12+.22*rand(j)+.21*Math.abs(sx/w-.5));
   c.translate(sx,h+1);c.rotate(tilt);c.scale(w/18,dy*(1-.33*t));
   for(let k=0;k<3;k++){
    c.beginPath();c.moveTo(-.75,0);c.bezierCurveTo(-.85,-.51,.26,-.59,-.06,-1);
    c.bezierCurveTo(.81,-.76,.25,-.38,.76,-.53);c.quadraticCurveTo(.53,-.3,.76,0);
    c.fillStyle=['#cf193d','#ff6110','#ffdd33'][k];c.fill();c.scale(.68,.71);
   }
   c.restore();
  }
  for(let j=0;j<49;j++){
   const f=(t+rand(j))%1;
   c.save();c.translate(w*rand(4+j)+.086*u*sin(f*6+j),h-f*h*.8);c.rotate(.4+sin(f*4.5+j)*.7);
   const z=u*(1-f)*.026;
   polygon([0,-z*2.8,z*.5,0,0,z*1.4,-z*.5,0],j%3?'#fff494':'#ff6b21');c.restore();
  }
 }
 function cast(canvas,p,origin,rate=1,demo=false){
  clear();
  if(!canvas||Stage.reduce()||document.hidden)return;
  w=canvas.clientWidth;h=canvas.clientHeight;
  if(!w||!h)return;
  const ratio=Math.min(1.55,devicePixelRatio||1);
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  c=canvas.getContext('2d');c.setTransform(ratio,0,0,ratio,0,0);c.lineJoin='round';
  const x=origin[0]*w,y=origin[1]*h,u=Math.min(h,w*.5),color=Elements.colors[p];
  const fade=c.createRadialGradient(x,y,0,x,y,Math.max(w,h)*.69);
  fade.addColorStop(0,color+'18');fade.addColorStop(.52,color+'25');fade.addColorStop(1,color+'a9');
  const start=performance.now(),paint=[storm,frost,space,blaze][p];
  const tick=now=>{
   const t=Math.max(0,(now-start)/(875*rate));
   if(t>=1||!canvas.isConnected||document.hidden||Stage.reduce())return clear();
   c.clearRect(0,0,w,h);c.save();
   c.globalAlpha=Math.min(1,t*10)*(1-t*t)**2*(demo?.66:.84);
   c.fillStyle=fade;c.fillRect(0,0,w,h);
   paint(t,x,y,u);
   c.restore();frame=requestAnimationFrame(tick);
  };
  frame=requestAnimationFrame(tick);
 }
 return Object.freeze({cast,clear});
})();
