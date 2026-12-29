'use strict';
// Sites, adaptations and organ combinations share the dive's save slot.
// A previous-version dive receives a local chart at its current position.
const Voyage=(()=>{
 const {sin,cos,PI,min,max,hypot}=Math;
 const wrap=(x,n)=>(x%n+n)%n;
 const types=[0,1,2, 3,0,1, 1,3,2, 2,0,3];
 const pairs=[['fin','barb'],['lure','jaw'],['heal','shell'],['pulse','phase']];
 const count=s=>s?.voyage?.sites?.filter(q=>q.done).length||0;
 const owns=(s,n)=>s.voyage.mods.includes(n);
 const combo=(s,n)=>pairs[n].every(k=>s.genes[k]>0);
 const newLog=s=>({cycle:s.cycle,zone:-1,selected:0,mods:[],sites:[],earned:[],choice:false,echo:0,meals:0,solar:false,comboMask:0,trace:0});
 function init(s){
   if(!s)return;
   if(!s.voyage||s.voyage.cycle!==s.cycle){s.voyage=newLog(s);s.leafVeil=0}
   const v=s.voyage,p=s.p;
   if(s.zone===v.zone||s.zone>=4)return v;
   v.selected=0;v.zone=s.zone;v.trace=0;v.choice=false;
   const a=s.stage===0&&s.age<.1?-.14:s.aim+.16*sin(s.seed);
   v.sites=[0,1,2].map((n)=>{
     const id=n+3*s.zone,type=types[id],dir=a+[0,2.26,-1.93][n],d=[12.4,21.5,28][n]*p.r;
     const site={x:p.x+d*cos(dir),y:p.y+d*sin(dir),id,type,dir,unit:p.r,done:false,step:0,lit:false,ever:false,items:[]};
     const num=[3,3,2,4][type];
     for(let i=0;i<num;i++){
      const theta=dir+i*(id%2?1:-1)*2*PI/num;
      const forward=type===0?i*4.8:type===2?i*6.5:cos(theta)*(type===1?3.2:4.6);
      const side=type===0?sin(i*1.9)*1.8:type===2?i*1.35:sin(theta)*(type===1?3.2:4.6);
      const x=site.x+p.r*(forward*cos(dir)-side*sin(dir)),y=site.y+p.r*(forward*sin(dir)+side*cos(dir));
      site.items.push({x,y,x0:x,y0:y,index:i,r:p.r*.43,a:theta,taken:false});
     }
     return site
   })
   return v
 }
 function task(q,p){
  if(!q||q.done)return null;
  if(q.type===1&&!q.lit)return q;
  const free=q.items.filter(m=>!m.taken);
  if(q.type===0||q.type===2)return free[0];
  return free.reduce((a,b)=>!a||Sea.dist(a,p)>Sea.dist(b,p)?b:a,null)
 }
 function track(s,n){
   const v=init(s);if(v&&v.sites[n]&&!v.sites[n].done){v.selected=n;v.trace=4;return true}return false
 }
 function pick(s,k){
  const v=init(s);
  if(!v.choice||!Number.isInteger(k)||k<2*s.zone||k>2*s.zone+1)return false;
  v.choice=false;v.mods.push(k);s.p.inv=max(s.p.inv,2.6);s.p.hp=min(100,s.p.hp+20);
  s.p.pc=s.p.cd=0;v.trace=3;return true
 }
 function flash(s,k,emit){
  const p=s.p;
  emit('adapt',{x:p.x,y:p.y,r:p.r,kind:k})
 }
 function harvest(s,q,emit){
   const p=s.p,v=s.voyage;
   q.done=true;q.time=s.age;v.earned.push(q.id);
   const n=count(s);
   s.score+=180*(1+s.zone)+n*60;p.hp=min(100,p.hp+(n===3?40:12));p.inv=max(1.4,p.inv);p.pc=p.cd=0;
   if(n===2)v.choice=true;
   if(n===3)s.reroll=max(1,s.reroll+1);
   let nearest=Infinity;
   v.sites.forEach((site,i)=>{const d=Sea.dist(site,p);if(!site.done&&d<nearest){v.selected=i;nearest=d}})
   v.trace=3;emit('site',q,n)
 }
 function explore(s,dt,cast,emit){
   const v=s.voyage,p=s.p;
   if(s.apex||s.cleared||s.dead||v.choice)return;
   for(const q of v.sites){
    if(q.done)continue;
    const unit=q.unit,d=Sea.dist(q,p);
    if(d>26*unit+8*p.r)continue;
    const near=d<5*p.r;
    if(near&&!q.ever){q.ever=true;if(q.type===1&&!q.lit)p.pc=0;if(q.type===2)p.cd=0}
    if(q.type===1&&!q.lit){
     if(cast&&d<6.4*p.r){q.lit=true;v.selected=q.id%3;emit('unlock',q)}
     continue
    }
    for(const item of q.items){
     if(item.taken)continue;
     const u=item.index;
     if(q.type===0){
       const wave=sin(s.age*(.86+.13*s.zone)+.73*u)*unit*(.35+s.zone*.32);
       item.x=item.x0-sin(q.dir)*wave;item.y=item.y0+cos(q.dir)*wave
     }
     if(q.type===1||q.type===3){
       const angle=item.a+s.age*(q.type===3?.63:.36);
       const ring=q.type===3?4.5+1.29*sin(s.age*1.75+u*3.4):3+.6*sin(s.age*2+u*1.7);
       item.x=q.x+cos(angle)*unit*ring;item.y=q.y+sin(angle)*unit*ring;
       if(q.type===3&&cast&&near)q.stop=2;
       if(q.stop>0){item.a-=dt*.63;item.x=q.x+cos(angle)*unit*2;item.y=q.y+sin(angle)*unit*2}
     }
     if((q.type===0||q.type===2)&&u!==q.step)continue;
     if(q.type===2&&!p.dash)continue;
     if(Sea.dist(p,item)>(q.type===3||q.type===1?1.47:1.88)*p.r)continue;
     item.taken=true;q.step++;v.selected=q.id%3;
     s.score+=35*(1+s.zone);p.hp=min(100,p.hp+2);
     if(q.type===2)p.cd=0;
     if(q.type===1||q.type===3){p.bite=.245;p.gulp=.60;p.meal=.55}
     emit('spark',item,q.type);
     if(q.step===q.items.length){harvest(s,q,emit);return}
    }
    if(q.stop>0)q.stop-=dt;
   }
 }
 function shock(s,r,sec,force){
   const p=s.p;
   for(const e of s.life){
    const d=max(.001,Sea.dist(e,p));
    if(e.gone||d>p.r*r+e.r)continue;
    e.cast=0;e.burst=0;e.stun=max(e.stun,sec);
    e.vx=(e.x-p.x)/d*p.r*force;e.vy=(e.y-p.y)/d*p.r*force
   }
   s.shots=s.shots.filter(x=>Sea.dist(x,p)>p.r*r)
 }
 function onGene(s,emit){
   const v=init(s);
   for(let n=0;n<pairs.length;n++)if(combo(s,n)&&!(v.comboMask&(1<<n))){
    v.comboMask|=1<<n;emit('link',s.p,n)
   }
 }
 function step(s,input,dt,emit=()=>{}){
  const v=init(s),p=s.p;
  if(v.choice||s.offers.length||s.dead||s.cleared)return;
  let cast=false,dashed=false;
  s.leafVeil=max(0,(s.leafVeil||0)-dt);
  v.trace=max(0,v.trace-dt);
  if(v.echo>0&&(v.echo-=dt)<=0){
   shock(s,7.6,1.45,4.6);s.wave=.72;s.wx=p.x;s.wy=p.y;flash(s,4,emit)
  }
  if(owns(s,5)&&!s.apex)for(const e of s.life){
   const d=Sea.dist(e,p);
   if(d<p.r*6&&Sea.canEat(s,e)){const k=dt*1.27*(1-d/(6*p.r));e.x+=(p.x-e.x)*k;e.y+=(p.y-e.y)*k}
  }
  if(combo(s,0)&&p.dash>0)for(const e of s.life){
   if(Sea.dist(p,e)<p.r*1.81+e.r&&e.hurt<=0){e.stun=max(e.stun,.78);e.hurt=.23;e.r*=.89}
  }
  if(combo(s,1))for(const e of s.life){
   if(e.stun>0&&Sea.isFood(s,e)&&Sea.dist(e,p)<4.3*p.r){e.x+=(p.x-e.x)*dt*4;e.y+=(p.y-e.y)*dt*4}
  }
  Sea.step(s,input,dt,(key,e,val)=>{
    if(key==='dash')dashed=true;
    if(key==='bloom')Rescue.bloom(s,e);
    if(key==='pulse'){
      cast=true;v.trace=2.7;
      if(owns(s,2)){s.leafVeil=2.5;p.hp=min(100,p.hp+9);flash(s,2,emit)}
      if(owns(s,4))v.echo=.92;
      if(combo(s,3))p.inv=max(p.inv,1.15)
    }
    if(key==='dash'&&owns(s,0)){shock(s,4.6,.96,-1);flash(s,0,emit)}
    if(key==='hurt'){
      if(owns(s,3)){shock(s,5.8,1.4,12);flash(s,3,emit)}
      if(p.hp<=0&&owns(s,6)&&!v.solar){
        p.hp=46;p.inv=4;v.solar=true;shock(s,8,2.3,14);flash(s,6,emit)
      }else if(p.hp>0&&combo(s,2)){p.hp=min(100,p.hp+4)}
    }
    if(key==='bite'&&!e.boss){
      if(owns(s,7))p.cd=0;
      if(owns(s,1)&&++v.meals%3===0){
       for(let i=0;i<4;i++){
        const a=p.a+(i-1.5)*.82,d=2.75*p.r;
        s.food.push({x:p.x+cos(a)*d,y:p.y+sin(a)*d,r:p.r*.245,seed:i+.5,rare:true,pull:.8})
       }
       flash(s,1,emit)
      }
    }
    emit(key,e,val)
  });
  init(s);
  if(!s.offers.length&&!s.dead&&!s.cleared){
   explore(s,dt,cast,emit);
   if(!s.voyage.choice){
    Rescue.step(s,dt,cast,emit);
    Benthos.step(s,dt,cast,dashed,emit)
   }
  }
 }
 return {init,step,task,count,pick,track,combo,pairs,types,onGene}
})();
