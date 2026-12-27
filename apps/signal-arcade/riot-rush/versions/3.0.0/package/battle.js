// The arena uses a fixed 60 Hz simulation. Floor depth and height are independent.
const Rush = (() => {
  const heroes = [
    {name:"Riptide", sheet:"surgeposes", color:"#22eaff", hp:135, size:194, step:6.7, power:1.18, tempo:1, move:"Tidal Crush", role:"Power"},
    {name:"Volt", sheet:"volt", color:"#bcff27", hp:96, size:164, step:8.6, power:.92, tempo:1.23, move:"Chain Bolt", role:"Speed"},
    {name:"Nova", sheet:"nova", color:"#ff559f", hp:112, size:182, step:7.5, power:1.04, tempo:1.1, move:"Frost Fang", role:"Frost"},
    {name:"Kumo",sheet:"kumo",color:"#ff765e",hp:119,size:184,step:7.3,power:1.08,tempo:1.09,move:"Scarlet Moon",role:"Samurai"},
    {name:"Razor",sheet:"razor",color:"#3effa4",hp:88,size:176,step:9.1,power:.91,tempo:1.34,move:"Blade Storm",role:"Assassin"},
    {name:"Bunker",sheet:"bunker",color:"#ffbe30",hp:159,size:206,step:6.1,power:1.28,tempo:.95,move:"Fault Line",role:"Tank"},
    {name:"Echo",sheet:"echo",color:"#ff9a53",hp:105,size:176,step:8.1,power:.97,tempo:1.17,move:"Feedback",role:"Sonic"}
  ];
  const gang = [
    {name:"Claw",hp:43,size:157,step:3.25,range:125,delay:26,damage:9},
    {name:"Croak",hp:34,size:145,step:3,range:560,delay:40,damage:9},
    {name:"Ram",hp:68,size:183,step:2.45,range:370,delay:44,damage:14},
    {name:"Octoflux",hp:241,size:242,step:3.35,range:170,delay:36,damage:14,sheet:"inkposes"},
    {name:"Caldera",hp:330,size:264,step:3.65,range:179,delay:38,damage:17,sheet:"caldera"},
    {name:"Overdrive",hp:530,size:275,step:4.1,range:188,delay:32,damage:18,sheet:"overdrive"},
    {name:"Viper",hp:49,size:155,step:4.4,range:265,delay:24,damage:12,sheet:"bandits",row:0,style:"blink"},
    {name:"Bulk",hp:82,size:181,step:2.55,range:151,delay:36,damage:13,sheet:"bandits",row:1,style:"guard"},
    {name:"Fuse",hp:40,size:153,step:3.3,range:690,delay:35,damage:16,sheet:"bandits",row:2,style:"bomb"},
    {name:"Jet",hp:54,size:164,step:4.15,range:412,delay:31,damage:14,sheet:"raiders",row:0,style:"swoop"},
    {name:"Slug",hp:72,size:182,step:3.15,range:215,delay:32,damage:15,sheet:"raiders",row:1,style:"spin"},
    {name:"Patch",hp:46,size:151,step:3.45,range:620,delay:52,damage:12,sheet:"raiders",row:2,style:"heal"},
    {name:"Blaze",hp:412,size:245,step:4.25,range:180,delay:31,damage:18,sheet:"blazeposes"},
    {name:"Bass Queen",hp:310,size:247,step:3.6,range:181,delay:35,damage:16,sheet:"chiefs",row:0},
    {name:"Dealer",hp:465,size:247,step:4,range:197,delay:30,damage:19,sheet:"chiefs",row:1},
    {name:"Ronin",hp:610,size:275,step:4.35,range:216,delay:31,damage:21,sheet:"chiefs",row:2},
    {name:"Mute Owl",hp:680,size:279,step:4.25,range:208,delay:32,damage:20,sheet:"mute"}
  ];
  const stages=[
    {name:"Lantern Pier",scene:"lantern",floor:.73,waves:[[0,0,0],[1,0,0,1],[2,0,0,1],[3]],
      pattern:["punch","shot","quake"],tip:"Punch back incoming shots"},
    {name:"Midnight Fair",scene:"cities",row:1,waves:[[6,0,6],[1,7,0,6],[6,6,7,1],[13]],
      pattern:["quake","spin","charge"],rule:"bonus",tip:"Gold rush · Smash the cases"},
    {name:"Sunset Skyway",scene:"skyway",floor:.69,waves:[[2,0,9],[0,2,8,0,2],[2,9,7,1,8],[4]],
      pattern:["charge","quake","punch"],rule:"laser",tip:"Jump the warning lanes"},
    {name:"Ash Island",scene:"cataclysm",row:1,waves:[[8,6,8,1],[10,7,9,2],[0,8,6,8,10],[12]],
      pattern:["charge","bomb","quake","spin"],rule:"rain",tip:"Watch for falling fire"},
    {name:"Crash Works",scene:"cities",row:2,waves:[[11,7,6,2],[8,10,9,11,1],[2,7,11,10,9],[14]],
      pattern:["blink","bomb","shot","blink"],rule:"current",tip:"Stop the medics · Belt pulls left"},
    {name:"Tempest Mile",scene:"cataclysm",row:0,waves:[[6,8,9,10],[10,7,1,11,9],[2,6,8,1,11],[5]],
      pattern:["shot","charge","quake","bomb"],rule:"storm",tip:"Lure rivals into lightning"},
    {name:"Signal Tower",scene:"core",floor:.69,waves:[[11,7,9,6,2],[10,6,8,9,1],[7,11,10,8,6],[15]],
      pattern:["blink","shot","spin","bomb","charge","quake"],rule:"laser",tip:"Cut through the last guard"}
  ];
  // Only campaign stages award medals. The goal and its progress belong to this attempt.
  const goals=[
    ["Hit combo",8],["Break cases",8],["Air hits",4],["Perfect dodges",2],
    ["Different moves",5],["Lightning hits",2],["Rush hits",6]
  ];
  const gear=[
    ["Coil Bat","Send rivals flying into the pack",46,3],
    ["Jet Hammer","Smash the ground in a wide circle",66,5],
    ["Frost Edge","Dash through rivals and freeze them",42,4],
    ["Pulse Gun","Fire a spread of three energy bolts",25,4],
    ["Road Jacket","Damage reduction",8,"%"],
    ["Wing Kicks","Move speed and dash recovery",7,"%"],
    ["Star Cuff","Damage dealt",6,"%"],
    ["Bass Boost","Rush charge rate",12,"%"],
    ["Life Guard","Health recovered per knockout",2," HP"],
    ["High Roller","Coin bonus",15,"%"]
  ];
  const rank=xp=>Math.min(10,1+Math.floor(xp/160));
  function profile(raw){
    const valid=(v,max,fallback=0)=>Number.isSafeInteger(v)?clamp(v,0,max):fallback;
    const ids=heroes.map((_,i)=>i),ranks=gear.map((_,i)=>Math.max(i===0||i===4?1:0,valid(raw?.ranks?.[i],5)));
    return {...Legends.history(raw,ids,valid),medals:stages.map((_,i)=>raw?.medals?.[i]===true),record:valid(raw?.record,999999),coins:valid(raw?.coins,9999999,500),unlocked:valid(raw?.unlocked,stages.length),
      xp:ids.map(i=>valid(raw?.xp?.[i],1440)),ranks,
      kit:ids.map(i=>[0,4].map((start,j)=>{
        const id=raw?.kit?.[i]?.[j];
        return Number.isInteger(id)&&ranks[id]&&Number(id>=4)===j?id:start;
      }))};
  }
  function price(data,i){return [240,180,300,480,720,0][data.ranks[i]]}
  function outfit(data,hero,i,upgrade=false){
    if(!gear[i]||!heroes[hero])return false;
    if(upgrade){
      const cost=price(data,i);
      if(!cost||data.coins<cost)return false;
      data.coins-=cost;data.ranks[i]++;
    }
    if(!data.ranks[i])return false;
    data.kit[hero][Number(i>=4)]=i;
    return true;
  }
  const strength=(i,r)=>Math.round(gear[i][2]*(i<4?1+.17*(r-1):r));
  const bonus=(p,i)=>p.wear===i?strength(i,p.quality):0;
  const upgrades=[
    {title:"Heavy Hands",detail:"+25% damage",sprite:5},
    {title:"Iron Hide",detail:"+45 max HP",sprite:6},
    {title:"Live Wire",detail:"+60% charge",sprite:7},
    {title:"Quick Draw",detail:"Faster weapon",sprite:0},
    {title:"Second Wind",detail:"+1 extra life",sprite:8},
    {title:"Air Time",detail:"+75% air hits",sprite:5},
    {title:"Lucky Hit",detail:"Every 5th hit x2",sprite:9},
    {title:"Bloodlust",detail:"+4 HP per K.O.",sprite:6},
    {title:"Counter",detail:"Return shots x3",sprite:2}
  ];
  const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
  const floorY=y=>clamp(y,466,645);
  const rivals=[0,1,2,6,7,8,9,10,11];
  const space=810;
  const strike={
    jab:   {duration:15,start:4,stop:8,range:168,power:13,push:3},
    cross: {duration:17,start:5,stop:10,range:184,power:16,push:4},
    launch:{duration:27,start:8,stop:14,range:210,power:24,push:12},
    dive:  {duration:28,start:2,stop:25,range:164,power:20,push:8},
    upper: {duration:30,start:5,stop:15,range:176,power:26,push:9},
    spin:  {duration:33,start:7,stop:18,range:206,power:21,push:9},
    slam:  {duration:29,start:1,stop:14,range:247,power:31,push:12},
    drive: {duration:24,start:4,stop:15,range:194,power:22,push:10}
  };
  const timers=(a,...keys)=>{for(const k of keys) if(a[k]>0)a[k]--};
  const dist=(a,b)=>Math.hypot(a.x-b.x,1.7*(a.y-b.y));
  // The renderer and combat use the same footprint, measured from the attacker's feet.
  function threat(e){
    switch(e.move){
      case "blink":return {reach:354,depth:54,height:72};
      case "charge":case "swoop":{
        const dive=e.move==="swoop",speed=dive?20:e.boss?15:13,ticks=dive?26:34,front=103;
        return {reach:speed*ticks+front,depth:55,height:82,speed,ticks,front};
      }
      case "shot":return {reach:1200,depth:e.boss?110:42,height:78};
      case "quake":case "spin":{
        const reach=e.move==="quake"?298:228;
        return {reach,depth:reach/1.7,height:48};
      }
      default:return {reach:gang[e.kind].range+32,depth:e.boss?54:48,height:105};
    }
  }
  function inFront(e,p,zone,reach=zone.reach){
    const forward=(p.x-e.x)*e.dir;
    return !p.dead&&forward>=0&&forward<reach&&Math.abs(p.y-e.y)<zone.depth&&p.z<zone.height;
  }
  // Effect times are simulation ticks. A second application refreshes rather
  // than stacking, so a volley cannot multiply poison or permanently stun.
  const effects=Object.freeze({poison:240,shrink:240,giant:300,burn:150,freeze:90,shock:90,blind:150,slow:240,haste:300});
  const effectKeys=Object.keys(effects);
  const opposites={giant:"shrink",shrink:"giant",freeze:"burn",burn:"freeze",slow:"haste",haste:"slow"};
  const afflictions=[null,"poison","slow","blind","burn","shock","poison","slow","burn","shrink","shock","freeze","burn","freeze","shrink","slow","blind"];
  const specials=["Breaker toss","Flash chain","Icebreaker","Moon draw","Shadow strike","Titan stomp","Sonic wave"];
  const scale=a=>a.giant?1.32:a.shrink?.69:1;
  const strengthFactor=a=>a?.giant?1.35:a?.shrink?.67:1;
  const freshEffects=()=>({...Object.fromEntries(effectKeys.map(k=>[k,0])),
    freezeGuard:0,shockGuard:0,poisoner:null,burner:null,burnClock:0,poisonClock:0});
  function spawn(x,y,hp){
    return {x,y,hp,max:hp,z:0,vz:0,vx:0,walking:0,dir:1,stun:0,flash:0,safe:0,dead:0,age:0,
      ...freshEffects(),parry:0,parryCool:0,specialCool:0,specialPose:0,winding:0};
  }
  class Run {
    constructor(hero,send=()=>{},hard=false,partner=null,data=profile(),start=0,gauntlet=false) {
      this.secret=start===8&&data.secretOpen&&!gauntlet;
      if(start===8&&!this.secret)start=0;
      this.practice=start===-3;
      if(this.practice){
        // The practice room has no rewards, score records or campaign writes.
        data=profile(data);partner=null;hard=false;gauntlet=false;start=0;
        this.drills=Legends.arts.map(()=>false);
      }
      this.daily=start===-2?Legends.daily():null;
      if(this.daily){hero=this.daily.hero;hard=false;partner=null;gauntlet=false}
      this.oil=this.rig=0;
      this.hero=hero;
      this.survival=start===-1;
      this.round=0;
      this.profile=data;this.earned=0;this.gauntlet=gauntlet;
      this.send=send;
      this.hard=hard;
      this.stats=heroes[hero];
      this.score=this.ko=this.combo=this.bestCombo=this.frame=this.hitStop=0;
      this.lives=2;
      this.mods=upgrades.map(()=>0);
      this.players=(partner==null?[hero]:[hero,partner]).map((id,i)=>({
        ...spawn(0,0,heroes[id].hp),hero:id,stats:heroes[id],seat:i,energy:45,size:heroes[id].size
      }));
      for(const p of this.players){
        [p.weapon,p.wear]=data.kit[p.hero];
        p.quality=data.ranks[p.wear];p.rank=rank(data.xp[p.hero]);
        p.path=data.paths[p.hero];p.element=data.mods[p.hero];p.skin=data.colors[p.hero];
        if(this.daily){
          p.rank=4;p.weapon=this.daily.weapon;p.element=this.daily.element;p.wear=4;p.quality=1;p.path=0;
        }
        data.used[p.hero]=true;
        p.max+=(p.rank-1)*6;
      }
      this.p=this.players[0];
      this.duo=this.players.length===2;
      this.begin(this.secret?6:this.daily?this.daily.stage:gauntlet?0:Math.min(data.unlocked,start,stages.length-1));
    }
    badge(i){
      if(this.practice||this.profile.badges[i])return;
      this.profile.badges[i]=true;
      this.event("trophy",{id:i});
    }
    clearStatus(a){Object.assign(a,freshEffects())}
    applyStatus(target,key,ticks=effects[key],source=this.p){
      if(!target||target.dead||target.transform||!Object.hasOwn(effects,key)||!Number.isFinite(ticks)||ticks<1)return false;
      if((key==="freeze"||key==="shock")&&(target[key]||target[key+"Guard"]))return false;
      const player=target.seat!=null;
      let duration=clamp(Math.round(ticks),1,900);
      if(target.boss&&key!=="haste"&&key!=="giant")duration=Math.max(1,Math.round(duration*.56));
      if(key==="freeze"||key==="shock"){
        duration=Math.min(duration,player?39:target.boss?64:180);
      }
      if(opposites[key])target[opposites[key]]=0;
      if(key==="freeze")target.burner=null;
      const fresh=!target[key];
      target[key]=Math.max(target[key]||0,duration);
      if(key==="poison"||key==="burn"){
        target[key+"er"]=source;
        if(fresh)target[key+"Clock"]=key==="burn"?30:45;
      }
      if(fresh)this.event("status",{target,key,source});
      return true;
    }
    tickEffects(a){
      timers(a,"freezeGuard","shockGuard");
      for(const key of effectKeys){
        if(!a[key])continue;
        const left=--a[key];
        if(!left&&(key==="freeze"||key==="shock"))a[key+"Guard"]=a.seat!=null?120:a.boss?90:36;
        if(key==="poison"||key==="burn"){
          const fire=key==="burn",source=a[key+"er"];
          if(!left)a[key+"er"]=null;
          if(--a[key+"Clock"]>0&&left)continue;
          a[key+"Clock"]=fire?30:45;
          if(a.seat!=null){
            // A lingering ailment cannot eat a spare life or chain hit-stun.
            if(!a.burst&&a.hp>1){a.hp=Math.max(1,a.hp-(fire?3:2));a.flash=3}
          }else{
            this.hurt(a,fire?5:4,1,0,key,source?.seat!=null?source:this.p);
            if(a.dead||a.transform)return;
          }
        }
      }
    }
    chooseRoad(i){
      if(this.secret||this.area||this.time||!Legends.routes[i]||!this.goal)return;
      this.road=i;
      if(i===2&&!this.enemies[0]?.elite){
        const e=this.enemies[0];
        if(e){e.elite=true;e.hp=e.max=Math.round(e.max*2.1);e.size*=1.17;this.applyStatus(e,e.kind%2?"haste":"giant",210,e)}
      }
      if(i===0){
        const ids=Legends.offers.map((_,j)=>j);
        this.deals=Array.from({length:3},()=>ids.splice(Math.floor(Math.random()*ids.length),1)[0]);
      }
    }
    purchase(i){
      const id=this.deals?.[i],deal=Legends.offers[id];
      if(this.mode!=="market"||!deal||this.profile.coins<deal[2])return false;
      this.profile.coins-=deal[2];this.deals[i]=null;
      if(id===1)this.lives++;
      if(id===3)this.oil++;
      if(id===4)this.rig++;
      for(const p of this.players){
        if(id===0&&!p.dead)p.hp=Math.min(p.max,p.hp+65);
        if(id===2)p.energy=100;
        if(id===5){p.max+=25;if(!p.dead)p.hp+=25}
      }
      this.event("earn");return true;
    }
    // Preserve the order of press edges, even when multiple taps land in a
    // single tick or during hit stop. Holding the button only helps with rescues.
    readButtons(p,keys){
      const hits=keys.presses??Number(!!keys.tap);
      const follow=keys.comboPresses??Number(!!keys.combo&&!p.comboHeld);
      p.comboHeld=!!keys.combo;
      if(p.dead||this.finish)return;
      if(keys.sequence){
        for(const key of keys.sequence)this.tap(p,key);
      }else{
        for(let i=0;i<Math.min(4,hits);i++)this.tap(p,"hit");
        for(let i=0;i<Math.min(6,follow);i++)this.tap(p,"combo");
      }
      for(const key of ["jump","dash","rush","weapon","special","parry"])if(keys[key])p.queue[key]=12;
      if(keys.hit&&!hits&&!keys.sequence&&!p.series)p.queue.hit=8;
    }
    tap(p,key){
      if(key==="hit"){
        if(p.atk?.kind==="upper"&&!p.atk.series)p.queue.chase=10;
        if(p.series){this.resetSeries(p);p.chain=p.link=0}
        p.count=Math.min(4,p.count+1);
        p.basics=Math.min(4,p.basics+1);
      }else if(key==="combo"&&p.count){
        if(!p.series){
          p.series=p.count;
          this.event("chain",p);
        }
        const length=Legends.arts[p.series-1][2].length;
        if(p.requested>=length)return;
        p.requested++;
      }else return;
      p.window=42;
    }
    resetSeries(p){
      p.count=p.phase=p.window=p.series=p.basics=p.requested=0;
    }
    comboMove(p){
      if(!p.series||p.atk||p.dash||p.basics)return;
      const list=Legends.arts[p.series-1][2],i=p.phase;
      if(i===list.length){this.resetSeries(p);p.chain=p.link=0;return}
      if(i>=p.requested)return;
      const kind=list[i];
      const target=this.enemies.filter(e=>!e.dead&&dist(p,e)<365).sort((a,b)=>dist(p,a)-dist(p,b))[0];
      if(target&&!p.blind){
        p.dir=Math.sign(target.x-p.x)||p.dir;
        p.y=floorY(p.y+clamp(target.y-p.y,-28,28));
        p.vx=p.dir*clamp((Math.abs(target.x-p.x)-116)*.24,0,12);
      }
      if(kind==="dive"&&!p.z)p.vz=6;
      if(kind==="slam")p.vz=-24;
      p.phase++;
      p.atk={kind,t:0,targets:new Set(),series:p.series,step:p.phase,end:p.phase===list.length};
      this.event("swing",{p,kind});
    }
    finisher(p,a){
      this.event("final",{p,series:a.series});
      const radius=[215,255,284,362][a.series-1]+(p.path===0?63:0);
      const force=[12,19,14,27][a.series-1];
      let connected=false;
      for(const e of this.enemies){
        if(e.dead||e.transform||dist(e,p)>radius)continue;
        connected=true;
        this.hurt(e,force*(p.path===0?1.25:1),Math.sign(e.x-p.x)||1,9,"final",p);
        if(a.series===2&&!e.boss&&!e.dead)e.vz=13;
      }
      if(!connected)return;
      Encore.flourish(this,p);
      if(p.path===2)p.hp=Math.min(p.max,p.hp+3);
      if(p.rank>=6){
        if(p.path===0)for(const d of [-34,34])this.fire(p,p.y+d,17,16);
        if(p.path===1)this.echoes.push({p,x:p.x,y:p.y,wait:9,damage:force});
        if(p.path===2)for(const e of this.enemies)if(!e.dead){e.stun=Math.max(e.stun,35);e.wind=e.rush=e.retaliate=0}
        this.signature(p);
      }
      if(this.practice){
        if(!this.drills[a.series-1]){
          this.drills[a.series-1]=true;
          this.event("drill",{p,complete:this.drills.every(Boolean)});
        }
        return;
      }
      if(this.profile.styles[a.series-1])return;
      this.profile.styles[a.series-1]=true;
      if(this.profile.styles.every(Boolean))this.badge(1);
      this.event("earn");
    }
    // A fighter's signature and the selected discipline can trigger together.
    signature(p){
      const live=this.enemies.filter(e=>!e.dead&&!e.transform);
      const near=live.filter(e=>dist(e,p)<=380);
      switch(p.hero){
        case 0:
          for(const e of near)if(!e.boss){
            const dir=Math.sign(e.x-p.x)||p.dir;
            e.vx=dir*22;e.toss={owner:p,left:21,dir,hit:new Set()};
          }
          break;
        case 1:{
          const far=live.sort((a,b)=>dist(b,p)-dist(a,p))[0];
          if(far){
            this.event("arc",{p,e:p,mate:far});
            this.hurt(far,23,p.dir,5,"arc",p);
          }
          break;
        }
        case 2:
          for(const e of near)this.applyStatus(e,"freeze",52,p);
          break;
        case 3:
          for(const b of this.bullets)if(!b.friend&&dist(b,p)<480){
            b.friend=true;b.owner=p;b.v*=-1.6;b.ttl=90;this.event("reflect",b);
          }
          p.safe=Math.max(p.safe,12);
          break;
        case 4:
          for(const d of [-1,1])this.echoes.push({p,x:p.x+d*140,y:p.y,wait:d===1?6:12,damage:9});
          break;
        case 5:
          for(const e of near)if(!e.boss)e.vz=14;
          for(const a of this.props)if(a.hp&&dist(a,p)<410)this.crack(a,p);
          break;
        case 6:
          for(const e of near)this.applyStatus(e,"slow",210,p);
          this.echoes.push({p,x:p.x,y:p.y,wait:10,damage:18});
          break;
      }
      this.event("master",p);
    }
    imbue(p,e){
      const type=p.element,paired=p.wear===Legends.elements[type][2];
      let multiplier=1;
      if(type===0){
        for(const o of this.enemies)if(!o.dead&&(o===e||paired&&dist(e,o)<225)){
          this.applyStatus(o,"burn",90,p);
        }
      }
      if(type===1){
        this.applyStatus(e,"shock",64,p);
        const victims=this.enemies.filter(o=>o!==e&&!o.dead&&dist(o,e)<516)
          .sort((a,b)=>dist(a,e)-dist(b,e)).slice(0,paired?4:1);
        for(const o of victims){
          this.event("arc",{p,e,mate:o});
          this.hurt(o,15,1,3,"arc",p);
        }
      }
      if(type===2){
        if(paired||e.chill){this.applyStatus(e,"freeze",91,p);e.chill=0}
        else{e.chill=310;e.stun=18}
      }
      if(type===3&&!p.dead)p.hp=Math.min(p.max,p.hp+(paired?8:4));
      if(type===4&&++p.precision%(paired?2:3)===0){multiplier=2;this.event("critical",e)}
      this.event("element",{e,p});
      return multiplier;
    }
    rescue(p,keys){
      const mate=this.players[1-p.seat];
      if(!mate||!mate.dead||mate.out||!keys.combo||p.dead||p.stun||dist(mate,p)>158){
        p.rescue=0;return false;
      }
      this.resetSeries(p);p.atk=null;p.walking=0;
      if(++p.rescue>=48){
        Object.assign(mate,spawn(mate.x,mate.y,mate.max),{safe:110,hp:Math.ceil(mate.max*.55),queue:{}});
        p.rescue=0;this.badge(8);this.event("revive",mate);this.event("earn");
      }
      return true;
    }
    // The tap action is independent of level-six combo finishers. Kumo and
    // Bunker can release early or hold until the move fires at full strength.
    special(p){
      const held=p.winding;
      p.winding=0;p.specialCool=180;p.specialPose=15;
      p.atk=null;p.chain=p.link=p.dash=0;p.queue={};this.resetSeries(p);
      p.safe=Math.max(p.safe,14);
      const live=this.enemies.filter(e=>!e.dead&&!e.transform).sort((a,b)=>dist(a,p)-dist(b,p));
      const target=live[0];
      if(target&&!p.blind)p.dir=Math.sign(target.x-p.x)||p.dir;
      const hit=(e,raw,push=9,kind="special")=>this.hurt(e,raw,Math.sign(e.x-p.x)||p.dir,push,kind,p);
      const warp=(e,dir,offset)=>{
        p.x=clamp(e.x+dir*offset,this.camera+65,this.camera+1215);
        p.y=e.y;p.dir=Math.sign(e.x-p.x)||-dir;p.vx=0;
      };
      p.castCharge=held;p.casting=true;
      this.event("special",p);
      switch(p.hero){
        case 0:
          if(target&&dist(target,p)<=260){
            const dir=p.dir;
            if(!target.boss){
              target.x=clamp(p.x+dir*74,this.camera+65,this.camera+1215);target.y=p.y;
            }
            hit(target,41,14);
            if(!target.boss){
              target.toss={owner:p,left:27,dir,hit:new Set()};
              target.vx=dir*39;target.vz=12;target.wallOwner=p;
            }
          }
          break;
        case 1:{
          const visited=new Set();
          for(let i=0;i<3;i++){
            const next=live.filter(e=>!visited.has(e)&&!e.dead&&dist(e,p)<(p.blind?190:545))
              .sort((a,b)=>dist(a,p)-dist(b,p))[0];
            if(!next)break;
            visited.add(next);
            const from={x:p.x,y:p.y,z:p.z};
            warp(next,Math.sign(next.x-p.x)||p.dir,81);
            this.event("arc",{p,e:from,mate:next});
            hit(next,35,4);this.applyStatus(next,"shock",90,p);
          }
          this.applyStatus(p,"haste",108,p);
          break;
        }
        case 2:
          for(const e of live)if(dist(e,p)<375){
            if(e.freeze){
              e.freeze=0;hit(e,79,15,"shard");
              for(const near of live)if(e!==near&&dist(e,near)<225)hit(near,16,4,"shard");
            }else{
              hit(e,25,3);this.applyStatus(e,"freeze",112,p);
            }
          }
          break;
        case 3:
          for(const b of this.bullets)if(!b.friend&&dist(b,p)<476){
            b.friend=true;b.owner=p;b.v*=-1.65;b.ttl=90;this.event("reflect",b);
          }
          for(const e of live)if(Math.abs(e.y-p.y)<104&&(e.x-p.x)*p.dir>-80&&(e.x-p.x)*p.dir<316+6*held){
            hit(e,33+held*1.75,13);this.applyStatus(e,"blind",144,p);
          }
          break;
        case 4:
          if(target&&dist(target,p)<(p.blind?180:540)){
            warp(target,-target.dir,92);
            hit(target,(p.x-target.x)*target.dir<0?43:25,3);
            this.applyStatus(target,"poison",225,p);
            for(const wait of [7,14])this.echoes.push({p,x:target.x,y:target.y,wait,damage:8});
          }
          break;
        case 5:{
          const radius=255+held*4;
          this.applyStatus(p,"giant",118+held*2,p);
          for(const e of live)if(dist(e,p)<radius){
            hit(e,27+held*.95,14);
            if(!e.boss){e.vz=16;e.wallOwner=p}
          }
          for(const a of this.props)if(a.hp&&dist(a,p)<radius)this.crack(a,p);
          break;
        }
        case 6:
          for(const e of live)if(dist(e,p)<465){
            hit(e,31,6);this.applyStatus(e,"shrink",216,p);this.applyStatus(e,"slow",144,p);
          }
          this.echoes.push({p,x:p.x,y:p.y,wait:14,damage:16});
          break;
      }
      p.casting=false;
    }
    parryHit(p,source){
      p.parry=0;p.safe=Math.max(p.safe,33);
      this.focusTime=22;this.hitStop=3;
      this.track("evade");this.charge(24,p);this.score+=900;
      this.event("parry",p);
      const direct=source&&this.enemies.includes(source)&&!source.dead?source:null;
      const e=direct||this.enemies.find(e=>!e.dead&&dist(e,p)<286);
      if(e)this.hurt(e,p.hero===3?67:41,Math.sign(e.x-p.x)||p.dir,14,"parry",p);
    }
    // Heavy moves break posture quickly. In hard mode, a string of plain
    // punches gives a boss one committed, visibly telegraphed spin.
    posture(e,p,kind,heavy){
      if(e.broken||e.transform)return;
      const plain=(kind==="jab"||kind==="cross"||kind==="launch")&&!p.atk?.series;
      const force=kind==="parry"?88:kind==="final"?52:kind==="burst"?68:
        kind==="counter"?60:kind==="special"||kind==="shard"?46:plain?4:heavy?24:9;
      e.guard=Math.max(0,e.guard-force);
      if(!e.guard){
        e.weak=e.stun=e.broken=72;e.stagger=e.wind=e.rush=e.retaliate=e.streak=0;
        this.event("shatter",{e,p});this.score+=450;
      }else if(this.hard&&!e.retaliate){
        if(!plain&&kind!=="pulse"||this.frame-e.lastBasic>62)e.streak=0;
        if(plain){
          e.lastBasic=this.frame;
          if(++e.streak>=4&&!e.wind&&!e.rush&&!e.freeze){
            e.streak=e.stun=e.weak=e.wait=e.swing=0;
            e.move="spin";e.aim={x:p.x,y:p.y};
            e.retaliate=e.wind=e.totalWind=25;
            this.event("revenge",e);this.event("tell",e);
          }
        }
      }
    }
    weaken(e){
      if(!e.boss)return;
      e.weak=52;
      if(e.angry){
        this.ruin=Math.min(7,this.ruin+1);
        for(const a of this.props)if(a.hp&&dist(e,a)<330)this.crack(a,this.closest(e));
        this.event("ruin",e);
      }
    }
    // The camera can easily be a screen behind when the last enemy dies.
    // Accelerate toward the lead fighter and ease into each arena lock.
    pan(){
      const end=(this.area+1)*space;
      const leader=Math.max(...this.players.map(p=>p.dead?0:p.x));
      const target=clamp(leader-385,this.camera,end);
      const gap=target-this.camera;
      this.panSpeed=clamp(Math.min(this.panSpeed+1.8,gap*.19),0,16);
      this.camera=gap<1?target:this.camera+this.panSpeed;
      for(const p of this.players)p.x=Math.max(p.x,this.camera+65);
      if(this.camera===end){this.area++;this.panSpeed=0;this.wave()}
    }
    event(key,data={}){Encore.event(this,key,data);this.send(key,data)}
    begin(level){
      if(this.survival){
        this.round++;
        level=this.round===1?Math.floor(Math.random()*stages.length):(this.level+1+Math.floor(Math.random()*(stages.length-1)))%stages.length;
        this.modifier=["Double time","Glass cannon","Overcharge","Crossfire","Ironclad"][Math.floor(Math.random()*5)];
      }
      this.level=level;
      this.stage=this.secret?Encore.cathedral:stages[level];
      this.offers=[[0,1,2],[3,4,5],[6,7,8],[0,4,3],[1,5,6],[2,7,4],[0,1,2]][level];
      if(this.survival){
        const pool=upgrades.map((_,i)=>i).filter(i=>!this.mods[i]||[0,1,2,4].includes(i));
        this.offers=Array.from({length:3},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
      }
      this.area=this.camera=this.previousCamera=this.panSpeed=this.ruin=0;this.hazards=[];
      this.echoes=[];this.road=null;this.deals=null;this.vault=0;this.vaultLeft=0;this.prize=0;
      if(this.daily)this.road=2;
      this.mode="fight";
      this.hitStop=this.combo=this.comboTime=this.wait=this.time=this.finish=0;
      this.goal=this.secret?["Perfect parries",2]:this.practice||this.daily||this.survival||this.gauntlet?null:goals[level];
      this.slow=this.focusTime=0;
      this.progress=0;this.moves=new Set();this.medal=null;
      this.bounty=this.goal&&!this.secret?{route:Math.floor(Math.random()*3),kind:rivals[Math.floor(Math.random()*rivals.length)]}:null;
      this.objective=0;this.enemies=[];this.bullets=[];this.props=[];this.drops=[];
      for(const p of this.players){
        Object.assign(p,spawn(285+145*p.seat,565+63*p.seat,p.max),{safe:56,atk:null,dash:0,cool:0,chain:0,link:0,burst:0,out:false,airUsed:false,queue:{},skill:0,reload:0,shield:0,fury:0,haste:0,weapon:this.daily?this.daily.weapon:this.profile.kit[p.hero][0],
          joint:false,rescue:0,precision:0,magnet:0,flame:0});
        this.resetSeries(p);
      }
      Encore.begin(this);
      this.event("stage");
      if(this.gauntlet){this.area=3;this.camera=space*3;for(const p of this.players)p.x+=this.camera}
      this.wave();
    }
    upgrade(i){
      if(this.mode!=="upgrade"||!this.offers.includes(i))return;
      this.mods[i]++;if(i===4)this.lives++;
      for(const p of this.players){
        if(i===1)p.max+=45;
        p.energy=Math.min(100,p.energy+25);
      }
      this.begin(this.level+1);
    }
    sparringPartner(boss){
      if(!this.practice)return;
      const x=clamp(this.p.x+(this.p.x>1020?-156:156),70,1210);
      this.enemies=[];this.bullets=[];this.echoes=[];
      this.pending=[{type:boss?3:2,x,y:this.p.y,entry:0}];
      this.materialize();
      this.enemies[0].max=this.enemies[0].hp=100000;
    }
    wave(){
      const x=this.area*space;
      this.scroll=false;
      if(this.practice){
        this.waveTime=0;
        this.p.x=489;this.p.energy=100;
        this.sparringPartner(false);
        return;
      }
      if(this.area===1&&this.road===1){
        this.pending=[];this.waveTime=0;this.vault=720;this.vaultLeft=6;
        for(let i=0;i<6;i++){
          this.addProp(x+230+(i%3)*380,485+Math.floor(i/3)*145,2,i%3===0?8:4);
          this.props.at(-1).vault=true;
        }
        this.event("vault");return;
      }
      const deck=rivals;
      const randomFoe=()=>deck[Math.floor(Math.random()*deck.length)];
      let list=this.survival&&this.area!==3?Array.from({length:Math.min(5,3+this.area)},randomFoe):this.stage.waves[this.area];
      if(this.road!=null&&this.area>0&&this.area<3){
        list=[...list];
        const pick=this.daily?(this.daily.day+this.area*5)%deck.length:Math.floor(Math.random()*deck.length);
        list[list.length-1]=deck[pick];
      }
      this.pending=list.map((type,i)=>({
        type, x:x+[800,1075,50,1160,620][i], y:[566,488,620,612,487][i],
        entry:[0,0,95,196,275][i]
      }));
      this.waveTime=0;
      if(this.road===2&&this.area<3)this.pending[0].elite=true;
      if(this.hard||this.survival&&this.round>1){
        this.pending.push({type:randomFoe(),entry:143,x:x+1160,y:550});
        this.pending.sort((a,b)=>a.entry-b.entry);
      }
      if(this.duo){
        this.pending.push({type:this.area%3,entry:159,x:x+85,y:487});
        this.pending.sort((a,b)=>a.entry-b.entry);
      }
      if(this.area===2&&this.bounty?.route===this.road){
        this.pending.push({type:this.bounty.kind,entry:285,x:x+1120,y:535,bounty:true});
      }
      this.addProp(x+540,476,0,this.area%2?3:2);
      if(this.area!==3){
        this.addProp(x+702,548,3,13+(this.level+this.area)%4);
        this.props.at(-1).size=110;
      }
      this.addProp(x+360,635,2,5+(this.level*3+this.area)%4);
      if(this.area===1||this.area===3)this.addProp(x+815,472,2,9+(this.level+(this.area===3?2:0)+1)%4);
      if(this.stage.rule==="bonus"&&!this.gauntlet)for(const y of [476,542,623])this.addProp(x+683,y,2,8);
      if(this.area!==3)this.addProp(x+960,635,1,4);
      else this.addProp(x+1090,612,0,3);
      this.materialize();
      if(this.area===3)this.event("boss",{kind:this.stage.waves[3][0]});
    }
    materialize(){
      while(this.pending.length&&(this.pending[0].entry<=this.waveTime||!this.enemies.some(e=>!e.dead))){
        const {x,y,type,elite,bounty}=this.pending.shift(),d=gang[type];
        const boss=(type>=3&&type<6)||type>=12;
        const scale=this.survival?(1+this.round*.28)*(this.modifier==="Ironclad"?1.4:1):1;
        const hp=Math.round(d.hp*(elite?2.1:1)*scale*(this.hard?1.52:1)*(this.duo?(boss?1.75:1.23):1)*(boss?1:1+.108*this.level));
        const e={...spawn(x,y,hp),kind:type,elite,bounty,size:d.size*(elite?1.17:1),wait:boss?72:33+this.enemies.length*13,
          boss,wind:0,cycle:0,rush:0,freeze:0,angry:false,stagger:0};
        e.affliction=afflictions[type];
        if(boss){
          e.guard=e.guardMax=(this.hard?118:84)+(this.duo?36:0);
          e.streak=e.broken=e.retaliate=0;
        }
        e.dir=Math.sign(this.closest(e).x-e.x)||1;
        this.profile.seen[type]=true;this.enemies.push(e);
        this.event("arrive",e);
        if(elite)this.applyStatus(e,type%2?"haste":"giant",210,e);
      }
    }
    addProp(x,y,type,drop){this.props.push({x,y,type,drop,hp:type?14:12,size:type?89:94,flash:0})}
    charge(amount,p=this.p){
      const old=p.energy;
      p.energy=clamp(p.energy+amount*(this.modifier==="Overcharge"?2:1)*(1+.6*this.mods[2]+bonus(p,7)/100+(p.rank>=5?.2:0)),0,100);
      if(p.energy===100&&old<100)this.event("ready",p);
    }
    drop(a,item){this.drops.push({x:a.x,y:a.y,z:34,vz:6,item,ttl:570})}
    track(action,value=1){
      if(this.secret||!this.goal||this.progress>=this.goal[1])return;
      let next=this.progress;
      if(this.level===0&&action==="combo")next=Math.max(next,value);
      if(this.level===1&&action==="case")next++;
      if(this.level===2&&["upper","dive","slam"].includes(action))next++;
      if(this.level===3&&action==="evade")next++;
      if(this.level===4&&strike[action])next=this.moves.add(action).size;
      if(this.level===5&&action==="hazard")next++;
      if(this.level===6&&action==="burst")next++;
      this.progress=Math.min(next,this.goal[1]);
      if(this.progress===this.goal[1])this.event("goal");
    }
    crack(a,p){
      if(a.broken)return;
      a.broken=true;a.hp=0;
      if(a.vault&&this.vault&&--this.vaultLeft===0){
        this.badge(3);this.earn(p,210,60);this.lives++;this.event("jackpot",p);
      }
      if(a.type===2)this.track("case");
      this.event("break",a);
      if(a.type===1){
        for(const e of this.enemies)if(!e.dead&&dist(a,e)<350)this.hurt(e,42,Math.sign(e.x-a.x)||1,13,"blast",p);
        this.score+=150;
      }
      this.drop(a,a.drop);
      if(a.type===2&&this.stage.rule==="bonus"&&!this.gauntlet&&++this.objective===8){
        this.earn(p,250,50);this.lives++;this.event("jackpot",p);
      }
    }
    enrage(e){
      e.angry=true;e.size*=1.12;e.wait=28;e.stun=e.wind=e.rush=e.freeze=e.weak=0;
      e.guard=e.guardMax;e.broken=e.retaliate=e.streak=0;
      if(this.level===2||this.level===4)this.applyStatus(e,"giant",210,e);
      if(this.level===1||this.level===5)this.applyStatus(e,"haste",210,e);
      this.ruin=1;this.event("rage",e);
      this.pending.push({entry:this.waveTime+43,type:[0,6,2,8,11,7,9][this.level],x:this.camera+1120,y:479});
    }
    hurt(e,raw,dir,push,kind,p=this.p){
      if(e.dead||e.hp<=0||e.transform)return;
      if(e.kind===7&&e.dir===-dir&&!e.stun&&["jab","cross","pulse"].includes(kind)){
        this.event("guard",e);this.charge(2,p);return;
      }
      if(["bat","hammer","ice","pulse"].includes(kind)){
        raw*=this.imbue(p,e);
        // An arc can trigger a knockout explosion during the same strike.
        if(e.dead||e.hp<=0||e.transform)return;
      }
      const lingering=kind==="poison"||kind==="burn"||kind==="bleed";
      if(!lingering)raw*=strengthFactor(p);
      if(e.boss&&e.guard&&this.hard&&["jab","cross","launch"].includes(kind)&&!p.atk?.series){
        raw*=e.retaliate?.22:.45;
      }
      if(e.weak)raw*=1.55;
      if(e.elite&&!e.weak&&["jab","cross"].includes(kind))raw*=.64;
      const melee=!!strike[kind];
      if(melee&&p.flame)this.applyStatus(e,"burn",90,p);
      const airChain=kind==="dive"&&p.atk?.follow?.has(e);
      const juggle=melee&&!e.boss&&e.z>18&&kind!=="slam"&&(e.juggled||0)<3;
      if(juggle){
        e.juggled=(e.juggled||0)+1;
        if(!airChain)raw*=1.25;
        this.event("juggle",{e,p});
      }
      const relay=this.duo&&melee&&e.lastSeat===1-p.seat&&this.frame-e.lastStrike<=32&&this.frame>=(e.relayReady||0);
      if(this.duo&&melee){e.lastSeat=p.seat;e.lastStrike=this.frame}
      if(relay){
        e.relayReady=this.frame+90;
        for(const ally of this.players)if(!ally.dead)this.charge(12,ally);
      }
      if(relay||airChain)this.event("link",{p,e,relay});
      const extra=(relay?1.35:1)*(airChain?1.5:1)*(this.mods[6]&&this.combo%5===4?2:1)*(this.mods[8]&&kind==="reflect"?3:1)*
        (["upper","dive","slam"].includes(kind)?1+.75*this.mods[5]:1);
      const dmg=Math.round(raw*extra*(1+this.oil*.15)*(this.modifier==="Glass cannon"?1.7:1)*(1+this.mods[0]*.25+bonus(p,6)/100+(p.rank-1)*.035+(p.fury?.55:0)));
      const execute=e.boss&&e.angry&&e.hp<=e.max*.22&&(kind==="burst"||kind==="final");
      const phase=e.boss&&!e.angry&&e.hp-dmg<=e.max/2;
      e.hp=execute?0:phase?Math.ceil(e.max/2):Math.max(0,e.hp-dmg);
      if(phase)this.enrage(e);
      if(execute){this.score+=1800;this.event("execute",{e,p})}
      this.combo++;this.comboTime=104;this.bestCombo=Math.max(this.bestCombo,this.combo);
      this.track(kind);this.track("combo",this.combo);
      this.score+=(dmg*10+Math.min(30,this.combo)*15)*(this.hard?2:1);
      if(kind!=="burst"&&!lingering)this.charge(e.hp>0?6:11,p);
      const heavy=push>=8||!e.hp;
      this.hitStop=Math.max(this.hitStop,execute?7:kind==="special"?4:kind==="final"?3:heavy?2:0);
      e.flash=6;
      if(e.boss&&e.hp&&!phase&&!lingering)this.posture(e,p,kind,heavy);
      const armor=e.boss&&!e.weak&&(e.rush||e.wind||e.stagger>2);
      if(!e.hp){
        e.dead=1;e.vx=dir*14;e.vz=12;e.wind=e.rush=e.freeze=0;
        this.ko++;this.profile.kills++;
        if(e.boss)this.badge(0);
        if(e.kind===15)this.badge(2);
        if(this.profile.kills>=100)this.badge(7);
        if(e.elite&&++this.profile.elites>=10)this.badge(9);
        if(!p.dead)p.hp=Math.min(p.max,p.hp+bonus(p,8)+4*this.mods[7]);
        this.earn(p,e.boss?110:e.elite?105:9,e.boss?60:e.elite?45:12);
        if(e.bounty)this.event("bounty",{e,p,gold:this.earn(p,80,25)});
        this.score+=e.boss?4000:500;
        if(!e.boss)this.drop(e,this.ko%6===0?2:4);
      }else if(!lingering&&(!armor||["burst","reflect","ice","counter","parry"].includes(kind))){
        e.stun=e.broken|| (e.boss?12:heavy?29:19);
        e.stagger++;
        e.wind=e.rush=e.retaliate=0;
        e.vx=dir*push*(e.boss?.4:1);
        if(heavy&&!e.boss)e.vz=kind==="upper"?16:kind==="launch"?10:6;
        if(juggle)e.vz=Math.max(e.vz,9-e.juggled);
        if(!e.boss&&push>=10&&kind!=="wall")e.wallOwner=p;
        e.wait=e.boss?4:14;
        if((p.hero===2&&kind==="burst")||kind==="ice")this.applyStatus(e,"freeze",122,p);
      }
      if(phase){e.transform=27;e.stun=e.freeze=e.vx=0}
      this.event("hit",{e,p,dir,dmg,heavy,kind,kill:e.dead>0,combo:this.combo});
    }
    damage(damage,dir,p=this.p,source=null,effect=source?.affliction){
      if(p.dead||p.burst||this.finish)return;
      if(p.parry){this.parryHit(p,source);return}
      if(p.safe)return;
      if(p.shield){p.shield=0;p.safe=42;this.event("guard",p);return}
      const armor=p.hero===5&&p.winding;
      damage*=strengthFactor(source)*(armor?.45:1);
      p.hp=Math.max(0,p.hp-Math.round(damage*(this.survival?1+.22*this.round:1)*(this.modifier==="Glass cannon"?1.7:1)*(this.hard?1.6:1)*(1-bonus(p,4)/100)));
      p.safe=58;p.stun=18;p.flash=7;p.vx=dir*9;
      p.vz=p.hp?4:10;
      p.atk=null;p.chain=p.link=p.dash=p.skill=p.specialPose=this.combo=0;
      if(armor&&p.hp){p.stun=p.vx=p.vz=0}
      else p.winding=0;
      this.resetSeries(p);p.queue={};this.hitStop=2;
      this.charge(8,p);
      if(!p.hp)p.dead=1;
      else{
        if(source?.kind===16)p.giant=p.haste=p.fury=0;
        if(effect)this.applyStatus(p,effect,undefined,source);
      }
      this.event("ouch",p);
    }
    earn(p,coins,xp=0){
      const gained=Math.round(coins*(1+bonus(p,9)/100)*(this.hard?1.5:1));
      this.earned+=gained;this.profile.coins+=gained;
      if(xp&&!this.daily)for(const a of this.players){
        const id=a.hero;
        const total=this.profile.xp[id]+xp;
        this.profile.mastery[id]=Math.min(999999,this.profile.mastery[id]+Math.max(total-1440,0));
        this.profile.xp[id]=Math.min(1440,total);
        if(rank(this.profile.xp[id])>a.rank){
          a.rank++;a.max+=6;if(!a.dead)a.hp+=6;
          this.event("level",a);
        }
      }
      this.event("earn");return gained;
    }
    collect(){
      for(const d of this.drops){
        if(--d.ttl<=0)continue;
        const p=this.closest(d);
        d.z=Math.max(0,d.z+d.vz);d.vz-=.7;
        const magnet=d.item===4&&this.players.find(a=>a.magnet&&!a.dead);
        if(magnet){d.x+=(magnet.x-d.x)*.23;d.y+=(magnet.y-d.y)*.23}
        else if(d.item===4&&!p.dead&&dist(d,p)<270&&d.z<18){
          d.x+=(p.x-d.x)*.16;d.y+=(p.y-d.y)*.16;
        }
        if(p.dead||p.z>60||d.z>46||dist(d,p)>102)continue;
        if(d.item===2){p.hp=Math.min(p.max,p.hp+38);p.burn=p.poison=0;p.burner=p.poisoner=null}
        if(d.item===3)this.charge(50,p);
        if(d.item===4){this.score+=350;d.gold=this.earn(p,18)}
        if(d.item===5)p.fury=720;
        if(d.item===6){p.shield=1;this.applyStatus(p,"giant",300,p)}
        if(d.item===7){this.applyStatus(p,"haste",720,p);p.reload=0}
        if(d.item===8){this.charge(100,p);d.gold=this.earn(p,48)}
        if(d.item>=9&&d.item<=12){p.relic=false;p.weapon=d.item-9;p.reload=0}
        if(d.item===13)p.magnet=720;
        if(d.item===14)this.slow=360;
        if(d.item===15)for(const e of this.enemies){
          if(!e.dead&&!e.transform)this.applyStatus(e,"freeze",180,p);
        }
        if(d.item===16)p.flame=540;
        d.p=p;
        d.ttl=0;
        this.event("collect",d);
      }
      this.drops=this.drops.filter(d=>d.ttl>0);
    }
    closest(a){
      const [one,two]=this.players;
      return two&&!two.dead&&(one.dead||dist(a,two)<dist(a,one))?two:one;
    }
    step(keys={},second={}){
      if(this.mode!=="fight")return;
      this.previousCamera=this.camera;
      for(const a of [...this.players,...this.enemies]){a.px=a.x;a.py=a.y;a.pz=a.z}
      const inputs=[keys,second];
      for(const p of this.players)this.readButtons(p,inputs[p.seat]);
      if(this.hitStop){this.hitStop--;return}
      if(this.focusTime&&--this.focusTime%2)return;
      this.time++;this.frame++;
      timers(this,"comboTime");
      if(!this.comboTime)this.combo=0;
      if(this.finish){
        this.advanceBodies();this.collect();
        if(--this.finish===0){
          this.mode=this.daily||!this.survival&&this.level===stages.length-1?"win":"upgrade";
          this.score+=1000+this.players.reduce((n,p)=>n+p.hp*10,0);
          if(this.daily){
            const day=this.daily.day,d=this.profile;
            d.dailyBest=Math.max(d.day===day?d.dailyBest:0,this.score);d.day=day;
            this.badge(4);
            if(d.paid!==day){d.paid=day;this.prize=this.earn(this.p,320)}
          }
          this.event(this.mode);
        }
        return;
      }
      Encore.tick(this);
      this.waveTime++;
      this.materialize();
      for(const p of this.players){
        this.player(inputs[p.seat],p);
        for(const action in p.queue)if(--p.queue[action]<=0)delete p.queue[action];
      }
      if(this.mode!=="fight")return;
      for(const echo of this.echoes)if(--echo.wait===0){
        for(const e of this.enemies)if(!e.dead&&dist(echo,e)<300)this.hurt(e,echo.damage,echo.p.dir,8,"echo",echo.p);
        this.event("echo",echo);
      }
      this.echoes=this.echoes.filter(a=>a.wait>0);
      if(this.practice)this.spar();
      else for(const e of this.enemies)this.rival(e,this.slow&&this.time%2!==0);
      timers(this,"slow");
      this.projectiles();
      this.traps();
      this.advanceBodies();
      this.collect();
      const lead=this.players.find(p=>!p.dead);
      this.enemies=this.enemies.filter(e=>!e.dead||e.dead<49);
      this.props=this.props.filter(a=>a.hp&&a.x>=this.camera-80);
      if(this.vault){
        if(--this.vault&&this.vaultLeft)return;
        this.vault=0;this.props=this.props.filter(a=>!a.vault);
      }
      if(lead&&!this.pending.length&&!this.enemies.some(e=>!e.dead)){
        this.bullets=[];this.hazards=[];
        if(this.area===3){
          this.finish=102;
          if(this.survival)this.profile.record=Math.max(this.round,this.profile.record);
          else if(!this.daily&&!this.secret)this.profile.unlocked=Math.max(this.profile.unlocked,this.level+1);
          if(this.secret&&this.progress===this.goal[1])this.sanctumPrize=this.earn(lead,250,60);
          if(this.goal&&!this.secret&&this.progress===this.goal[1]){
            const first=!this.profile.medals[this.level];
            this.profile.medals[this.level]=true;
            if(this.profile.medals.every(Boolean))this.badge(5);
            this.medal={first,coins:this.earn(lead,first?150:40,first?40:10)};
          }
          this.earn(lead,80,32);
          for(const p of this.players){p.safe=120;p.atk=null;p.dash=p.burst=p.skill=0}
          this.event("clear");
        }else if(!this.scroll){
          this.scroll=true;this.event("go");
          if(this.road===0&&this.area===1){this.mode="market";this.event("market");return}
        }
      }
      if(this.scroll)this.pan();
    }
    spar(){
      const p=this.p,e=this.enemies[0];
      this.tickEffects(e);
      if(!e.freeze&&!(e.shock&&e.shock%15<5)){
        timers(e,"flash","stun","weak","chill");
        this.recoverGuard(e);
        if(!e.stun)e.stagger=0;
      }
      e.hp=e.max;e.toss=null;p.energy=100;
      e.dir=(Math.sign(p.x-e.x)||1)*(e.blind?-1:1);
      // The partner takes hits and returns to striking distance on either side.
      if(e.stun)e.vx*=.62;
      const side=p.x>1020?-1:p.x<260?1:Math.sign(e.x-p.x)||1;
      const dx=p.x+side*138-e.x;
      if(!e.freeze&&!(e.shock&&e.shock%15<5)&&(!e.stun||Math.abs(dx)>240)){
        const pace=e.slow?.53:e.haste?1.38:1;
        e.x+=clamp(dx,-13*pace,13*pace);e.y+=clamp(p.y-e.y,-6*pace,6*pace);
        e.walking=Math.abs(dx)>12?e.walking+1:0;
      }else e.walking=0;
    }
    advanceBodies(){
      // Separate teammates along the floor, without trapping a dash or a jump.
      if(this.duo){
        const [a,b]=this.players;
        if(!a.dead&&!b.dead&&!a.dash&&!b.dash&&Math.abs(a.z-b.z)<68&&Math.abs(a.y-b.y)<70){
          const dx=b.x-a.x,overlap=Math.max(0,115-Math.abs(dx)-Math.abs(b.y-a.y)*.54);
          const pressure=(Math.sign(dx)||1)*Math.min(4,overlap*.16);
          a.x-=pressure;b.x+=pressure;
        }
      }
      for(const a of [...this.players,...this.enemies]){
        if(a.dead){a.dead++;a.flash=0}
        a.age++;
        if(a.pull){
          if(!a.dead){
            a.x+=(a.pull.x-a.x)*.107;
            a.y+=(a.pull.y-a.y)*.114;
          }
          if(!--a.pull.ticks)a.pull=null;
        }
        const nextX=a.x+a.vx;
        a.x=clamp(nextX,this.camera+65,this.camera+1215);
        if(a.wallOwner){
          const p=a.wallOwner;
          if(a.dead||Math.abs(a.vx)<4)a.wallOwner=null;
          else if(nextX!==a.x){
            const dir=-Math.sign(a.vx);
            a.wallOwner=null;a.toss=null;
            this.event("bounce",{e:a,p});
            this.hurt(a,18,dir,13,"wall",p);
            if(!a.dead)a.vz=13;
          }
        }
        a.vx*=a.dead&&a.seat==null?.95:.83;
        if(a.z>0||a.vz>0){
          a.z+=a.vz;a.vz-=.97;
          if(a.z<=0){
            a.z=a.vz=a.juggled=0;
            if(a.atk?.kind==="dive"&&a.atk.fired)a.atk=null;
            this.event("land",a);
          }
        }
      }
    }
    player(keys,p){
      const q=p.queue;
      let x=keys.x||0,y=keys.y||0;
      const mag=Math.max(1,Math.hypot(x,y));x/=mag;y/=mag;
      if(p.window&&!p.atk&&!p.basics&&p.phase===p.requested){
        if(!--p.window)this.resetSeries(p);
      }
      timers(p,"safe","stun","cool","flash","link","reload","fury","magnet","flame","specialCool","specialPose","parry","parryCool");
      if(!p.dead)this.tickEffects(p);
      if(p.haste)timers(p,"reload","cool");
      if(!p.link)p.chain=0;
      if(p.dead){
        if(p.dead>=(this.duo&&this.players.some(a=>!a.dead)?240:85)&&!p.out){
          if(this.lives<=0){
            p.out=true;
            if(this.players.every(member=>member.out)){this.mode="lost";this.event("lost")}
            return;
          }
          this.lives--;
          Object.assign(p,spawn(this.camera+380,565,p.max),{safe:155,dir:1});
          this.charge(55,p);p.queue={};this.bullets=[];this.event("revive",p);
        }
        return;
      }
      if(p.freeze)return;
      if(q.rush&&p.energy>=100&&!p.burst){
        this.resetSeries(p);
        const ally=this.players[1-p.seat];
        p.joint=!!(ally&&!ally.dead&&ally.energy===100);
        if(p.joint){
          ally.energy=0;ally.safe=84;ally.stun=0;this.badge(6);this.event("joint",p);
        }
        p.winding=p.parry=p.specialPose=p.skill=0;p.energy=0;p.burst=56;p.safe=82;p.stun=p.dash=p.chain=0;p.vx=p.vz=p.z=0;p.atk=null;
        p.queue={};this.event("burst",p);
      }
      if(p.burst){
        p.burst--;
        if(p.burst===32){
          this.bullets=[];
          const reach=p.joint?1500:[520,1400,1400,620,1500,490,1450][p.hero];
          if(p.hero===3)p.shield=1;
          if(p.hero===4)this.applyStatus(p,"haste",540,p);
          if(p.hero===5)p.hp=Math.min(p.max,p.hp+22);
          for(const e of this.enemies)if(dist(e,p)<reach){
            this.hurt(e,(p.joint?192:[105,71,60,94,69,124,78][p.hero]),Math.sign(e.x-p.x)||1,17,"burst",p);
            if(p.joint){
              for(const mate of this.players){
                this.applyStatus(e,["slow","shock","freeze","blind","poison","burn","shrink"][mate.hero],180,mate);
              }
            }else if(p.hero===6)this.applyStatus(e,"slow",240,p);
          }
          for(const a of this.props)if(dist(a,p)<reach)this.crack(a,p);
          this.event("blast",p);
        }
        return;
      }
      if(p.stun||p.shock&&p.shock%15<5)return;
      if(this.rescue(p,keys))return;
      if(p.winding){
        if(!keys.specialHeld||++p.winding>=(p.hero===3?24:36))this.special(p);
        return;
      }
      if(q.parry&&!p.parryCool&&!p.skill){
        this.resetSeries(p);p.atk=null;p.dash=p.link=p.chain=p.specialPose=0;
        p.parry=10;p.parryCool=42;p.queue={};
        this.event("brace",p);return;
      }
      if(p.parry)return;
      if(q.special&&!p.specialCool&&!p.skill){
        this.resetSeries(p);p.atk=null;p.dash=p.link=p.chain=0;p.queue={};
        if((p.hero===3||p.hero===5)&&keys.specialHeld){
          p.winding=1;
          if(p.hero===3&&!p.parryCool){p.parry=10;p.parryCool=42}
        }else this.special(p);
        return;
      }
      if(p.specialPose>7)return;
      if(q.weapon&&!p.reload&&!p.skill){
        if(x)p.dir=Math.sign(x);
        p.atk=null;p.z=p.vz=p.dash=p.walking=0;
        this.resetSeries(p);p.skill=28;p.safe=Math.max(p.safe,32);p.cast=p.weapon;
        p.reload=Math.round(gear[p.weapon][3]*60/(1+.45*this.mods[3]+this.rig*.35+(p.path===1&&p.rank>=3?.3:0)));p.queue={};this.event("windup",p);
      }
      if(p.skill){
        if(--p.skill===17)this.useWeapon(p);
        return;
      }
      if((!p.cool&&q.dash)||(q.jump&&p.atk?.fired&&!p.z))p.atk=null;
      if(!p.atk&&!p.dash){
        if(x)p.dir=Math.sign(x);
        if(q.jump&&!p.z){
          p.vz=17;delete q.jump;this.event("jump",p);
        }
        if(q.dash&&!p.cool){
          if(keys.presses)q.hit=9;
          this.resetSeries(p);p.dash=12;p.cool=Math.round((p.path===1?28:42)*(1-bonus(p,5)/100));p.safe=Math.max(p.safe,19);
          p.dx=x||(!y?p.dir:0);p.dy=y;
          this.evade(p);
          delete q.dash;this.event("dash",p);
        }
      }
      this.comboMove(p);
      // A fresh attack press can cancel the uppercut into a pursuit kick.
      if(q.chase&&p.atk?.kind==="upper"&&p.z>0&&p.atk.targets.size){
        const follow=p.atk.targets;
        const target=this.enemies.find(e=>!e.dead&&follow.has(e));
        if(target){
          p.dir=Math.sign(target.x-p.x)||p.dir;
          p.x+=p.dir*clamp(Math.abs(target.x-p.x)-84,0,116);
          p.y=floorY(target.y);
          p.airUsed=true;
          p.atk={kind:"dive",t:0,targets:new Set(),follow};
          this.event("swing",{p,kind:"dive"});
        }
        delete q.chase;delete q.hit;p.basics=0;
      }
      if(p.basics&&!p.atk){p.basics--;q.hit=1}
      if(q.hit&&!p.atk){
        if(!x&&!p.dash&&!p.blind){
          const nearest=this.enemies.filter(e=>!e.dead&&Math.abs(e.y-p.y)<64).sort((a,b)=>dist(a,p)-dist(b,p))[0];
          if(nearest&&dist(nearest,p)<310)p.dir=Math.sign(nearest.x-p.x)||p.dir;
        }
        const air=p.z||p.vz>0;
        const kind=air?(y>.55?"slam":"dive"):p.dash?"drive":y<-.55?"upper":y>.55?"spin":["jab","cross","launch"][p.chain];
        if(air&&p.airUsed&&kind!=="slam"){delete q.hit}
        else{
          if(air){p.airUsed=true;if(kind==="slam")p.vz=-20}
          else if(kind==="upper"||kind==="spin")p.chain=0;
          else if(kind!=="drive"){p.chain=(p.chain+1)%3;p.link=46}
          p.atk={kind,t:0,targets:new Set()};
          this.event("swing",{p,kind});
          delete q.hit;
        }
      }
      if(!p.z&&!p.vz)p.airUsed=false;
      if(p.dash){
        p.x+=p.dx*18;p.y+=p.dy*11;p.dash--;
      }else {
        const speed=p.stats.step*(1+bonus(p,5)/100+(p.haste?.33:0))*(p.atk&&!p.z?.24:1)*(p.slow?.54:1);
        p.x+=x*speed;p.y+=y*speed*.72;
      }
      if(this.stage.rule==="current"&&!p.z&&!this.scroll)p.x-=1.75;
      p.y=floorY(p.y);
      if(x||y)p.walking+=p.stats.tempo;
      else p.walking=0;
      if(p.atk)this.attack(p);
    }
    attack(p){
      const a=p.atk,b=strike[a.kind];
      if(a.kind==="slam"&&p.z>0)return;
      a.t+=p.stats.tempo*(p.haste?1.28:p.slow?.72:1)*(a.series?1.42:1.14);
      if(a.t>=b.duration||(a.fired&&a.t>b.stop&&(p.basics||p.requested>p.phase)&&a.kind!=="slam")){
        p.atk=null;return;
      }
      if(a.t<b.start||a.t>b.stop)return;
      if(!a.fired){
        a.fired=true;
        if(a.kind==="upper")p.vz=12;
        if(p.rank>=3&&a.kind==="launch")this.fire(p,p.y,14,17);
        if(a.series===3)for(const e of this.enemies)if(!e.boss&&!e.dead&&dist(p,e)<350){
          e.pull={x:p.x,y:p.y,ticks:6};
        }
        if(a.series===4&&a.kind==="drive")p.vx=p.dir*16;
        if(a.series===1&&a.kind==="drive")p.vx=p.dir*13;
        this.event("strike",{p,kind:a.kind});
        if(a.end)this.finisher(p,a);
      }
      const round=a.kind==="slam"||a.kind==="spin";
      if(!round)p.x+=p.dir*(a.kind==="dive"?2.6:3.1);
      const range=b.range*scale(p);
      const canReach=(e,depth)=>!a.targets.has(e)&&(round?dist(p,e)<range:Math.abs(e.y-p.y)<depth&&(e.x-p.x)*p.dir>-50&&(e.x-p.x)*p.dir<range);
      if(p.z>140)return;
      for(const shot of this.bullets){
        if(!shot.friend&&canReach(shot,65)){
          shot.friend=true;shot.v=p.dir*15;shot.ttl=90;
          this.event("reflect",shot);shot.owner=p;this.charge(12,p);
        }
      }
      for(const e of this.enemies){
        if(e.dead||!canReach(e,e.boss?87:58))continue;
        a.targets.add(e);
        this.hurt(e,b.power*p.stats.power,round?Math.sign(e.x-p.x)||p.dir:p.dir,b.push,a.kind,p);
        if(a.kind==="drive"&&p.path===0&&p.rank>=3&&!e.transform){e.stun=Math.max(e.stun,36);e.wind=e.rush=e.retaliate=0}
        if(a.kind==="drive"&&!e.boss&&(!a.series||a.end)){
          e.throwBoost=false;
          const partner=this.players[1-p.seat];
          if(partner&&!partner.dead&&dist(partner,e)<302){
            this.event("tandem",{p,e,mate:partner});
            this.hurt(e,21,p.dir,13,"bowl",partner);e.throwBoost=true;
          }
          // A shoulder check sends the victim skidding through the pack.
          e.toss={owner:p,left:17,dir:p.dir,hit:new Set()};
          e.vx=p.dir*(e.throwBoost?33:19);e.vz=e.throwBoost?15:9;
        }
      }
      for(const obj of this.props){
        if(obj.hp&&canReach(obj,64)){
          a.targets.add(obj);obj.hp-=b.power;obj.flash=6;
          if(obj.hp<=0)this.crack(obj,p);
          else this.event("impact",obj);
        }
      }
    }
    evade(p){
      const near=this.enemies.find(e=>{
        if(e.dead||e.freeze||e.wind<=0||e.wind>8||e.move==="heal"||dist(e,p)>=253)return false;
        if(e.move==="bomb")return true;
        const zone=threat(e);
        if(e.move==="quake"||e.move==="spin")return dist(e,p)<zone.reach&&p.z<zone.height;
        return inFront(e,p,zone);
      });
      const incoming=this.bullets.find(b=>!b.friend&&(p.x-b.x)*b.v>0&&Math.abs(p.y-b.y)<43&&Math.abs(p.x-b.x)<108);
      if(!near&&!incoming)return;
      if(incoming){incoming.friend=true;incoming.owner=p;incoming.v*=-2}
      if(p.path===2&&p.rank>=3)p.shield=1;
      this.track("evade");this.charge(22,p);this.score+=750;p.cool=12;
      for(const e of this.enemies)if(!e.dead&&dist(e,p)<[341,619,408,377,573,321,457][p.hero]){
        this.hurt(e,[37,22,17,34,23,43,29][p.hero],Math.sign(e.x-p.x)||p.dir,12,"counter",p);
        if(p.hero===2)this.applyStatus(e,"freeze",95,p);
        if(p.hero===1||p.hero===6)this.applyStatus(e,"shock",90,p);
      }
      this.event("counter",p);
    }
    fire(p,y,damage,speed){
      this.bullets.push({x:p.x+p.dir*72,y,v:p.dir*speed,ttl:78,friend:true,owner:p,friendDamage:damage});
    }
    useWeapon(p){
      const w=p.cast,dmg=strength(w,this.daily?2:this.profile.ranks[w]||1),x=p.x;
      if(w===2)p.x=clamp(x+p.dir*350,this.camera+65,this.camera+1215);
      const within=e=>{
        const h=(e.x-x)*p.dir;
        return w===1?dist(e,p)<333:w!==3&&h>-64&&h<(w===2?432:305)&&Math.abs(e.y-p.y)<93;
      };
      if(w===3)for(const offset of [-63,0,63])this.fire(p,p.y+offset,dmg,19);
      for(const e of this.enemies)if(!e.dead&&within(e)){
        const dir=Math.sign(e.x-x)||p.dir;
        this.hurt(e,dmg,dir,16,["bat","hammer","ice"][w],p);
        if(!w&&!e.boss){e.vx=dir*28;e.toss={owner:p,left:26,dir,hit:new Set()}}
      }
      for(const a of this.props)if(a.hp&&within(a))this.crack(a,p);
      this.event("weapon",{p,x,w});
    }
    hazard(x,y,type,wait,damage,source=null){
      this.hazards.push({type,x:clamp(x,this.camera+85,this.camera+1195),y:floorY(y),ticks:wait,wait,damage,source});
    }
    traps(){
      if(this.scroll||this.vault)return;
      const rule=this.modifier==="Crossfire"?"laser":this.stage.rule,t=this.waveTime;
      const focus=this.players.find(p=>!p.dead);
      if(focus&&t%202===134){
        if(rule==="laser")this.hazard(this.camera+640,focus.y,"laser",65,15);
        if(rule==="storm"||rule==="rain"){
          this.hazard(focus.x,focus.y,rule,57,16);
          if(rule==="rain")this.hazard(focus.x+focus.dir*283,focus.y,rule,65,16);
        }
      }
      for(const h of this.hazards)if(--h.ticks<=0){
        this.event("detonate",h);
        for(const p of this.players){
          const hit=h.type==="laser"?Math.abs(p.y-h.y)<48:dist(p,h)<135;
          const effect=h.source?.affliction||({rain:"burn",storm:"shock",laser:"slow",bomb:"burn"})[h.type];
          if(hit&&p.z<65)this.damage(h.damage,Math.sign(p.x-h.x)||1,p,h.source,effect);
        }
        if(h.type==="storm"||h.type==="rain"){
          for(const e of this.enemies)if(!e.dead&&dist(e,h)<135){
            this.hurt(e,31,Math.sign(e.x-h.x)||1,11,"hazard",focus);
            this.applyStatus(e,h.type==="storm"?"shock":"burn",135,focus);
          }
        }
      }
      this.hazards=this.hazards.filter(h=>h.ticks>0);
    }
    recoverGuard(e){
      if(e.broken&&!--e.broken){e.guard=e.guardMax;e.stagger=0}
    }
    rival(e,pausedByClock=false){
      if(!e.dead)this.tickEffects(e);
      if(pausedByClock)return;
      if(e.toss){
        const t=e.toss;
        for(const other of this.enemies){
          if(other===e||other.dead||t.hit.has(other)||dist(e,other)>138)continue;
          t.hit.add(other);this.hurt(other,27,t.dir,10,"bowl",t.owner);
        }
        if(--t.left<=0)e.toss=null;
      }
      if(e.dead)return;
      const d=gang[e.kind],p=this.closest(e);
      if(e.transform){e.transform--;return}
      if(e.freeze||e.shock&&e.shock%15<5)return;
      timers(e,"flash","chill","weak");
      this.recoverGuard(e);
      timers(e,"stun","wait");
      if(e.stun||p.dead)return;
      if(!e.wait&&!e.wind&&!e.rush)e.stagger=0;
      if(e.boss&&!e.angry&&e.hp<=e.max/2)this.enrage(e);
      if(e.rush){
        // Sweep from the previous position to the new leading edge, never the trailing side.
        const zone=threat(e);
        for(const victim of this.players){
          if(inFront(e,victim,zone,zone.speed+zone.front))this.damage(d.damage,e.dir,victim,e);
          if(!e.rush||e.dead)return;
        }
        e.x=clamp(e.x+e.dir*zone.speed,this.camera+65,this.camera+1215);e.rush--;
        if(e.x<=this.camera+66||e.x>=this.camera+1214)e.rush=0;
        if(!e.rush){this.weaken(e);e.wait=54;e.stun=15;this.event("skid",e)}
        return;
      }
      if(e.wind){
        e.wind--;if(e.retaliate)e.retaliate=e.wind;
        if(e.wind>0)return;
        e.wait=e.angry?32:e.boss?52:64;
        e.swing=15;
        this.event("enemyMove",e);
        if(e.move!=="charge"&&e.move!=="swoop")this.weaken(e);
        if(e.dead)return;
        const zone=threat(e),aim=e.aim||p;
        if(e.angry&&e.boss){
          if(e.kind===13||e.kind===12)this.hazard(aim.x,aim.y,"rain",57,17,e);
          if(e.kind===14||e.kind===15)this.hazard(this.camera+640,aim.y,"laser",65,18,e);
        }
        if(e.move==="charge"||e.move==="swoop"){e.rush=zone.ticks}
        else if(e.move==="blink"){
          this.event("blink",e);
          for(const victim of this.players)if(inFront(e,victim,zone))this.damage(d.damage,e.dir,victim,e);
          e.x=clamp(e.x+e.dir*zone.reach,this.camera+65,this.camera+1215);
        }else if(e.move==="bomb"){
          for(const off of e.boss?[-223,0,223]:[0])this.hazard(aim.x+off,aim.y,"bomb",44,d.damage,e);
        }else if(e.move==="heal"){
          for(const mate of this.enemies)if(mate!==e&&!mate.dead){
            mate.hp=Math.min(mate.max,mate.hp+Math.ceil(mate.max*.15));
            this.applyStatus(mate,"haste",155,e);
            this.event("mend",{e,mate});
          }
        }
        else if(e.move==="shot"){
          for(const off of e.boss?[-68,0,68]:[0])
            this.bullets.push({x:e.x+e.dir*72,y:e.y+off,v:e.dir*(e.angry?10:8),ttl:145,friend:false,damage:d.damage,source:e});
        }else if(e.move==="quake"||e.move==="spin"){
          this.event("quake",e);
          for(const victim of this.players)if(dist(victim,e)<zone.reach&&victim.z<zone.height)this.damage(d.damage+2,Math.sign(victim.x-e.x)||1,victim,e);
        }else for(const victim of this.players)if(inFront(e,victim,zone))this.damage(d.damage,e.dir,victim,e);
        return;
      }
      if(e.swing>0){e.swing--;return}
      // Track a live target up to the tell. The attack itself keeps its announced direction.
      const dx=p.x-e.x,dy=p.y-e.y,ax=Math.abs(dx),ay=Math.abs(dy);
      e.dir=Math.sign(dx)||e.dir;
      let move="punch";
      if(e.kind===1)move="shot";
      if(e.kind===2)move="charge";
      if(d.style&&d.style!=="guard")move=d.style;
      if(move==="heal"&&!this.enemies.some(o=>o!==e&&!o.dead&&o.hp<o.max))move="shot";
      if(e.boss){
        move=this.stage.pattern[e.cycle%this.stage.pattern.length];
        if(e.angry&&e.cycle%3===2)move=["shot","quake","charge","bomb","blink","shot","spin"][this.level];
      }
      const range=move==="quake"?215:move==="shot"?680:move==="charge"?460:d.range;
      const ready=move==="heal"||move==="bomb"&&ax<790||move==="spin"&&dist(p,e)<183||(move==="quake"?dist(p,e)<range:ax<range&&ay<39);
      const limit=this.enemies.filter(o=>o.wind||o.rush).length>=(this.duo?3:this.level===0&&!this.hard?1:2);
      if(!e.wait&&ready&&!limit){
        e.move=move;e.cycle++;e.walking=e.vx=0;
        if(e.blind)e.dir*=-1;
        e.aim=e.blind?{x:e.x+e.dir*286,y:floorY(e.y+98)}:{x:p.x,y:p.y};
        e.wind=e.totalWind=Math.floor((d.delay+(move==="quake"?12:0))*(e.angry?.76:1)*(this.hard?.8:1)*(e.slow?1.45:e.haste?.86:1));
        this.event("tell",e);return;
      }
      const speed=d.step*(e.slow?.53:e.haste?1.38:1)*(e.chill?.56:1)*(e.elite?1.32:1)*(this.modifier==="Double time"?1.6:1)*(e.angry?1.38:1)*(this.hard?1.18:1);
      let mx=0,my=0;
      if(ax>range*.82)mx=e.dir;
      if(ax<(move==="shot"||move==="bomb"?243:78))mx=-e.dir;
      if(ay>11)my=Math.sign(dy);
      for(const o of this.enemies){
        if(o!==e&&!o.dead&&dist(e,o)<109){
          mx+=Math.sign(e.x-o.x)*.47;my+=Math.sign(e.y-o.y||1)*.48;
        }
      }
      if(ready&&!e.wait&&limit){mx*=.15;my*=.15}
      e.x+=clamp(mx,-1,1)*speed;e.y=floorY(e.y+clamp(my,-1,1)*speed*.64);
      e.walking=Math.abs(mx)+Math.abs(my)>.2?e.walking+1:0;
    }
    projectiles(){
      for(const b of this.bullets){
        b.x+=b.v*(this.slow&&!b.friend?.5:1);
        if(b.friend){
          const e=this.enemies.find(o=>!o.dead&&Math.abs(o.x-b.x)<73&&Math.abs(o.y-b.y)<65);
          if(e){
            this.hurt(e,b.friendDamage||36,Math.sign(b.v),9,b.friendDamage?"pulse":"reflect",b.owner);
            if(!b.friendDamage&&b.source?.affliction)this.applyStatus(e,b.source.affliction,undefined,b.owner);
            b.ttl=0;
          }
        }else {
          const victim=this.players.find(p=>!p.dead&&(!p.safe||p.parry)&&p.z<78&&Math.abs(p.x-b.x)<57&&Math.abs(p.y-b.y)<42);
          if(victim){
            const blocked=!!victim.parry;
            this.damage(b.damage,Math.sign(b.v),victim,b.source);
            if(blocked){b.friend=true;b.owner=victim;b.v*=-1.6;b.ttl=90;this.event("reflect",b)}
            else b.ttl=0;
          }
        }
      }
      this.bullets=this.bullets.filter(b=>--b.ttl>0&&b.x>this.camera-50&&b.x<this.camera+1330);
    }
    retry(){
      if(this.mode!=="lost"||this.survival||this.daily)return;
      this.lives=2;this.score=0;this.bestCombo=this.ko=0;
      for(const p of this.players)p.energy=50;
      this.begin(this.level);
    }
  }
  return {effects,scale,specials,goals,gear,rank,profile,price,outfit,strength,heroes,gang,stages,upgrades,Run,clamp,strike,space,threat};
})();
