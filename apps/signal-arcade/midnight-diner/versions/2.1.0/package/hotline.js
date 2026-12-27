"use strict";
// A short service can be played from the title without advancing any night.
// Every lane has its own velocity, cue order, timing window and burn state.
const Rush=(()=>{
 const clip=Rules.clamp;
 const verbs=[
  "STIR|搅汤|混ぜる","STACK|叠放|重ねる","TOSS|颠锅|返す","CUT|切片|切る",
  "POUR|调饮|注ぐ","FLIP|翻面|返す","PRESS|合模|挟む","SCOOP|捞起|すくう"
 ];
 const close=["LIFT|挑面|麺上げ","WRAP|打包|包む","PLATE|装盘|盛る","ROLL|卷起|巻く","TOP|装饰|飾る","SAUCE|刷酱|塗る","OPEN|开模|開く","DIP|蘸料|つける"];
 function make(list,seed,skills={}){
  const lanes=list.map((g,i)=>{
    const f=g.family;
    return {g,i,f,stage:0,steps:g.id===5?6:4,progress:0,rest:.33+i*.72,score:0,errors:0,delay:0,flash:0,mark:"",
      fire:false,light:false,delivered:false,done:false,tint:0,targets:[.53,.63,.76,.45,.59,.56].map((v,j)=>clip(v+((f*3+i+j*seed)%5)*.035-.04,.36,.83))};
  });
  return {lanes,t:0,completed:false,active:false,seed,chain:0,peak:0,orders:[],focus:0,
   freeze:skills.focus||1,helpers:skills.helpers??1,pace:skills.pace||1,
   width:.12+(skills.studio||0)*.01,flame:seed%lanes.length,blackout:!!skills.outage,
   auto:!!skills.charged,events:[],hazard:skills.hazard!==false,shock:false};
 }
 function signal(q){return q.fire?"FIRE!|灭火！|消火！":q.light?"FUSE!|通电！|復旧！":q.stage===q.steps-1?close[q.f]:verbs[q.f]}
 const target=q=>q.targets[q.stage]||.6;
 const grade=q=>Math.round(q.score/q.steps);
 function mark(o,q,n,text){
   if(n<57)q.errors++;
   q.mark=text;
   q.tint=n>=83?2:n>=57?1:0;
   q.flash=.56;q.score+=n;q.stage++;q.progress=0;
   q.rest=.42+.11*q.i;
   o.chain=n>=83?o.chain+1:0;
   o.peak=Math.max(o.peak,o.chain);
   if(q.stage===q.steps){q.done=true;o.orders.push(q.i);q.mark="SERVED|出餐|完成";q.tint=grade(q)>=57?2:0}
   o.events.push({lane:q.i,n,combo:o.chain});
   if(o.orders.length===o.lanes.length)o.completed=true;
 }
 function save(o,q){
  q.fire=false;q.light=false;q.mark="SAVED!|救场！|救出！";q.flash=.55;q.tint=2;q.delay=.1;
  o.events.push({lane:q.i,n:100,combo:o.chain});
 }
 function press(o,lane){
  if(!o.active||o.completed)return false;
  const q=o.lanes[lane];
  if(!q||q.done||q.delay>0||q.rest>0)return false;
  if(q.fire||q.light){save(o,q);return true}
  const d=q.progress-target(q);
  const n=clip(Math.round(128-65*Math.abs(d)/o.width),0,100);
  const text=n>=87?"PERFECT!|完美！|完璧！":n>=57?"GOOD|不错|成功":d>0?"LATE|晚了|遅い":"EARLY|早了|早い";
  mark(o,q,n,text);return true;
 }
 function helper(o){
  if(!o.active||o.completed||!o.helpers)return false;
  const q=o.lanes.filter(x=>!x.done).sort((a,b)=>Number(b.fire||b.light)-Number(a.fire||a.light)||(b.progress-target(b))-(a.progress-target(a)))[0];
  if(!q)return false;
  o.helpers--;
  save(o,q);
  mark(o,q,100,"CHEF!|帮厨！|助っ人！");
  return true;
 }
 function slow(o){
  if(!o.active||o.completed||!o.freeze||o.focus>0)return false;
  o.freeze--;o.focus=2;
  return true;
 }
 function step(o,dt){
  if(!o.active||o.completed)return;
  const slowed=Math.min(o.focus,dt);
  o.focus-=slowed;
  const tick=(dt-slowed*.65)*o.pace;
  o.t+=tick;
  if(o.blackout&&o.t>.2){
    o.blackout=false;
    const q=o.lanes.find(q=>!q.done);if(q)q.light=true;
  }
  for(const q of o.lanes){
   if(q.done)continue;
   q.flash=Math.max(0,q.flash-dt);
   q.rest=Math.max(0,q.rest-tick);
   q.delay=Math.max(0,q.delay-tick);
   if(q.rest>0||q.delay>0)continue;
   if(o.hazard&&q.stage===2&&!q.alert&&(q.i===o.flame||q.g.id===4)){
    q.alert=true;
    if(!o.auto){q.fire=q.g.id!==4;q.light=!q.fire;o.events.push({lane:q.i,n:-1,combo:0})}
   }
   const speed=.256+((q.f*13+q.stage*5+o.seed+q.i*3)%8)*.022;
   q.progress+=tick*speed*(q.fire||q.light?.54:1);
   if(q.progress>1.03){
    q.fire=false;q.light=false;
    mark(o,q,0,"BURNT|焦了|焦げた");
   }
  }
 }
 return {make,signal,grade,helper,step,press,target,slow};
})();
