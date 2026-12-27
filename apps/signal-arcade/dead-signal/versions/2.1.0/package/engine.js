// Simulation units are seconds and 1280 x 720 stage coordinates. Rendering does
// not consume the seeded RNG, so a daily seed also works at lower frame rates.
const Signal = (() => {
  const D=Dial, tau=Math.PI*2, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const direction=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
  const offset=(p,a,r)=>({x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r});
  const nearest=(p,targets,r=1e4,excluded=null)=>{
    let target;
    for(const e of targets)if(e.hp>0 && !excluded?.has(e)){
      const n=dist(p,e);if(n<r){target=e;r=n}
    }
    return target;
  };
  function profile(old={}){
    const clean=(n,max=1e8)=>Number.isFinite(n)?clamp(Math.floor(n),0,max):0;
    const arr=(key,n,max)=>Array.from({length:n},(_,i)=>clean(old?.[key]?.[i],max));
    return {deliveries:clean(old.deliveries),syncs:clean(old.syncs),coins:clean(old.coins),badge:clean(old.badge,12),wins:clean(old.wins),rescues:clean(old.rescues),kills:clean(old.kills),
      language:clean(old.language,2),sound:old.sound!==false,hero:clean(old.hero,9),
      ranks:arr("ranks",66,5),specs:arr("specs",10,1),high:arr("high",5,1e9),seen:arr("seen",40,4),
      survivors:arr("survivors",8,1),bosses:arr("bosses",12,1),best:clean(old.best),daily:clean(old.daily),dailyScore:clean(old.dailyScore,1e9)};
  }
  function cost(profile,n){return (profile.ranks[n]+1)*(n<60?8:14)}
  function train(profile,n){
    const price=cost(profile,n);
    if(profile.ranks[n]>=5||profile.coins<price)return false;
    profile.coins-=price;profile.ranks[n]++;return true;
  }
  function open(profile,id){return id<8||id===8&&profile.rescues>=3||id===9&&profile.best>=3}
  function stat(mod){return mod<50?D.effects[mod]:[D.classStats[(mod-50)%5],D.classValues[(mod-50)%5]]}
  function modName(mod){
    if(mod<50)return D.mods[mod];
    return D.family[(mod-50)/5|0].split("|").map((name,i)=>name+" "+D.statNames[stat(mod)[0]].split("|")[i]).join("|");
  }
  function create({profile:save,mode=0,players=[0],seed=Date.now(),day=0,emit=()=>{}}){
    const daily=mode===2,quick=mode===3;
    let state=daily?day:seed|0;
    function rnd(n=1){state=(Math.imul(state,1664525)+1013904223)>>>0;return (state/4294967296)*n}
    const num=n=>rnd(n)|0;
    const base=daily?profile():save;
    function player(id,i){
      const H=D.heroes[id],stats=Array(20).fill(0),rank=base.ranks.slice(id*6,id*6+6);
      stats[0]=rank[0]*5;stats[1]=rank[1]*5+(id===3?18:0);stats[2]=id===9?45:0;
      stats[3]=rank[3]*4;stats[4]=rank[2]*10;stats[5]=id===2?25:0;
      stats[6]=rank[4]*3+(id===4?18:0);stats[7]=base.ranks[64]*20+(id===7?160:0);
      stats[8]=rank[5]*10+(id===5?40:0);stats[10]=id===8?1:0;
      stats[12]=base.ranks[65]*8;stats[15]=base.ranks[63]*15;
      if(base.badge&&base.bosses[base.badge-1]){
        const [k,n]=D.badges[base.badge-1];stats[k]+=n;
      }
      const spec=base.specs[id],tier=rank.reduce((a,b)=>a+b,0);
      const [k,n]=D.branches[id][spec];
      if(tier>=2)stats[k]+=n;
      const max=H[4]+stats[4];
      return {i,id,stats,hp:max,max,x:500+i*280,y:428,r:22,face:i?-1:1,dx:i?-1:1,dy:0,speed:H[5],
        spec,rank:tier,charge:0,aim:i?Math.PI:0,recover:0,jumpCD:0,air:0,meter:0,awake:0,
        rage:45,cd:0,dash:0,echo:0,chain:0,echoColor:0,ifr:0,flash:0,attack:0,moving:false,revive:0,mods:[],weapons:[],next:0};
    }
    let max=350+base.ranks[60]*35+(base.badge===10&&base.bosses[9]?65:0);
    const tower={x:640,y:413,r:35,hp:max,max,flash:0};
    const units=(daily?players.map((_,i)=>(day+i)%8):players).map(player);
    const journey=mode===4;
    let g={time:0,slow:0,lane:0,offset:daily?day%8:Math.abs(seed%8),history:[],decision:null,incident:null,incidentStart:incident,chooseStop,mode,day,wave:1,elapsed:0,duration:journey?35:quick?29:daily?48:60,
      limit:journey?6:quick?3:daily?6:mode===1?Infinity:12,scene:num(7),station:daily?num(6):0,
      kills:0,score:0,streak:0,combo:0,level:1,xp:0,need:5,earned:0,saved:0,
      beat:0,syncs:0,returns:0,deliveries:0,route:null,stop:0,
      rerolls:2,parts:4+base.ranks[62]*3,units,tower,enemies:[],bullets:[],items:[],hazards:[],devices:[],boss:null,
      draft:null,over:null,phase:"wave",breakTime:0,intro:0,zone:0,bossId:0,ghost:0,crew:[],
      fire,choose,step,tune,spawn,buy,buildSite,upgrade,reroll,end,skip:()=>{g.breakTime=0},bossIntro};
    g.offset=(g.offset+g.scene)%8;
    let spawnIn=.15,crateIn=6,saveTick=0,second=0,uid=0,remaining=0,ghostAt=0;
    const order=Array.from({length:12},(_,i)=>i);
    if(daily||quick||journey)for(let i=11;i>0;i--){const n=num(i+1);[order[n],order[i]]=[order[i],order[n]]}
    if(!daily&&globalThis.RoarWorld?.read()?.dish)g.parts+=3;
    for(const p of units)upgrade(p,"weapon",D.heroes[p.id][3]);
    function emitAt(kind,p,extra={}){emit(kind,{x:p.x,y:p.y,...extra})}
    function tune(next){
      g.station=(next+6)%6;
      for(const p of units)link(p);
      emitAt("tune",tower,{id:g.station});
    }
    function upgrade(p,type,id){
      if(type==="weapon"){
        let w=p.weapons.find(w=>w.id===id);
        if(!w){if(p.weapons.length>=4)return;p.weapons.push({id,lv:1,cd:.05,ev:false})}
        else if(w.lv<3)w.lv++;
      }else if(type==="mod"){
        if(p.mods.includes(id))return;
        p.mods.push(id);
        if(id<50){
          const [key,n]=stat(id);p.stats[key]+=n;
          if(key===4){p.max+=n;p.hp+=n}
          if(key===18){tower.max+=n;tower.hp+=n}
        }
      }
      link(p);
      for(const w of p.weapons){
        if(!w.ev&&w.lv>=3&&w.id<30&&p.mods.includes(w.id)){
          w.ev=true;emitAt("fusion",p,{id:w.id});
        }
        save.seen[w.id]=Math.max(save.seen[w.id],w.ev?4:w.lv);
      }
    }
    function draft(p){
      const free=Array.from({length:40},(_,i)=>i).filter(n=>!p.weapons.find(w=>w.id===n));
      const upgradeable=p.weapons.filter(w=>w.lv<3).map(w=>w.id);
      const linked=p.weapons.filter(w=>w.id<30&&!p.mods.includes(w.id)).map(w=>w.id);
      const mods=Array.from({length:100},(_,i)=>i).filter(n=>!p.mods.includes(n)&&(n<50||p.weapons.some(w=>w.id%10===((n-50)/5|0))));
      let cards=[];
      function draw(pool,type){
        let available=pool.filter(id=>!cards.find(c=>c.type===type&&c.id===id));
        if(available.length)cards.push({type,id:available[num(available.length)]});
      }
      // Offer a complement early enough to build around a new weapon.
      const mix=D.mixes.find(([id,type,n])=>p.weapons.some(w=>w.id===id)&&
        (type==="mod"?!p.mods.includes(n):type==="weapon"&&p.weapons.length<4&&!p.weapons.some(w=>w.id===n)));
      if(mix&&g.level%3===2)draw([mix[2]],mix[1]);
      if(p.weapons.length<4)draw(free,"weapon");
      if(upgradeable.length)draw(upgradeable,"weapon");
      if(cards.length<3&&linked.length&& (g.level%2===1||p.weapons.some(w=>w.lv===3&&!w.ev)))draw(linked,"mod");
      for(let i=0;i<3&&cards.length<3;i++)draw(mods,"mod");
      while(cards.length<3)cards.push({type:"repair",id:0});
      g.draft={p,cards};
    }
    function reroll(){
      if(!g.draft||!g.rerolls)return;
      g.rerolls--;draft(g.draft.p);
    }
    function choose(i){
      if(!g.draft||!g.draft.cards[i])return;
      const {p,cards}=g.draft,c=cards[i];
      if(c.type==="repair"){heal(tower,50);heal(p,35)}else upgrade(p,c.type,c.id);
      if(remaining>0){remaining--;draft(units[1])}else g.draft=null;
      emitAt("save",p);
    }
    function heal(target,n){target.hp=Math.min(target.max,target.hp+n)}
    // Moving a host rotates the build target around the tower.
    function buildSite(actor=0){
      const p=units[actor]?.hp>0?units[actor]:units.find(u=>u.hp>0);
      if(!p||g.devices.length>=6)return null;
      let site=null,best=Infinity;
      for(let slot=0;slot<6;slot++){
        if(g.devices.some(d=>d.slot===slot))continue;
        const trial=offset(tower,slot*Math.PI/3,123),distance=dist(trial,p);
        if(distance<best){site={...trial,slot};best=distance}
      }
      return site;
    }
    function buy(type,actor=0){
      const price=[6,10,8][type];
      if(!price||g.parts<price||g.over||g.draft||g.decision)return false;
      if(type===0){
        if(tower.hp>=tower.max&&units.every(u=>u.hp>=u.max))return false;
        heal(tower,70);for(const p of units)if(p.hp>0)heal(p,20);
      }else{
        const site=buildSite(actor);if(!site)return false;
        g.devices.push({...site,hp:type===1?85:210,max:type===1?85:210,r:27,type,cd:.3,flash:0});
      }
      g.parts-=price;emitAt("build",type?g.devices.at(-1):tower,{id:type});return true;
    }
    function spawn(type=num(15),boss=false,point){
      const x=num(2)?34:1246,y=182+rnd(425);
      const pos=point||(boss?{x:1040,y:285}:num(3)===0?{x:75+rnd(1130),y:num(2)?180:610}:{x,y});
      const form=boss?0:num(Math.min(3,Math.ceil(g.wave/1.8)+(g.elapsed>22?1:0)));
      const rank=Math.min(1+g.wave*.14,5),k=uid++;
      const hp=boss?(620+g.wave*310+g.wave*g.wave*160)*(quick?.8:1)*(units.length>1?1.55:1):
        Math.ceil([24,16,30,17,44,20,26,28,21,31,38,24,25,31,19][type]*rank*(1+.02*g.wave*g.wave)*(units.length>1?1.2:1));
      const target=k%4===1?tower:units[num(units.length)];
      const e={...pos,type,form,boss,k,hp,max:hp,r:boss?58:21+((type*7)%4),goal:target,face:pos.x<640?1:-1,
        speed:boss?65:[52,100,60,122,41,58,77,70,67,90,55,76,63,86,109][type]*(1+Math.min(15,g.wave)*.03),
        action:boss?1.2:.6+rnd(1),flash:0,ifr:0,fire:0,slow:0,step:0,entered:0,dash:0,stun:0};
      if(journey&&boss&&g.lane!==0)e.hp=e.max=Math.ceil(hp*(g.lane===1?1.38:1.16));
      if(!boss&&g.lane===1&&k%3===0){
        e.elite=true;e.r+=7;e.max=e.hp=Math.ceil(hp*1.7);e.speed*=1.21;e.form=1;
      }
      g.enemies.push(e);return e;
    }
    function bossIntro(){
      g.route=null;g.phase="boss";g.bossId=g.next?.boss??order[(g.wave-1)%12];
      g.zone=0;g.incident=null;g.twin=null;
      if(g.lane===2)g.twin=spawn((g.bossId+5)%12,true,{x:238,y:290});
      g.intro=1.3;g.boss=spawn(g.bossId,true);emitAt("boss",g.boss,{id:g.bossId});
    }
    function drop(e,t,value=1){
      g.items.push({x:clamp(e.x,45,1235),y:clamp(e.y,185,601),type:t,life:t===5?25:16,value});
      if(g.items.length>160)g.items.shift();
    }
    function damage(target,n){
      if(target.hp<=0||target.ifr>0)return;
      target.hp=Math.max(0,target.hp-n*(target.stats?1-Math.min(.8,target.stats[5]*.01):1));
      target.flash=.19;target.ifr=target.stats?.59:.17;
      if(target.stats){
        target.rage=Math.min(100,target.rage+8);
        if(target.stats[17])blast(target,target,100,target.stats[17],-1);
        if(!target.hp)target.revive=0;
      }
      emitAt("ouch",target,{n:Math.round(n)});
    }
    function hit(p,e,n,id,angle=direction(p,e)){
      if(!e||e.hp<=0)return;
      const kind=id%10;
      let v=n;
      if(p.stats){
        const familyKey=50+kind*5;
        const boost=k=>p.mods.includes(familyKey+k)?D.classValues[k]:0;
        const crit=rnd(100)<(6+p.stats[6]+boost(3));
        v*=1+(p.stats[0]+boost(0)+(kind===1&&p.id===0?25:0))/100;
        if(crit)v*=1.85+(p.stats[16]+boost(4))/100;
        if(p.id===1||id===5||id===32)e.slow=1.5;
        if(id!==-2&&(p.id===6||id===2||id===12||id===22)){e.fire=2;e.arson=p}

        if(id===4||id===14||id===24)e.stun=e.boss?0:.23;
        if(v>0)p.rage=Math.min(100,p.rage+(e.boss?.54:.78)*(1+p.stats[8]*.01));
        if(crit)emitAt("crit",e,{n:Math.ceil(v)});
      }
      if(!e.boss&&e.type===4&&e.flash<=0&&e.step%2===0)v*=.55;
      e.hp-=v;e.flash=.09;
      if(e.boss&&!e.rival&&!e.enraged&&e.hp>0&&e.hp<=e.max*.5){
        e.enraged=true;e.speed*=1.25;e.action=Math.min(.72,e.action);
        emitAt("rage",e,{id:e.type});
        // A second wave of telegraphed attacks closes off the flanks.
        for(let j=0;j<5;j++)hazard(offset(e,e.type+j*tau/5,176),73,.95+.13*j,11,.2,"beat");
      }
      if(!e.boss&&e.dash<=0){e.x+=Math.cos(angle)*4;e.y+=Math.sin(angle)*3}
      emitAt("hit",e,{id});
      if(e.hp<=0){
        g.kills++;save.kills++;g.streak++;g.combo=3.55;
        const owner=p.stats?p:nearest(e,units);
        if(owner&&owner.awake<=0&&++owner.meter>=30&&g.streak!==200)awaken(owner);
        if(g.streak===200)for(const u of units)awaken(u);
        const milestone=[10,25,50,100,200].indexOf(g.streak);
        if(milestone>=0)emitAt("streak",e,{id:milestone,n:g.streak});
        if(e.elite){drop(e,3);drop(e,1,4)}
        if(e.slow>0)emitAt("shatter",e);
        if(e.boss||g.streak%10===0)emitAt("land",e,{r:e.boss?327:175,id:p.id||0});
        g.score+=e.boss?2500:25+Math.min(50,g.streak);
        const gain=(g.station===5?2:1)*(g.lane===1?2:1);
        if(e.boss||g.kills%5===0){
          const reward=(e.boss?12:1)*gain;
          save.coins+=reward;g.earned+=reward;
        }
        drop(e,0,(e.boss?8:1)*gain);
        if(g.kills%4===0||e.boss)drop(offset(e,rnd(tau),24),1,(e.boss?6:1)*gain);
        if(e.form===2)hazard(e,48,.6,7,1.7,"toxic");
        if(e.type===14&&!e.boss)hazard(e,64,.52,10,.15,"blast");
        emitAt("kill",e,{boss:e.boss,form:e.form});
      }
    }
    function blast(p,q,r,power,id){
      for(const e of g.enemies)if(e.hp>0&&dist(e,q)<=e.r+r)hit(p,e,power,id,direction(q,e));
      emitAt("pulse",q,{id,r,detonation:q.type==="bomb"||q.type==="stomp"});
    }
    function projectile(p,a,speed,n,r,id,opts={}){
      const v={x:p.x,y:p.y,a,speed,n,r,id,p,life:1.8,pierce:0,seen:new Set(),...opts};
      g.bullets.push(v);return v;
    }
    function fire(p,w,target){
      const id=w.id,kind=id%10,series=id/10|0,lv=w.lv,E=w.ev;
      if(w.mix>=0)remix(p,w,target,direction(p,target));
      const boost=i=>p.mods.includes(50+kind*5+i)?D.classValues[i]:0;
      const reach=(1+(p.stats[2]+boost(2))*.01)*(E?1.24:1);
      const power=(1+(lv-1)*.45)*(E?1.55:1);
      const extra=Math.min(4,p.stats[10])+(E?2:0);
      const angle=direction(p,target),range=dist(p,target);
      const speed=1+(p.stats[1]+boost(1))*.01;
      const cd=[.42,.49,.22,1.25,.82,.74,1.1,.84,.74,.96][kind]*
        [1,1.2,.84,.95][series]*(g.station===0?.72:g.station===2?1.26:1)/speed;
      const spread=(count,arc,fn)=>{
        for(let i=0;i<count;i++)fn(angle+(count<=1?0:(i/(count-1)-.5)*arc),i);
      };
      function shot(a,s,d,r,attrs){projectile(p,a,s,d*power,r,id,{...attrs,evolved:E,reach})}
      // Melee fighters lunge at the nearest target and auto-fire a light
      // ranged fallback when nothing is close enough for their main strike.
      if((kind===1||kind===4||kind===6||kind===2)&&range>([0,180,236,0,154,0,200][kind]*reach)){
        shot(angle,590,11,6,{life:1.45});w.cd=.44/speed;return;
      }
      w.cd=cd;p.face=target.x>p.x?1:-1;p.attack=.16;
      switch(kind){
        case 0:{
          const count=[2,1,4,7][series]+extra;
          spread(count,[.13,0,.33,1.15][series],a=>shot(a,series===1?1120:670,[14,42,7,8][series],series===1?11:6,{pierce:series===1?8:E?2:0,chain:id===0&&E}));
          break;
        }
        case 1:{
          const rad=[181,155,223,269][series]*reach,cone=[1.74,2.7,1.18,.5][series];
          for(const e of g.enemies)if(e.hp>0&&dist(e,p)<rad+e.r&&(E||Math.cos(direction(p,e)-angle)>Math.cos(cone)))hit(p,e,[34,46,29,44][series]*power,id);
          emitAt("slice",p,{id,angle,r:rad,full:E});
          if(E)shot(angle,570,20,35,{pierce:6});
          break;
        }
        case 2:
          spread([4,3,6,5][series]+extra,[.69,.45,.84,1.1][series],a=>shot(a,490,7,13,{life:.48*reach,pierce:1+series}));
          break;
        case 3:{
          const count=[2,3,4,1][series]+extra;
          for(let j=0;j<count;j++)shot(angle+j*tau/count,0,[14,17,10,36][series],id===33?30:18,{life:cd+.01,orbit:[88,122,155,54][series]*reach,pierce:99,spin:[3,5,-4,6][series],reset:.26});
          if(id===33)p.ifr=Math.max(p.ifr,.28);
          if(E||id===3)shot(angle,580,20,9,{pierce:E?4:1,homing:true});
          // If a foe steps inside the wheel, fire a short spoke inward.
          if(id===23&&range<155*reach)shot(angle,455,22,11,{pierce:2,life:.42});
          break;
        }
        case 4:
          blast(p,offset(p,angle,[61,12,98,50][series]),[114,150,88,105][series]*reach,[48,43,51,62][series]*power,id);
          if(E)blast(p,offset(p,angle,183),155*reach,30*power,id);
          break;
        case 5:
          spread([5,9,3,12][series]+extra,[.8,1.6,.38,tau-.5][series],a=>shot(a,[450,700,930,360][series],[12,8,24,10][series],id===5?11:7,{pierce:series===2?4:1,homing:E}));
          break;
        case 6:{
          const r=[202,158,249,183][series]*reach;
          blast(p,p,r,[37,51,26,44][series]*power,id);
          if(id===16)p.rage=Math.min(100,p.rage+3);
          if(id===26)heal(tower,1);
          if(E)spread(12,tau-.5,a=>shot(a,390,15,10,{pierce:1}));
          break;
        }
        case 7:
          spread([1,2,1,2][series]+extra,[0,.46,0,.8][series]+(E?.7:0),a=>shot(a,[630,770,460,585][series],[31,19,47,25][series],id===27?34:19,{back:.43*reach,pierce:16,life:1.6}));
          break;
        case 8:{
          const chain=new Set();let q=p,e=target;
          for(let i=0;i<[3,5,4,7][series]+extra&&e;i++){
            emitAt("arc",q,{id,X:e.x,Y:e.y});hit(p,e,[26,22,25,14][series]*power,id);
            chain.add(e);q=e;e=nearest(q,g.enemies,[250,185,325,110][series]*reach,chain);
          }
          break;
        }
        case 9:
          for(let i=0;i<[1,2,3,4][series]+extra;i++){
            const q=offset(id===39?p:target,i*2+[0,1,2,3][series],id===39?105:i?90:0);
            hazard(q,[123,90,82,74][series]*reach,id===39?1.8:.44+i*.12,[58,36,27,29][series]*power,.12,"bomb",{p,id});
          }
          break;
      }
      if(E){
        // Fusion families have distinct finishers in addition to upgraded shots.
        if(id===2||id===12||id===22)hazard(target,id===22?130:94,.18,20*power,.1,"bomb",{p,id});
        if(id===5)for(const q of g.enemies)if(dist(q,p)<320){q.slow=2;if(!q.boss)q.stun=.68}
        if(id===3)hazard(target,98,.26,38*power,.1,"bomb",{p,id});
        if(id===6){heal(p,2);heal(tower,2)}
        if(id===13||id===23)shot(angle,480,26,17,{pierce:4,back:.66});
        if(id===10||id===20)shot(angle+Math.PI,750,24,10,{pierce:6});
        if(id===15||id===25)spread(5,1.7,a=>shot(a+Math.PI,470,9,8,{}));
        if(id===18||id===28||id===8)blast(p,target,91,21*power,id);
        if(id===27)heal(p,1);
      }
      if(g.station===2)blast(p,target,95*reach,15*power,id);
      emitAt("fire",p,{id,angle});
    }


    function hazard(q,r,delay,n,life,type,extra={}){
      g.hazards.push({x:q.x,y:q.y,r,delay,total:delay,n,life,type,...extra});
    }
    const bounds=(p,pad=0)=>{
      const edge=p.boss?76:p.stats?48:33;
      p.x=clamp(p.x,edge+pad,1280-edge-pad);
      p.y=clamp(p.y,(p.boss?246:p.stats?208:180)+pad*.5,(p.boss?586:611)-pad*.5);
    };
    function harmArea(q,r,n){
      for(const t of units.concat(tower,g.devices))if(t.hp>0&&dist(t,q)<r+t.r)damage(t,n);
    }
    function bossAttack(e,p){
      const a=direction(e,p),wave=g.wave,s=e.step++,rage=e.enraged;
      const volley=(a,count,arc,speed,r=11,n=11)=>{
        for(let i=0;i<count;i++){
          const angle=a+arc*(i/Math.max(1,count-1)-.5);
          projectile(e,angle,speed,n,r,-1,{evil:true,life:5});
        }
      };
      const rail=(v,speed,duration=.55)=>{
        const q=offset(e,v,speed*duration);
        hazard(e,42,.8,13,.15,"line",{X:q.x,Y:q.y});
        e.prep=.8;e.dash=duration;e.a=v;e.velocity=speed;
      };
      const target=nearest(e,units)||tower;
      let delay=1.7;
      switch(e.type){
        case 0:volley(a,8,1.9,260,12);break;
        case 1:rail(a,1100,.72);delay=2.6;break;
        case 2:
          for(let i=0;i<4;i++)drop({x:190+rnd(900),y:180+rnd(430)},i===0?2:6);
          volley(a,6,1,230);delay=3.4;break;
        case 3:
          // The goblin band alternates on- and off-beats.
          for(let j=0;j<3;j++)for(let n=0;n<5;n++)
            hazard({x:116+n*260+(j%2)*95,y:210+(s+j)%3*170},81,.72+j*.56,13,.23,"beat");
          if(g.enemies.length<28)spawn(12,false,offset(e,a+Math.PI/2,76));
          delay=2.4;break;
        case 4:volley(a+Math.PI,11,tau-.45,170,10);delay=1.45;break;
        case 5:e.leap={x:target.x,y:target.y};e.prep=.81;hazard(target,102,.76,18,.12,"dive");delay=1.8;break;
        case 6:
          for(let j=0;j<4;j++)hazard(offset(target,j*1.7,j*40),72,.62+j*.13,7,3.4,"toxic");
          spawn(14,false,e);delay=3;break;
        case 7:
          for(let j=0;j<10;j++)hazard(j===0?tower:j===1?target:{x:90+rnd(1100),y:145+rnd(505)},68,.78+j*.09,11,.24,"lava");
          delay=2.8;break;
        case 8:
          for(let j=0;j<3;j++){
            const b=a+j*1.12,q=offset(target,b,510);
            hazard(offset(target,b,-510),25,.62+j*.49,16,.21,"line",{X:q.x,Y:q.y});
          }
          delay=2.33;break;
        case 9:
          volley(s*.29,2,Math.PI,203,10,8);delay=.115;break;
        case 10:
          rail(a,870,.5);
          for(let j=0;j<2;j++)hazard(offset(target,a+(j?1:-1),85),96,.61+j*.4,15,.15,"slash");
          delay=2.07;break;
        case 11:
          g.zone=Math.min(340,g.zone+17);volley(s*.56,13,tau-.4,168,10,9);
          if(s%2===0)hazard(target,72,.87,15,.21,"lava");
          delay=1.37;break;
      }
      if(rage&&s%2===0){
        switch(e.type){
          case 0:volley(a,5,1.3,154,16);break;
          case 1:hazard({x:20,y:target.y},31,1.27,13,.17,"line",{X:1260,Y:target.y});break;
          case 2:if(g.enemies.length<30)spawn(5,false,offset(e,a,91));break;
          case 3:hazard(target,83,2.53,10,.16,"beat");break;
          case 4:volley(s*.8,5,tau-.72,276,8);break;
          case 5:hazard(e,117,1.31,14,.21,"dive");break;
          case 6:hazard(e,138,1.25,8,2.5,"toxic");break;
          case 7:hazard(target,151,1.43,12,.19,"lava");break;
          case 8:volley(a,3,.91,238);break;
          case 9:if(s%10===0)volley(a,3,.96,276,8);break;
          case 10:hazard(target,106,1.47,14,.2,"slash");break;
          case 11:if(g.enemies.length<34)spawn(8,false,offset(e,a,108));break;
        }
      }
      e.action=delay*(rage?.8:1);emitAt("warn",e);
    }
    function mobs(dt){
      if(g.slow>0)dt*=.28;
      const m=dt*(g.station===1?.7:g.station===0?1.25:1);
      for(const e of g.enemies){
        if(e.hp<=0)continue;
        e.entered+=dt;e.action-=m;e.flash-=dt;e.slow-=dt;e.stun-=dt;
        if(e.fire>0){
          e.fire-=dt;
          if((e.scorch=(e.scorch||.5)-dt)<=0){
            e.scorch=.5;hit(e.arson,e,6,-2);
          }
        }
        if(e.fly){
          const q=e.fly;
          Object.assign(e,offset(e,q.a,dt*q.speed));q.speed*=Math.pow(.958,dt*60);
          const x=e.x,y=e.y;bounds(e);
          if(e.x!==x||e.y!==y){
            e.fly=null;e.stun=.64;hit(q.p,e,49+g.wave*6,4,q.a);
            emitAt("land",e,{id:q.p.id,r:97});
          }else{
            const other=nearest(e,g.enemies,48,q.seen);
            if(other){q.seen.add(other);hit(q.p,other,40+g.wave*5,4,q.a);emitAt("impact",other)}
            if((q.t-=dt)<=0)e.fly=null;
          }
          continue;
        }
        if(e.hp<=0||e.stun>0)continue;
        const loyal=e.goal===tower&&tower.hp>0;
        const p=nearest(e,g.devices,97)||(loyal&&!e.boss?tower:nearest(e,units))||tower;
        let a=direction(e,p);
        const d=dist(p,e),n=e.type;
        if(e.prep>0){
          e.prep-=dt;
          if(e.prep<=0&&e.leap){e.x=e.leap.x;e.y=e.leap.y;e.leap=null}
          continue;
        }
        if(e.dash>0){
          e.dash-=dt;e.x+=Math.cos(e.a)*e.velocity*dt;e.y+=Math.sin(e.a)*e.velocity*dt;
          harmArea(e,e.r*.82,12);
        }else{
          const shooter=!e.boss&&[1,5,7,12].includes(n);
          const safe=shooter?205:e.r+p.r-4;
          if(d>safe){
            const k=e.speed*m*(e.slow>0?.58:1)*(n===4&&e.step%2===0?.65:1);
            if(!e.boss&&(n===8||n===11))a+=.62*Math.sin(e.entered*(n===8?5:3));
            if(!e.boss&&n===13)a+=Math.sin(e.k)*.55;
            e.x+=Math.cos(a)*k;e.y+=Math.sin(a)*k;
          }
          if(e.boss&&n===4){
            const wreck=offset(e,e.entered*2.2,152);
            harmArea(wreck,31,12);
          }
          if(e.boss&&e.action<=0)bossAttack(e,p);
          if(!e.boss&&e.action<=0){
            e.step++;e.action=1.7+rnd(.6);
            if(e.elite){
              // Alternating crossfire forces movement on the high-reward route.
              const line=e.step%2===0;
              const q=offset(p,line?0:Math.PI*.5,252);
              hazard(offset(p,line?Math.PI:-Math.PI*.5,252),18,.82,9,.12,"line",{X:q.x,Y:q.y});
            }
            if(n===8&&d>213){
              const pos=offset(p,rnd(tau),148);e.x=pos.x;e.y=pos.y;emitAt("warp",e);
            }else if(n===10){
              for(const ally of g.enemies)if(ally!==e&&!ally.boss&&ally.hp>0&&dist(e,ally)<185)heal(ally,11);
              emitAt("mend",e);
            }else if(n===5)hazard(p,72,.75,11,.25,"blast");
            else if(n===6||n===9||n===13){
              e.dash=.31;e.velocity=n===13?650:405;e.a=a;e.prep=.53;
              const q=offset(e,a,e.velocity*e.dash);hazard(e,14,.53,8,.15,"line",{X:q.x,Y:q.y});
            }else if(shooter||e.form===1){
              const count=n===12?3:n===7?2:1;
              for(let j=0;j<count;j++)projectile(e,a+(j-(count-1)/2)*.2,n===7?154:220,7,8,-1,{evil:true,life:3.5});
            }
          }
          if(d<e.r+p.r){
            damage(p,e.boss?13:4+n%4);
            if(!e.boss){
              e.x-=Math.cos(a)*9;e.y-=Math.sin(a)*9;
              if(n===14)hit(units[0],e,e.hp*3,-1);
            }
          }
        }
        e.face=Math.cos(e.dash>0?e.a:a)>0?1:-1;
        bounds(e);
      }
      // Separate nearby bodies. Keep the density bounded even in Endless.
      for(let i=1;i<g.enemies.length;i++)for(let j=0;j<i;j++){
        const a=g.enemies[i],b=g.enemies[j],x=a.x-b.x,y=a.y-b.y,r=(a.r+b.r)*.74;
        if(Math.abs(x)>r||Math.abs(y)>r)continue;
        const d=Math.sqrt(x*x+y*y)||.1;
        if(d<r){
          const v=(r-d)*.3/d;
          if(!a.boss){a.x+=x*v;a.y+=y*v}
          if(!b.boss){b.x-=x*v;b.y-=y*v}
        }
      }
    }
    function ordnance(dt){
      for(const h of g.hazards){
        const hf=g.slow>0&&!h.p?dt*.28:dt;
        h.delay-=hf;
        if(h.delay>0)continue;
        h.life-=hf;
        if(h.type==="stomp"&&!h.boom)blast(units[0],h,h.r,120+g.wave*26,4);
        if(h.p){
          if(!h.hit){blast(h.p,h,h.r,h.n,h.id);h.hit=true}
        }else if(h.type==="line"){
          for(const t of units.concat(tower,g.devices)){
            const x=h.X-h.x,y=h.Y-h.y;
            const u=clamp(((t.x-h.x)*x+(t.y-h.y)*y)/(x*x+y*y||1),0,1);
            if(dist(t,{x:h.x+x*u,y:h.y+y*u})<t.r+h.r)damage(t,h.n);
          }
        }else harmArea(h,h.r,h.n);
        if(!h.boom){emitAt("impact",h,{type:h.type,r:h.r,id:h.id});h.boom=true}
      }
      g.hazards=g.hazards.filter(h=>h.life>0);
      for(const b of g.bullets){
        const step=g.slow>0&&b.evil?dt*.28:dt;
        b.life-=step;
        const scale=step*(b.evil&&g.station===1?.67:1);
        if(b.orbit){
          b.a+=dt*b.spin;b.reset-=dt;
          if(b.reset<0){b.reset=.28;b.seen.clear()}
          Object.assign(b,offset(b.p,b.a,b.orbit));
        }else{
          if(b.back!==undefined){
            b.back-=dt;
            if(b.back<=0){
              if(!b.returned){b.seen.clear();b.returned=true}
              b.a=direction(b,b.p);if(dist(b,b.p)<12)b.life=0;
            }
          }else if(b.homing){
            const q=nearest(b,g.enemies,300);if(q)b.a=direction(b,q);
          }
          b.x+=Math.cos(b.a)*b.speed*scale;b.y+=Math.sin(b.a)*b.speed*scale;
        }
        if(b.x<0||b.x>1280||b.y<96||b.y>713)b.life=0;
        if(b.life<=0)continue;
        if(b.evil)reflect(b);
        for(const t of b.evil?units.concat(tower,g.devices):g.enemies){
          if(t.hp<=0||b.seen.has(t)||Math.abs(t.x-b.x)>t.r+b.r||dist(b,t)>t.r+b.r)continue;
          b.seen.add(t);
          if(b.evil){
            damage(t,b.n);if(t.stats&&b.p.boss&&b.p.type===9)t.chill=.85;
          }else{
            hit(b.p,t,b.n,b.id,b.a);
            if(b.chain){
              const q=nearest(t,g.enemies,230,b.seen);
              if(q){hit(b.p,q,b.n*.85,8);emitAt("arc",t,{id:8,X:q.x,Y:q.y})}
            }
          }
          if(--b.pierce<0){b.life=0;break}
        }
      }
      g.bullets=g.bullets.filter(b=>b.life>0).slice(-520);
    }
    function collect(q,p){
      const A=p.stats;
      switch(q.type){
        case 0:g.xp+=q.value*(1+A[12]*.01);break;
        case 1:g.parts+=q.value*(1+A[14]*.01);g.earned+=q.value;save.coins+=q.value;break;
        case 2:heal(p,32*(1+A[15]*.01));break;
        case 3:p.rage=100;break;
        case 4:g.parts+=5;g.rerolls++;break;
        case 5:
          g.saved++;save.rescues++;save.survivors[q.value]=1;
          g.crew.push(q.value);
          // Rescued listeners join the broadcast crew for the rest of the run.
          for(const u of units){
            const [key,n]=[[8,16],[11,1],[1,8],[2,10],[7,25],[9,1],[12,15],[3,5]][q.value];
            u.stats[key]+=n;
          }
          heal(tower,38);g.parts+=4;emitAt("rescue",p,{id:q.value});
          globalThis.RoarWorld?.earn({rescue:Math.min(8,save.rescues)});break;
        case 6:damage(p,15);break;
      }
      if(q.type>1&&q.type<5){g.parts+=p.stats[19]*.05}
      if(q.type===1)g.parts+=p.stats[19]*.01;
      q.life=0;emitAt("loot",p,{id:q.type});
    }
    function supplies(dt){
      for(const q of g.items){
        if(q.life<=0)continue;
        q.life-=dt;const p=nearest(q,units);if(!p)continue;
        const d=dist(p,q);
        if(d<42)collect(q,p);
        else if(q.type<2&&d<142+p.stats[7]){
          const k=Math.min(1,dt*615/d);
          q.x+=(p.x-q.x)*k;q.y+=(p.y-q.y)*k;
        }
      }
      g.items=g.items.filter(q=>q.life>0);
    }
    function defenses(dt){
      for(const t of g.devices.concat(tower)){
        t.ifr=(t.ifr||0)-dt;t.flash-=dt;
        if(t.type!==1||t.hp<=0)continue;
        t.cd-=dt;const e=nearest(t,g.enemies,440);
        if(t.cd<=0&&e){
          t.cd=.34;t.a=direction(t,e);
          projectile(t,t.a,645,23,7,10,{pierce:1});
        }
      }
      g.devices=g.devices.filter(t=>t.hp>0);
      if(g.station===3){
        g.ghost+=dt*1.24;ghostAt-=dt;
        const q=offset(tower,g.ghost,136),t=nearest(q,g.enemies);
        if(t&&ghostAt<0){
          ghostAt=.19;projectile(q,direction(q,t),580,24,9,17,{homing:true,pierce:1});
        }
      }
    }
    // Eight beats per cycle. The simulation supplies the fallback clock
    // while the radio is muted or decoding the selected station.
    function pulse(p){
      p.echo=.29;p.echoColor=g.station;p.chain=Math.min(3,p.chain+1);
      p.rage=Math.min(100,p.rage+4+p.chain);
      g.syncs++;save.syncs++;g.score+=35*p.chain;
      const foe=nearest(p,g.enemies),a=foe?direction(p,foe):Math.atan2(p.dy,p.dx);
      const power=(19+g.wave*3)*(1+.15*(p.chain-1));
      switch(g.station){
        case 0:
          for(let j=-2;j<=2;j++)projectile(p,a+j*.24,705,power,9,10,{pierce:2});
          break;
        case 1:
          for(const e of g.enemies)if(e.hp>0&&dist(e,p)<255){
            e.slow=3;if(!e.boss)e.stun=1.4;
            emitAt("ice",e);
          }
          break;
        case 2:
          for(let j=0;j<3;j++){
            const q={x:clamp(p.x+p.dx*j*122,41,1239),y:clamp(p.y+p.dy*j*122,174,607)};
            hazard(q,98,.31+j*.16,power*1.37,.08,"bomb",{p,id:9});
          }
          break;
        case 3:
          for(const sign of [-1,1])projectile(offset(p,a+sign*Math.PI/2,44),a,508,power*1.6,13,17,{p,homing:true,pierce:2});
          break;
        case 4:
          for(const q of g.items)if(q.life>0&&q.type<2&&dist(p,q)<390)collect(q,p);
          heal(tower,5);emitAt("mend",tower);
          break;
        case 5:
          for(const e of g.enemies.filter(e=>e.hp>0).sort((l,r)=>dist(l,p)-dist(r,p)).slice(0,3)){
            emitAt("arc",p,{X:e.x,Y:e.y,id:8});hit(p,e,power*1.62,8);
          }
          break;
      }
      emitAt("sync",p,{id:g.station,chain:p.chain});
    }
    function reflect(b){
      for(const p of units)if(p.hp>0&&p.echo>0&&dist(b,p)<72+b.r){
        const target=b.p?.hp>0?b.p:nearest(p,g.enemies);
        b.a=target?direction(b,target):b.a+Math.PI;
        b.evil=false;b.life=1.6;b.speed=615;b.p=p;b.seen.clear();
        b.n=b.n*2+12+g.wave*2;b.id=10;b.pierce=1;b.returnShot=true;
        g.returns++;g.score+=20;emitAt("parry",b,{id:p.echoColor});return;
      }
    }
    // Each pickup presents two mutually exclusive rewards. A downed courier
    // leaves the package where a partner can recover it before the timer expires.
    function routes(dt){
      if(g.phase!=="wave")return;
      if(!g.route&&g.stop<2&&g.elapsed>=(g.stop?32:8)&&g.duration-g.elapsed>=12){
        const seed=g.scene+g.wave+(daily?day:0)+g.stop*2;
        const first=((g.wave-1+(daily?day:0)+g.stop)%3)*2;
        const nodes=[0,1].map(i=>({
          x:i?1023:257,y:[264,394,537][(seed+i*2)%3],id:first+(seed+i)%2
        }));
        g.route={nodes,life:12,carrier:null};g.stop++;
        emitAt("offer",tower);
      }
      const r=g.route;if(!r)return;
      if((r.life-=dt)<=0){g.route=null;return}
      if(r.carrier&&r.carrier.hp<=0){
        r.nodes=[{x:r.carrier.x,y:r.carrier.y,id:r.id}];r.carrier=null;
      }
      if(!r.carrier){
        for(const n of r.nodes){
          const p=nearest(n,units,59);
          if(p){r.carrier=p;r.id=n.id;r.nodes=[];emitAt("pickup",p,{id:r.id});break}
        }
      }else if(dist(r.carrier,tower)<100){
        g.deliveries++;save.deliveries++;g.route=null;
        g.parts+=2;g.score+=200+Math.ceil(r.life)*10;
        const p=r.carrier;
        switch(r.id){
          case 0:heal(tower,65);for(const u of units)if(u.hp>0)heal(u,24);break;
          case 1:
            for(const e of g.enemies.filter(e=>e.hp>0).sort((a,b)=>dist(a,tower)-dist(b,tower)).slice(0,6)){
              hazard(e,124,.48,68+g.wave*11,.12,"bomb",{p,id:9});
            }
            break;
          case 2:g.parts+=8;break;
          case 3:for(const u of units)u.rage=100;break;
          case 4:g.rerolls+=2;break;
          case 5:
            for(const e of g.enemies)if(e.hp>0){
              e.slow=6;if(!e.boss)e.stun=3.1;
              emitAt("ice",e);
            }
            g.bullets=g.bullets.filter(b=>!b.evil);break;
        }
        emitAt("delivery",tower,{id:r.id});emitAt("save",tower);
      }
    }
    // Keep crossover recipes independent of the original level-three evolutions.
    function link(p){
      for(const w of p.weapons){
        const i=D.mixes.findIndex(([id,type,n])=>w.id===id&&(type==="station"?g.station===n:
          type==="weapon"?p.weapons.some(v=>v.id===n):p.mods.includes(n)));
        if(i>=0&&w.mix!==i)emitAt("mix",p,{id:i});
        w.mix=i;
      }
    }
    function remix(p,w,target,angle){
      const power=19+6*w.lv;
      switch(w.mix){
        case 0:{
          let q=p;
          const seen=new Set();
          for(let j=0;j<5;j++){
            const n=nearest(q,g.enemies,330,seen);if(!n)break;
            emitAt("arc",q,{X:n.x,Y:n.y,id:8});hit(p,n,power,8);seen.add(n);q=n;
          }
          break;
        }
        case 1:
          for(let j=-1;j<=1;j++)projectile(p,angle+j*.68,455,power*.62,14,2,{homing:true,pierce:2,life:1.25});
          break;
        case 2:
          for(const q of g.enemies)if(q.hp>0&&dist(q,target)<222){
            q.slow=2.5;
            if(!q.boss){q.stun=.72;q.x+=(target.x-q.x)*.56;q.y+=(target.y-q.y)*.56}
            emitAt("ice",q);
          }
          blast(p,target,146,power,5);break;
        case 3:
          for(let j=0;j<5;j++)projectile(p,j*tau/5,0,power,34,6,{orbit:163,spin:-5,pierce:99,reset:.32,life:1.2});
          blast(p,p,205,power,6);break;
        case 4:
          for(let j=0;j<6;j++)hazard(offset(target,j*tau/6,109),99,.55+j*.09,power,.1,"bomb",{p,id:9});
          break;
        case 5:
          for(let j=0;j<4;j++)projectile(p,j*tau/4,1000,power,13,10,{...offset(target,j*tau/4,-296),pierce:9,life:.7});
          emitAt("warp",target);break;
      }
    }
    function awaken(p){
      p.awake=9+(p.rank>=6?3:0);p.echoAt=0;p.meter=0;p.ifr=Math.max(p.ifr,1);
      emitAt("awake",p,{id:p.id});
    }
    function anthem(p){
      const targets=g.enemies.filter(e=>e.hp>0),id=p.id,n=30+g.wave*5;
      switch(id){
        case 0:blast(p,p,246,n,1);emitAt("slice",p,{r:246,angle:g.time*4,id:1,full:true});break;
        case 1:for(const e of targets){e.slow=1.4;if(!e.boss)e.stun=.62;emitAt("ice",e)}break;
        case 2:heal(tower,6);p.ifr=.42;emitAt("mend",tower);break;
        case 3:for(const e of targets.slice(0,8)){hit(p,e,n,8);emitAt("arc",p,{X:e.x,Y:e.y,id:8})}break;
        case 4:for(let i=0;i<7;i++)projectile(p,i*tau/7,520,n,19,7,{pierce:5,back:.48});break;
        case 5:blast(p,p,217,n,14);if(nearest(p,targets,240))heal(p,6);break;
        case 6:for(let i=0;i<12;i++)projectile(p,i*tau/12,435,n,17,2,{pierce:4,life:.8});break;
        case 7:slam(p,296,n,6);break;
        case 8:for(let i=0;i<5;i++)projectile(p,i*tau/5,518,n,12,3,{pierce:3,homing:true});break;
        case 9:for(const e of targets.slice(0,5))hazard(e,86,.33,n,.16,"bomb",{p,id:9});break;
      }
    }
    function launch(p,e,a,speed){
      if(e.boss||e.hp<=0)return;
      e.fly={p,a,speed,t:.26,seen:new Set([e])};e.dash=e.prep=0;
    }
    function slam(p,r,n,id){
      blast(p,p,r,n,id);
      for(const e of g.enemies)if(dist(p,e)<r+e.r)launch(p,e,direction(p,e),615);
    }
    function technique(p,a,guard){
      if(p.rank<4||p.spec!==(guard?1:0))return;
      const n=22+g.wave*4,id=p.id,q=offset(p,a,113);
      emitAt("technique",p,{id,guard});
      if(guard){
        switch(id){
          case 0:hazard(p,149,.39,n,.1,"bomb",{p,id:1});break;
          case 1:
            for(const e of g.enemies)if(dist(e,p)<194){
              e.slow=2;if(!e.boss)e.stun=.81;emitAt("ice",e);
            }break;
          case 2:heal(tower,3);emitAt("mend",tower);break;
          case 3:p.echo=Math.max(.37,p.echo);p.echoColor=g.station;break;
          case 4:p.cd*=.74;break;
          case 5:heal(p,4);break;
          case 6:for(const e of g.enemies)if(dist(e,p)<205){e.fire=2;e.arson=p}break;
          case 7:for(const entry of g.items)if(entry.type<2&&dist(entry,p)<445)collect(entry,p);break;
          case 8:projectile(p,a,0,n,25,3,{orbit:76,spin:8,pierce:99,reset:.27,life:1.1});break;
          case 9:for(let i=-1;i<=1;i++)hazard(offset(p,a+i,56),71,.66,n,.12,"bomb",{p,id:9});break;
        }
      }else{
        switch(id){
          case 0:for(const v of [-.38,.38])projectile(p,a+v,717,n,21,1,{pierce:5,life:.57});break;
          case 1:for(let i=0;i<8;i++)projectile(p,a+i*tau/8,462,n,10,5,{life:.56});break;
          case 2:blast(p,q,132,n*1.75,4);break;
          case 3:for(const e of g.enemies.filter(e=>e.hp>0&&dist(q,e)<240).slice(0,4)){
            hit(p,e,n,8);emitAt("arc",q,{X:e.x,Y:e.y,id:8});
          }break;
          case 4:projectile(p,a,638,n*1.4,22,7,{pierce:8,back:.53});break;
          case 5:slam(p,166,n,14);break;
          case 6:for(let i=-2;i<=2;i++)projectile(p,a+i*.18,455,n*.6,17,2,{life:.67});break;
          case 7:for(const e of g.enemies)if(dist(e,p)<247)launch(p,e,direction(p,e),713);break;
          case 8:for(let i=-1;i<=1;i++)projectile(p,a+i*.55,513,n,12,3,{homing:true});break;
          case 9:for(let i=0;i<3;i++)hazard(offset(q,a,92*i),95,.22+i*.12,n,.13,"bomb",{p,id:9});break;
        }
      }
    }
    function manual(p,m,dt){
      p.recover-=dt;p.jumpCD-=dt;p.awake-=dt;
      if(p.awake>0&&(p.echoAt-=dt)<=0){p.echoAt=.96;anthem(p)}
      if(m.jump&&p.jumpCD<=0){
        p.jumpCD=1.68;p.air=.53;p.ifr=Math.max(p.ifr,.48);p.dive=false;
        emitAt("jump",p);
      }
      if(p.air>0){
        p.air-=dt;
        if(m.strike&&!p.dive){p.dive=true;p.air=Math.min(.18,p.air)}
        if(p.air<=0){
          slam(p,p.dive?175:113,p.dive?61+g.wave*7:25,14);p.ifr=Math.max(p.ifr,.13);
          emitAt("land",p,{id:p.id,r:p.dive?175:113});
        }
      }
      const aimed=Number.isFinite(m.aim);
      if(aimed||p.moving&&(!p.charge||m.strike))p.aim=aimed?m.aim:Math.atan2(p.dy,p.dx);
      if(p.air>0||p.dive&&m.strike){p.charge=0;return}
      p.dive=false;
      if(m.strike&&p.recover<=0){
        p.charge=Math.min(1,p.charge+dt*(p.spec===0&&p.rank>=4?2.15:1.44));
        p.face=Math.cos(p.aim)<0?-1:1;
      }
      if(!p.charge||m.strike&&p.dash<=0&&p.charge<1)return;
      const a=p.aim,c=p.charge,r=148+97*c,dash=p.dash>0;
      p.attack=.24;p.recover=.31;p.charge=0;
      emitAt("strike",p,{id:p.id,angle:a,r,c});
      for(const e of g.enemies){
        if(e.hp<=0||dist(e,p)>r+e.r||Math.cos(direction(p,e)-a)<.45-c*.4)continue;
        const execute=e.hp/e.max<(e.boss?.085:.32)&&dist(e,p)<106+e.r;
        if(execute){
          emitAt("execute",e,{id:p.id});p.ifr=Math.max(.27,p.ifr);p.cd=0;heal(p,4);
        }
        hit(p,e,execute?e.max*3:(25+g.wave*6)*(1+2.35*c)*(dash?1.6:1),D.heroes[p.id][3],a);
        if(c>.49||dash)launch(p,e,a,780);
      }
      if(c>.55){
        projectile(p,a,812,30+g.wave*6,23,D.heroes[p.id][3],{pierce:6,life:.68,chain:p.id===3});
        technique(p,a,false);
      }
    }
    // The dispatcher owns the stage fork and the roaming market. Modal screens
    // suspend the simulation so co-op players can agree on their next district.
    function chooseStop(i){
      if(!g.decision)return false;
      if(g.decision.kind==="fork"){
        const route=g.decision.cards[i];
        if(!route)return false;
        g.lane=route.id;g.next=route;g.history.push(route.id);
        g.decision=null;g.breakTime=0;
        if(g.lane===0){g.parts+=5;market()}
        if(g.lane===2)for(const p of units){
          p.stats[0]+=18;p.stats[13]+=15;p.rage=100;
        }
      }else{
        if(i===3){g.decision=null;return true}
        const item=g.decision.cards[i];
        if(!item||item.sold||g.parts<item.price)return false;
        item.sold=true;g.parts-=item.price;
        if(i===0){
          heal(tower,100);for(const p of units)heal(p,60);
        }else if(i===1){
          for(const p of units){p.rage=100;p.meter+=12;if(p.meter>=30)awaken(p)}
        }else for(const p of units)gift(p,item.id);
        emitAt("build",tower);
      }
      return true;
    }
    function gift(p,id){
      if(p.weapons.length===4&&!p.weapons.some(w=>w.id===id)){
        // Full builds retain all four slots and receive a bonus sidearm instead.
        p.side={id,lv:2,cd:0,ev:false};
        save.seen[id]=Math.max(save.seen[id],2);
      }else upgrade(p,"weapon",id);
      emitAt("gift",p,{id});
    }
    function market(){
      g.decision={kind:"shop",cards:[{price:4},{price:6},{price:9,id:30+num(10)}]};
    }
    function split(){
      const secret=g.saved+g.deliveries>g.history.filter(id=>id===2).length;
      const cards=[0,1,2].slice(0,secret?3:2).map(id=>({
        id,boss:(g.wave*2+id+order[g.wave])%12,incident:(g.wave*3+id+g.scene)%8,scene:(g.scene+id+1)%7
      }));
      g.decision={kind:"fork",cards};
    }
    function incident(id){
      const s=g.incident={id,time:0,tick:0,left:12,x:units[0].x<640?1015:222,y:268+rnd(270)};
      if(id===3){tune(5);s.lock=5}
      if(id===7){
        s.rivals=[0,1].map(i=>{
          const e=spawn((g.wave+i+4)%11,true,{x:i?1040:240,y:395});
          e.hp=e.max=Math.round(e.hp*.25);e.rival=true;return e;
        });
      }
      emitAt("alert",tower,{id});
    }
    function dispatch(dt){
      if(g.phase!=="wave")return;
      if(!g.reported&&g.elapsed>=3.5){
        g.reported=1;incident(g.next?.incident??(g.wave*3+g.offset)%8);
      }else if(g.reported===1&&g.duration>=48&&g.elapsed>=29){
        g.reported=2;incident((g.wave*3+g.offset+4)%8);
      }
      const s=g.incident;
      if(!s)return;
      s.time+=dt;s.tick-=dt;s.left-=dt;
      const p=nearest(s,units)||units[0];
      if(s.id===1){
        if(s.tick<=0){s.tick=3.75;s.y=units.find(p=>p.hp>0)?.y||290;s.x=-230;s.victims=new Set()}
        if(s.tick<2.4){
          s.x+=1050*dt;
          for(const t of units.concat(g.enemies))if(Math.abs(t.y-s.y)<48&&Math.abs(t.x-s.x)<205&&!s.victims.has(t)){
            s.victims.add(t);
            if(t.stats)damage(t,17);else hit(p,t,150+g.wave*35,4);
          }
        }
      }else if(s.id===2&&s.tick<=0){
        s.tick=2.22;
        const q=units[num(units.length)];
        hazard(q,123,1.08,19,.19,"stomp");
      }else if(s.id===3&&g.station!==s.lock){
        g.parts+=3;emitAt("parry",p);s.left=0;
      }else if(s.id===4){
        g.zone=Math.min(288,s.time*45,s.left*120);
      }else if((s.id===5||s.id===6)&&dist(s,p)<77){
        if(s.id===5)market();
        else{
          collect({...s,type:5,value:num(8)},p);
          gift(p,30+num(10));
        }
        s.left=0;
      }else if(s.id===7){
        const [a,b]=s.rivals;
        if(a.hp<=0||b.hp<=0)s.left=0;
        else if(s.tick<=0){
          s.tick=1.2;
          hazard(a,28,.68,14,.14,"line",{X:b.x,Y:b.y});
          emitAt("arc",a,{X:b.x,Y:b.y,id:8});
          hit(p,a,a.max*.11,8);hit(p,b,b.max*.11,8);
        }
      }
      if(s.left<=0){
        if(s.id===4)g.zone=0;
        if(s.rivals)for(const e of s.rivals)if(e.hp>0){e.hp=0;emitAt("warp",e)}
        g.incident=null;
      }
    }
    function fighter(p,dt,move={}){
      p.echo-=dt;
      if(p.hp<=0){
        p.revive=nearest(p,units,96)?p.revive+dt:0;
        if(p.revive>1.7){p.hp=p.max*.52;p.ifr=2;emitAt("revive",p)}
        return;
      }
      p.chill=(p.chill||0)-dt;p.flash-=dt;p.ifr-=dt;p.cd-=dt*(g.station===1?1.6:1);
      p.attack-=dt;p.dash-=dt;
      const x=move.x||0,y=move.y||0,n=Math.hypot(x,y);
      p.moving=n>.08;
      if(p.moving&&p.dash<=0){p.dx=x/n;p.dy=y/n;if(x)p.face=Math.sign(x)}
      if(move.dash&&p.cd<=0){
        p.cd=1.48/(1+p.stats[13]*.01);p.dash=.163;p.ifr=Math.max(p.ifr,.37);
        if(g.bullets.some(b=>b.evil&&dist(p,b)<b.r+60)||g.enemies.some(e=>e.hp>0&&e.dash>0&&dist(e,p)<e.r+85)||
            g.hazards.some(h=>!h.p&&h.delay>0&&h.delay<.17&&dist(p,h)<h.r)){
          g.slow=p.spec===1&&p.rank>=4?1.65:1.06;emitAt("slow",p);
        }
        if(g.incident?.id===0)g.incident.flare=1;
        if(g.beat>=.75)pulse(p);
        else p.chain=0;
        technique(p,Math.atan2(p.dy,p.dx),true);
        if(p.id===0)blast(p,p,145,42,1);
        emitAt("dash",p);
      }
      manual(p,move,dt);
      if(move.rush&&p.rage>=100){
        p.rage=0;p.ifr=1.3;
        blast(p,p,465,116+g.wave*22,p.weapons[0].id);
        for(let i=0;i<24;i++)projectile(p,i*tau/24,533,36+g.wave*3,15,p.weapons[0].id,{pierce:8});
        switch(p.id){
          case 0:for(let i=0;i<6;i++)emitAt("slice",p,{angle:i*tau/6,id:1,r:286});break;
          case 1:for(const e of g.enemies){e.slow=5;if(!e.boss)e.stun=2.1}break;
          case 2:p.ifr=4.5;heal(tower,22);break;
          case 3:for(const e of g.enemies){emitAt("arc",p,{id:8,X:e.x,Y:e.y});hit(p,e,40,8)}break;
          case 4:for(const e of g.enemies)hit(p,e,32,7);p.cd=0;break;
          case 5:heal(p,p.max*.17);break;
          case 6:for(const e of g.enemies){e.fire=3;e.arson=p}break;
          case 7:for(const q of g.items)if(q.type<2)collect(q,p);break;
          case 8:for(const w of p.weapons)w.cd=0;break;
          case 9:for(const e of g.enemies.slice(0,8))hazard(e,116,.65,68,.1,"bomb",{p,id:9});break;
        }
        emitAt("rush",p,{id:p.id});
      }
      const speed=dt*(p.dash>0?910:n<.08?0:p.speed*(1+p.stats[3]*.01)*(p.chill>0?.6:1));
      p.x+=speed*p.dx;p.y+=speed*p.dy;bounds(p,g.zone*.45);
      if(p.x<g.zone||p.x>1280-g.zone||p.y<122+g.zone*.44||p.y>700-g.zone*.44)damage(p,10);
      const e=nearest(p,g.enemies,910);
      for(const w of (p.side?[...p.weapons,p.side]:p.weapons)){
        w.cd-=dt*(p.awake>0?1.5:1);if(w.cd<=0&&e&&e.hp>0)fire(p,w,e);
      }
    }
    function end(type){
      if(g.over)return;
      g.over=type;save.high[mode]=Math.max(save.high[mode],g.score);
      if(type==="win"){save.wins++;save.coins+=45;g.earned+=45}
      if(daily){
        save.dailyScore=save.daily===day?Math.max(g.score,save.dailyScore):g.score;save.daily=day;
      }
      emitAt(type,tower);
    }
    function clear(){
      if(g.twin)save.bosses[g.twin.type]=1;
      g.newBadge=!save.bosses[g.bossId];save.best=Math.max(save.best,g.wave);save.bosses[g.bossId]=1;
      g.rerolls++;g.boss=null;g.zone=0;g.phase="break";g.breakTime=4;
      for(const q of g.items)if(q.life>0&&q.type<2)collect(q,units[0]);
      for(const p of units){
        heal(p,Math.max(26,p.max*.25));p.rage=Math.min(100,p.rage+20);p.air=p.charge=p.dash=0;
      }
      heal(tower,30);g.parts+=4;
      g.enemies=[];g.hazards=[];g.bullets=[];g.items=[];
      if(g.wave===g.limit)end("win");
      else{if(journey)split();emitAt("clear",tower)}
    }
    function step(dt,inputs=[]){
      if(g.over||g.draft||g.decision)return;
      if(g.intro>0){g.intro-=dt;return}
      if(g.phase==="break"){
        if((g.breakTime-=dt)<=0){
          g.wave++;g.stop=0;g.reported=false;g.scene=g.next?.scene??((g.scene+1)%7);g.elapsed=0;g.phase="wave";crateIn=5;spawnIn=.3;
          emitAt("wave",tower);
        }
        return;
      }
      g.slow=Math.max(0,g.slow-dt);
      if(g.incident?.flare)g.incident.flare=Math.max(0,g.incident.flare-dt);
      g.time+=dt;g.elapsed+=dt;g.combo-=dt;if(g.combo<=0)g.streak=0;
      if((saveTick+=dt)>10){saveTick=0;emitAt("save",tower)}
      if((second+=dt)>=1){
        second-=1;
        if(tower.hp>0)heal(tower,units.reduce((s,p)=>s+p.stats[9],0)+base.ranks[61]/5);
        for(const p of units)if(p.hp>0)heal(p,p.stats[11]);
      }
      if(g.phase==="wave"&&g.elapsed>=g.duration)bossIntro();
      dispatch(dt);
      if(g.decision)return;
      if((spawnIn-=dt)<=0){
        if(g.enemies.length<77){
          spawn();if(g.station===5)spawn();
          if(units.length===2&&rnd()<.70)spawn();
          if(g.elapsed>9&&Math.floor(g.elapsed)%10===0){
            const front={x:num(2)?28:1250,y:196+rnd(335)};
            for(let i=0;i<3;i++)spawn(num(15),false,{x:front.x,y:front.y+i*48});
          }
        }
        spawnIn=Math.max(.23,1.02-g.wave*.061)*(.65+rnd(.55))*(g.phase==="boss"?1.6:1);
      }
      if((crateIn-=dt)<=0){
        const q={x:130+rnd(1010),y:217+rnd(383)};
        if(!g.items.some(q=>q.type===5)&&g.elapsed<8)drop(q,5,num(8));
        else drop(q,2+num(3));
        crateIn=g.station===4?5:10;
      }
      // Resolve the action against the timing window visible when the input arrived.
      for(const p of units)fighter(p,dt,inputs[p.i]);
      const before=g.beat;
      g.beat=(g.beat+dt*D.tempos[g.station]/480)%1;
      if(before<.75&&g.beat>=.75&&units.some(p=>p.hp>0&&p.cd<=0))emitAt("ready",tower);
      routes(dt);
      defenses(dt);mobs(dt);ordnance(dt);supplies(dt);
      g.enemies=g.enemies.filter(e=>e.hp>0);
      if(tower.hp<=0||!units.some(p=>p.hp>0)){end("lost");return}
      if(g.boss&&g.boss.hp<=0&&(!g.twin||g.twin.hp<=0))clear();
      if(!g.over&&!g.decision&&g.xp>=g.need){
        g.xp-=g.need;g.level++;g.need=5+Math.floor(g.level*.91);
        remaining=units.length-1;draft(units[0]);emitAt("level",tower);
      }
    }
    // The first assault is visible as soon as gameplay opens.
    for(let i=0;i<5;i++)spawn(i,false,{x:i%2?1120+num(120):60+num(120),y:220+83*i});
    return g;
  }
  return {profile,cost,train,open,stat,modName,create,dist,direction,offset,clamp};
})();
