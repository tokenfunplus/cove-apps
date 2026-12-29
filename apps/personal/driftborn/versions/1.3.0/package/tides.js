'use strict';
// A course uses player radii for its chart and 60 Hz physics ticks for all times.
// The record stores only the fastest swim, with an adaptively sampled wake.
const Tides=(()=>{
 const courses=[
  {
   gold:9,silver:15,
   route:[[11,0],[24,-3],[39,-4,'dash'],[52,2],[62,13],[76,16,'dash'],[89,10],[101,4],[118,4]],
   thorns:[[69,10,1.8],[94,12,2]]
  },{
   gold:15,silver:24,
   route:[[10,-3],[24,-9,'pulse'],[36,-2],[36,13],[47,23,'dash'],[61,23],[72,12,'pulse'],[72,-4],[85,-12],[100,-11,'dash'],[109,0],[109,16]],
   thorns:[[18,-6,2],[31,6,2.1],[42,19,2],[68,16,1.9],[77,0,1.9],[93,-11,2.1],[107,8,2]]
  },{
   gold:17,silver:29,
   route:[[11,0],[26,0,'dash'],[41,5,'swim',3],[47,19,'pulse'],[36,30],[21,32,'dash',2.8],[9,42],[15,57,'pulse'],[30,60],[45,57,'swim',3.5],[59,48,'dash'],[65,32],[80,30,'pulse',2.7],[94,39]],
   thorns:[[18,0,2.1],[41,12,1.9],[41,23,2.3],[27,28,1.8],[18,37,2.2],[23,58,2.2],[37,63,2],[52,52,2],[65,41,2],[73,31,2.2],[88,32,1.8]]
  },{
   gold:21,silver:36,
   route:[[11,-4],[24,-12,'dash',3],[38,-10,'pulse'],[46,3],[55,16,'swim',3],[70,21,'dash'],[83,13,'pulse'],[83,-2,'swim',3],[72,-13,'dash'],[57,-10,'pulse'],[42,5,'dash',2],[30,16],[15,17,'swim',3.2],[6,29,'pulse'],[14,42,'dash'],[32,44]],
   thorns:[[18,-8,2],[32,-12,1.9],[42,-5,2.1],[51,9,1.9],[62,21,2],[78,18,2.2],[81,5,1.8],[77,-8,2.3],[64,-12,1.9],[50,-4,2.2],[38,12,1.8],[22,18,2],[11,23,1.9],[10,36,2.1],[23,44,2.3]]
  }
 ];
 const ticks=s=>s.race.frames+s.race.penalty;
 const medal=(zone,time)=>!time?0:time<=courses[zone].gold*60?3:time<=courses[zone].silver*60?2:1;
 const completed=records=>courses.filter((_,i)=>records?.[i]?.time>0).length;
 function create(zone,record){
  const s=Sea.create(48019+zone,'race'),p=s.p,course=courses[zone];
  s.zone=s.region=zone;
  s.life=[];s.terrain=[];s.food=[];
  s.genes.fin=1;s.genes.pulse=1;
  p.inv=0;
  p.a=s.aim=Math.atan2(course.route[0][1],course.route[0][0]);
  const gates=course.route.map(([x,y,kind='swim',swing=0],i)=>{
   const last=course.route[i-1]||[0,0],next=course.route[i+1]||[x,y];
   const a=Math.atan2(next[1]-last[1],next[0]-last[0]);
   return {x:x*p.r,y:y*p.r,x0:x*p.r,y0:y*p.r,dx:-Math.sin(a)*swing*p.r,dy:Math.cos(a)*swing*p.r,
    r:p.r*(zone===0?2.85:kind==='pulse'?2.75:2.4),kind:i===course.route.length-1?'finish':kind}
  });
  const hazards=course.thorns.map(([x,y,r])=>({x:x*p.r,y:y*p.r,r:r*p.r,spent:false}));
  s.race={index:0,gates,hazards,frames:0,penalty:0,record,interval:6,samples:[0,0],splits:[],flash:0};
  return s
 }
 function sample(s){
  const r=s.race;
  // Holding the last point for a time penalty keeps the ghost's splits honest.
  while(r.samples.length/2*r.interval<=ticks(s)){
   if(r.samples.length>=1200){
    r.samples=r.samples.filter((_,i)=>i%4<2);r.interval*=2;
    continue
   }
   r.samples.push(Math.round(s.p.x),Math.round(s.p.y))
  }
 }
 function ghost(s){
  const r=s.race,rec=r.record;
  if(!rec?.samples?.length||!rec.interval||ticks(s)>=rec.time)return null;
  const t=ticks(s)/rec.interval,pts=rec.samples,i=Math.min(pts.length-4,Math.floor(t)*2);
  if(i<0)return null;
  const x=pts[i],y=pts[i+1],dx=pts[i+2]-x,dy=pts[i+3]-y;
  const f=(ticks(s)-i/2*rec.interval)/Math.max(1,Math.min(rec.interval,rec.time-i/2*rec.interval));
  return {x:x+dx*f,y:y+dy*f,a:Math.atan2(dy,dx)}
 }
 function save(s,records){
  const r=s.race,time=ticks(s);
  if(!s.cleared||records[s.zone]?.time<=time)return false;
  const samples=r.samples.slice();
  if(time%r.interval)samples.push(Math.round(s.p.x),Math.round(s.p.y));
  records[s.zone]={time,splits:r.splits.slice(),interval:r.interval,samples};
  return true
 }
 function step(s,input,dt,emit=()=>{}){
  const r=s.race,p=s.p;
  if(s.cleared||!r.frames&&!input.dash&&!input.pulse&&!input.x&&!input.y)return;
  r.frames++;s.age=r.frames/60;s.wave=Math.max(0,s.wave-dt);r.flash=Math.max(0,r.flash-dt);
  let cast=false;
  Sea.swim(s,input,dt,(k,e)=>{
   if(k==='pulse'){cast=true;p.pc=1.35}
   if(k==='dash')p.cd=1.05;
   emit(k,e)
  });
  for(const [i,g] of r.gates.entries()){
   if(!g.dx&&!g.dy)continue;
   const motion=Math.sin(s.age*1.8+i*2.5);
   g.x=g.x0+motion*g.dx;g.y=g.y0+motion*g.dy
  }
  for(const thorn of r.hazards){
   if(thorn.spent)continue;
   const d=Sea.dist(thorn,p);
   if(cast&&d<Sea.reach(s)){thorn.spent=true;emit('disperse',thorn)}
   else if(d<=thorn.r&&!p.dash){
    thorn.spent=true;r.penalty+=90;p.hurt=.34;emit('sting',thorn)
   }
  }
  sample(s);
  const gate=r.gates[r.index];
  // Leave a short margin after a dash or early pulse to accommodate touch input.
  const ok=gate.kind==='dash'?p.dash>0||p.cd>.76:gate.kind==='pulse'?p.pc>1.06:true;
  if(!ok||Sea.dist(gate,p)>gate.r)return;
  p.pc=p.cd=0;r.index++;r.splits.push(ticks(s));r.flash=.98;
  if(r.index===r.gates.length)s.cleared=true;
  emit('gate',gate,r.index)
 }
 return {courses,create,step,medal,ticks,completed,ghost,save}
})();
