"use strict";
// The CPU, aim predictor and actual shots all share this fixed-step simulation.
const Arena = (()=>{
  const {fighters:F,tracks,random,clamp}=League;
  const box={l:55,r:1225,t:119,b:602}, step=1/120;
  const speed=p=>Math.hypot(p.vx,p.vy);
  const gap=(p,t)=>Math.hypot(t.x-p.x,t.y-p.y);
  const stat=(s,k)=>s.mode===0||s.mode===5?s.cards[k]||0:0;
  const perk=(s,k)=>s.side?0:stat(s,k);
  const fx=(s,kind,p,v=0,col='',extra=0)=>{if(!s.dry)s.events.push({kind,x:p.x,y:p.y,v,col,extra,t:s.time,by:s.people[s.active]?.id,target:p.side!=null?s.people.indexOf(p):null})};
  // Names for the second and third inputs, followed by the bank-shot variant.
  const routes=[
    ['Sun claw|炎爪|炎の爪','Crater throw|陨石摔|隕石落とし','Solar eclipse|日蚀天坠|日食落とし'],
    ['Ice lance|冰矛|氷の槍','Crystal break|晶爆|氷砕き','Absolute zero|绝对零度|絶対零度'],
    ['Reverse cut|回身斩|返し斬り','X strike|十字裂空|十字斬り','Scarlet rift|猩红裂隙|紅の裂け目'],
    ['Shell roll|铁甲翻滚|装甲回転','Steel press|钢铁重压|鉄の重圧','Titan slam|巨神震地|巨神落とし'],
    ['Storm mark|引雷印|雷の印','Arc relay|闪电接力|連鎖放電','Thunderhead|天雷齐落|落雷の嵐'],
    ['Bite|鲨咬|噛みつき','Tidal toss|旋涡抛投|渦潮投げ','Maelstrom|海啸葬|大渦潮'],
    ['Absorb|吞噬|吸収','King bounce|王者重弹|王の反発','Kaiju jelly|巨兽软糖|巨大スライム'],
    ['Scrap pull|磁力抓取|磁気吸引','Pole flip|磁极反转|磁極反転','Rail cannon|电磁巨炮|電磁砲'],
    ['Backdraft|回火|逆火','Wildfire|烈焰蔓延|業火','Fire tornado|炎狱龙卷|炎の竜巻'],
    ['Tentacle|触手缠绕|触手縛り','Ink prison|墨牢|墨の牢','Void swap|虚空置换|虚空転移'],
    ['Reverb|回响|残響','Sonic wall|音浪壁|音の壁','Earth shaker|震地狂音|地鳴り'],
    ['Iaido|拔刀术|居合','Moon wheel|月轮|月輪','Thousand cuts|千刃残月|千刃月華'],
    ['Crust crack|地裂|地割れ','Lava falls|岩浆瀑布|溶岩の滝','Supernova|超新星|超新星'],
    ['Lock-on|锁定|照準','Red grid|红色阵列|赤い格子','Orbital strike|轨道轰击|軌道爆撃'],
    ['Cut the deck|切牌|カット','Double down|加倍押注|ダブルダウン','Jackpot|头奖|大当たり']
  ];
  const fusions=[
    [[0,6],'Fireworks|连环烟火|連鎖花火','Buildings explode on impact|撞碎楼房引爆|建物の破壊で爆発'],
    [[1,2,4],'Storm hive|雷暴蜂群|雷の群れ','Clones seek and zap|分身追踪放电|分身が追尾して放電'],
    [[2,7],'Mirror pack|幻影群|鏡の群れ','Skills call a second clone wave|技能追加分身波|必殺技で分身追加'],
    [[3,1],'Arc shield|电弧盾|放電の盾','Shield hits shock the attacker|护盾受击电击对手|盾への攻撃で反撃'],
    [[4,6],'Gravity bomb|引力爆弹|重力爆弾','Wreckage pulls enemies inward|废墟吸引对手|瓦礫が敵を吸引'],
    [[5,3],'Revenge|不屈|逆襲','Countercharges restore HP|蓄力反击时回血|反撃蓄積で回復'],
    [[5,0],'Phoenix|不死鸟|不死鳥','Revive once per match|每场复活一次|一戦に一度復活'],
    [[7,4],'Orbit guard|轨道守卫|軌道ガード','Drones intercept projectiles|无人机拦截飞弹|ドローンが弾を迎撃']
  ].map(([need,name,hint])=>({need,name,hint}));
  const rank=(s,k)=>s.side?0:s.build[k];
  const live=(s,k)=>!s.side&&s.fused[k];
  const earn=(s,side,n)=>{if(!s.rings)s.meter[side]=clamp(s.meter[side]+n,0,100)};
  const tint=p=>F[p.id].tint;
  const angle=(from,to)=>Math.atan2(to.y-from.y,to.x-from.x);
  const hasTeam=(s,p)=>s.people.some(q=>q!==p&&q.side===p.side&&q.hp>0);
  const criticalLife=p=>p.hp>0&&p.hp<=.30*p.max;
  function squad(leader){
    return [leader,(leader+4)%12,(leader+8)%12];
  }
  function setup(options){
    const {mode=0,hero=0,rival=1,stage=0,seed=1,cards=[],level=1,wave=0}=options;
    const track=tracks[stage], boss=mode===3||mode===0&&track.boss,solo=mode>=4;
    const s={mode,hero,stage,seed,level,cards:[...cards],wave,track,boss,solo,people:[],lots:[],events:[],mines:[],bolts:[],
      phase:'ready',side:0,active:0,turn:0,ammo:mode===4?3:options.ammo??6,cycle:0,time:0,flight:0,
      score:options.score||0,streak:0,best:0,kills:0,wrecks:0,bumps:0,hits:0,lane:360,ice:0,won:false};
    s.build=Array.from({length:8},(_,i)=>mode===0||mode===5?clamp(options.build?.[i]|0,0,3):0);
    s.fused=fusions.map(f=>f.need.every(k=>s.build[k]>0));
    s.meter=[40,40];s.stored=[0,0];s.terrain=[];s.bossPhase=boss?1:0;
    s.revival=s.fused[6];s.perfects=0;s.parries=0;s.supers=0;
    const rand=random(seed+stage*11+wave*17);
    function team(ids,side){
      ids.forEach((id,i)=>{
        const e=F[id],giant=!!side&&boss;
        const hp=Math.round(e.life*1.66*(giant?1.32:1)*(side&&mode!==1?[.82,1,1.17][level]:1)*(ids.length>1?.67:1))+(side?0:stat(s,2)*12);
        const base=giant?52:ids.length>1?31:35;
        s.people.push({id,side,x:side?1105:175,y:i===0?360:i===1?205:515,vx:0,vy:0,mass:e.mass*(giant?1.3:1),base,r:base,hp,max:hp,shield:side?0:stat(s,13)*9,
          hurt:0,portal:0,giant,cold:0,face:side?-1:1,cool:0,guard:0,counter:0,evade:0,enraged:false});
      });
    }
    team(mode===2?(options.squad||squad(hero)):[hero],0);
    if(!solo)team(mode===2?squad(rival):[mode===1?rival:track.foe],1);
    const slots=track.layout.split('/');
    for(let i=0;i<5;i++)for(let j=0;j<9;j++){
      let a=slots[i][j];let k=({g:5,d:15,b:8,p:9,a:10})[a]??Number(a);
      if(a==='.')continue;
      if(mode===5&&k!==9)k=[0,1,2,3,4,5,5,6,8,10,15][Math.floor(rand()*11)];
      const b={x:255+j*96.25,y:178+i*91,k,r:k===5?27:35,solid:k>=8&&k<=10,alive:true,hit:0};
      s.lots.push(b);
    }
    if(mode===6){
      const {rings,par}=League.relays[stage];
      s.rings=rings;s.gate=0;s.par=par;s.ammo=par+2;s.finishAt=0;
      // Reserve landing space around each ring. If a portal is displaced, remove its twin.
      s.lots=s.lots.filter(b=>!rings.some(r=>gap(b,r)<84));
      if(s.lots.filter(b=>b.k===9).length!==2)s.lots=s.lots.filter(b=>b.k!==9);
    }
    if(mode===4){
      // One vault per vertical band. Everyone sees the same puzzle on a UTC date.
      for(let pair of [[0,2],[3,5],[6,8]]){
        const ls=s.lots.filter(b=>!b.solid&&b.x>=255+pair[0]*96.25&&b.x<=255+pair[1]*96.25);
        const b=ls[Math.floor(rand()*ls.length)];b.k=11;b.r=36;
      }
    }
    if(mode===5&&s.lots.filter(b=>!b.solid).length<4)s.lots.filter(b=>b.k===8).forEach(b=>{b.k=4;b.solid=false});
    prepare(s);
    return s;
  }
  function prepare(s){
    const alive=s.people.filter(p=>p.hp>0&&p.side===s.side);
    const p=alive[s.solo?0:Math.floor(s.turn/2)%alive.length];
    if(!p)return;
    s.active=s.people.indexOf(p);
    Object.assign(s,{phase:'ready',boost:1+perk(s,16),skill:1+perk(s,17),brake:1,phaseTime:0,streak:0,bumps:0,hits:0,pierces:perk(s,4),flight:0,
      bank:0,hot:0,phaseStep:0,burn:0,sonic:0,magnet:0,ghost:0,after:0,queued:false,hazard:null,ice:0,winTime:0});
    Object.assign(s,{chain:0,chainTime:0,secret:false,awake:0,charged:0,pending:'',team:s.mode===2&&hasTeam(s,p)?1:0,
      seenFusions:0,react:s.solo?0:1,defender:-1,clutch:false,lastFire:-10,nextZap:0,drones:s.fused[7]?2:0});
    for(const b of s.people)Object.assign(b,{vx:0,vy:0,cool:0,portal:0,guard:0,counter:0,evade:0,r:b.enraged?b.base+9:b.base});
    if(!s.solo){
      const target=nearest(s,p);
      s.defender=s.people.indexOf(target);s.clutch=!!target&&criticalLife(target);
    }
    s.bolts=[];s.mines=[];
    s.lane=[360,223,493][(Math.floor(s.turn/2)+s.stage)%3];
    s.warning=!s.solo&&s.turn%2===1;
    s.tell={x:s.people.find(q=>q.side!==s.side&&q.hp>0)?.x||640,y:s.lane};
    if(s.track.risk===3)s.tell.y=s.people.find(q=>q.side!==s.side&&q.hp>0)?.y||360;
  }
  function aim(s){
    const p=s.people[s.active], q=nearest(s,p);
    if(!q)return Math.atan2(360-p.y,640-p.x);
    return Math.atan2(q.y-p.y,q.x-p.x);
  }
  function nearest(s,p){
    if(s.rings)return s.rings[s.gate];
    let best=Infinity,victim;
    for(let q of (s.solo?s.lots:s.people)){
      if(s.solo?(!q.alive||q.solid||s.mode===4&&q.k!==11):(q.hp<1||q.side===s.side))continue;
      if(gap(q,p)<best){best=gap(q,p);victim=q}
    }
    return victim;
  }
  function reaction(s,cmd,dir){
    if(!s.react||s.solo||s.hazard||s.phase==='result'||s.finishAt||
      (cmd!=='guard'&&cmd!=='counter'&&cmd!=='evade'))return false;
    const p=s.people[s.defender],shooter=s.people[s.active];
    if(!p?.hp||!shooter.hp)return false;
    if(cmd==='evade'&&s.meter[p.side]<20)return false;
    s.react=0;
    if(s.phase==='ready'){
      // Anticipation during the CPU windup uses the same window starting on launch.
      s.pending=cmd;s.pendingDir=dir;return true;
    }
    if(cmd==='evade'){
      earn(s,p.side,-20);p.evade=.32;
      const y=shooter.y-p.y;
      const heading=Number.isFinite(dir)?dir:
        p.y<box.t+185?Math.PI/2:p.y>box.b-185?-Math.PI/2:y>=0?-Math.PI/2:Math.PI/2;
      steer(p,heading,875);p.cool=.32;fx(s,'evade',p,p.id,tint(p),heading);
    }else if(cmd==='guard'){
      p.guard=.38;fx(s,'guard',p,0,'#9ceeff');
    }else{
      p.counter=.82;fx(s,'guard',p,0,'#fff05c');
    }
    return true;
  }
  function shoot(s,a,power=1){
    if(s.phase!=='ready'||!Number.isFinite(a)||!Number.isFinite(power))return false;
    const p=s.people[s.active],v=(365+clamp(power,0,1)*1030)*F[p.id].speed*(1+.06*perk(s,1))*(p.cold?.66:1);
    s.phase='flight';s.angle=a;s.flight=0;p.vx=v*Math.cos(a);p.vy=v*Math.sin(a);p.cold=0;
    s.startX=p.x;s.startY=p.y;s.superUsed=false;
    const charge=s.stored[s.side];
    earn(s,s.side,11);
    if(charge>0){
      s.stored[s.side]=0;s.charged=charge;s.pierces++;
      steer(p,a,Math.min(2050,v+charge*12));fx(s,'surge',p,p.id,tint(p),charge);
    }
    if(s.pending){s.react=1;reaction(s,s.pending,s.pendingDir);s.pending=''}
    if(!s.side){
      if(rank(s,3))p.shield+=rank(s,3)*3;
      if(rank(s,4))s.magnet=.10+.08*rank(s,4);
      if(rank(s,2))split(s,p,a,rank(s,2));
      if(rank(s,7))swarm(s,p,a,rank(s,7));
      if(rank(s,5)&&p.hp<p.max*.5){
        p.shield+=2*rank(s,5);steer(p,a,speed(p)*(1+.1*rank(s,5)));
        fx(s,'surge',p,p.id,tint(p),rank(s,5));
      }
    }
    if(p.enraged){steer(p,a,speed(p)*1.10);s.pierces++}

    if(s.solo)s.ammo--;
    fx(s,'fire',p,a,F[p.id].tint);
    return true;
  }
  function impact(s){
    s.streak++;s.best=Math.max(s.best,s.streak);
    if(s.streak>=4)s.secret=true;
    if(s.streak<=8)earn(s,s.side,3);
    if(!s.side)s.score+=50*Math.min(s.streak,16);
  }
  function defend(s,p,n){
    const a=s.people[s.active];
    if(p.guard>0){
      p.guard=0;p.evade=.14;s.parries++;
      const heading=angle(p,a);
      steer(a,heading,1200);steer(p,heading+Math.PI,330);
      fx(s,'parry',p,p.id,tint(p),a.id);earn(s,p.side,24);
      if(!p.side)s.score+=750;
      hurt(s,a,Math.min(24,Math.round(6+n*.48)),true);
      return 0;
    }
    if(p.counter>0){
      p.counter=0;
      const critical=criticalLife(p);
      const absorbed=Math.max(1,Math.round(n*(critical?1:.68)));
      s.stored[p.side]=clamp(s.stored[p.side]+absorbed,0,48);
      earn(s,p.side,14);
      fx(s,critical?'clutch':'counter',p,p.id,tint(p),absorbed);
      if(critical){
        p.evade=.25;
        steer(a,angle(p,a),1350);
        hurt(s,a,Math.min(38,9+absorbed),true);
      }
      if(!p.side){
        s.score+=critical?1250:410;
        if(s.fused[5]){
          p.hp=Math.min(p.max,p.hp+Math.ceil(absorbed*.5));
          fusion(s,5,p);
        }
      }
      return critical?0:Math.max(0,n-absorbed);
    }
    return n;
  }
  function fusion(s,id,p){
    if(s.seenFusions&(1<<id))return;
    s.seenFusions|=1<<id;
    fx(s,'fusion',p,id,tint(s.people[s.active]));
  }
  function hurt(s,p,n,neutral=false){
    if(!p||p.hp<=0||n<=0||s.solo)return;
    const attacker=s.people[s.active],hostile=!neutral&&p.side!==s.side;
    if(hostile){
      if(p.evade>0)return;
      if(s.charged){n+=Math.ceil(s.charged*.48);s.charged=0}
      if(s.awake>0)n*=1.22;
      if(attacker.enraged)n*=1.1;
      if(rank(s,5))n*=1+rank(s,5)*.13*(1-attacker.hp/attacker.max);
      n=defend(s,p,n);if(n<=0)return;
    }
    const dam=Math.round(n),shield=Math.min(dam,p.shield);
    p.shield-=shield;p.hp=Math.max(0,p.hp-dam+shield);p.hurt=.27;
    if(hostile){
      earn(s,s.side,6);earn(s,p.side,Math.min(20,6+Math.round(dam*.35)));
      if(p.side===0&&shield>0&&s.fused[3]){
        fusion(s,3,p);fx(s,'arc',p,attacker.x,'#89eafa',attacker.y);
        hurt(s,attacker,Math.round(shield*.55),true);
      }
      if(p.side===0&&s.build[3]){
        hurt(s,attacker,Math.max(1,Math.round(dam*.07*s.build[3])),true);
      }
      impact(s);s.hits++;
      if(!s.side)s.score+=dam*25;
    }
    fx(s,'hit',p,dam-shield,p.side?'#ff356a':'#4fddff',p.hp);
    if(!p.hp&&!p.side&&s.revival){
      s.revival=false;p.hp=Math.ceil(p.max*.25);p.evade=.48;
      fx(s,'heal',p,p.hp,'#ff9945');fusion(s,6,p);
    }
    if(!p.hp){fx(s,'ko',p,0,F[p.id].tint);s.kills++;p.vx=p.vy=0}
    else if(p.giant&&!p.enraged&&p.hp<=p.max*.5){
      p.enraged=true;s.bossPhase=2;p.r=p.base+9;p.shield+=9;
      p.mass*=1.13;
      fx(s,'rage',p,p.id,tint(p));
      // The target can break away from the marked landing zone before impact.
      const target=s.people[0];
      s.mines.push({x:target.x,y:target.y,t:.55,r:115,hostile:true});
    }
    if(p===s.people[s.defender])s.clutch=criticalLife(p);
  }
  function heal(s,n){
    const p=s.people[s.active];
    if(p.hp>0&&p.hp<p.max&&n>0){
      const val=Math.min(n,p.max-p.hp);p.hp+=val;fx(s,'heal',p,val,'#91ff5e');
    }
  }
  function push(p,x,y,str){
    const dx=p.x-x,dy=p.y-y,d=Math.hypot(dx,dy)||1;
    p.vx+=dx/d*str/p.mass;p.vy+=dy/d*str/p.mass;
  }
  function boom(s,q,r,n,col='#ff701f',all=false){
    r*=1+perk(s,8)*.13;
    fx(s,'boom',q,r,col);
    for(const p of s.people){
      const d=gap(p,q);
      if(p.hp>0&&p.evade<=0&&d<=r+p.r&&(q.hostile?!p.side:all||p.side!==s.side)){
        push(p,q.x,q.y,690*(1.2-.55*d/r));
        hurt(s,p,n*(1+perk(s,15)*.16),all);
      }
    }
    for(const b of s.lots)if(b.alive&&!b.solid&&gap(q,b)<r+b.r*.35)wreck(s,b,!all);
  }
  // A tile persists across turns but only strikes each fighter once. Ignore
  // puzzle modes so geometry and the three-vault daily puzzle stay reproducible.
  function scar(s,kind,point,r,life,owner=s.side){
    if(s.mode===4||s.mode===6)return;
    const existing=s.terrain.find(z=>z.kind===kind&&(kind!=='fire'||z.owner===owner)&&gap(z,point)<45);
    if(existing){existing.life=Math.max(existing.life,life);return}
    if(s.terrain.length>=32)s.terrain.shift();
    const x=clamp(point.x,box.l+30,box.r-30),y=clamp(point.y,box.t+30,box.b-30);
    s.terrain.push({x,y,kind,r,life,owner,hit:0,age:0,spread:false});
    if(kind==='rubble')fx(s,'collapse',{x,y},s.people[s.active].id,'#ff9333');
  }
  function fields(s){
    for(const z of s.terrain.slice()){
      z.life-=step;z.age+=step;
      if(z.life<=0||z.age<.18)continue;
      const flaming=z.kind==='fire',cracked=z.kind==='rift';
      if(flaming&&!z.spread&&z.age>.52){
        z.spread=true;
        const target=s.lots.find(b=>b.alive&&!b.solid&&gap(z,b)<z.r+b.r*.88);
        if(target)wreck(s,target,!s.hazard&&s.side===z.owner);
      }
      for(let i=0;i<s.people.length;i++){
        const p=s.people[i],distance=gap(z,p);
        if(!p.hp||p.evade>0||z.hit&(1<<i))continue;
        if(flaming&&p.side===z.owner)continue;
        if(cracked&&distance<z.r*2.3)push(p,z.x,z.y,-7);
        if(distance>=z.r+p.r*.46)continue;
        if(!flaming&&!cracked&&speed(p)<80)continue;
        z.hit|=1<<i;
        if(flaming){
          hurt(s,p,6+(z.owner===0?s.build[0]*2:0),z.owner!==s.side);
          fx(s,'boom',p,51,'#ff5d23');
        }else if(cracked){
          hurt(s,p,8,true);
          if(p.hp)steer(p,p.x<640?.19:Math.PI-.19,710);
          fx(s,'port',p,47,'#c761ff');
        }else{
          // Rubble banks the trajectory sideways even if both centers coincide.
          const dir=(z.x<640?-1:1)*(p.y<z.y?-1:1);
          steer(p,Math.atan2(p.vy,p.vx)+dir*.86,clamp(speed(p)*.82,380,1430));
          if(p===s.people[s.active]){s.bank=.36;s.bumps++;impact(s)}
          fx(s,'wall',z,speed(p),'#f9ab62');
        }
      }
    }
    s.terrain=s.terrain.filter(z=>z.life>0);
  }
  function wreck(s,b,credit=true){
    if(!b.alive||b.solid)return;
    b.alive=false;b.hit=.36;
    if(credit){
      impact(s);s.wrecks++;
      if(!s.side)s.score+=170+90*perk(s,14)+(b.k===3?430:0);
      heal(s,perk(s,5)*2+(b.k===6?14:0));
    }
    fx(s,'break',b,b.k,b.k===11?'#fff646':'#ff9226');
    if(b.k===4||b.k===5||b.k===15){
      scar(s,'fire',b,67,5.8,credit?s.side:-1);
      boom(s,b,b.k===4?172:b.k===5?136:155,b.k===4?23:17,b.k===15?'#ff3c79':'#ff8521',!credit);
    }else if(b.k===2||b.k===3||b.k===7)scar(s,'rubble',b,39,7.6);
    if(credit&&rank(s,6)&&b.k!==4&&b.k!==5&&b.k!==15){
      if(live(s,4)){
        fusion(s,4,b);
        for(const foe of s.people)if(foe.side&&foe.hp)push(foe,b.x,b.y,-530);
      }
      if(live(s,0)){
        fusion(s,0,b);
        boom(s,b,102+rank(s,6)*7,9+rank(s,6),tint(s.people[s.active]));
      }else s.mines.push({x:b.x,y:b.y,t:.42,r:67+rank(s,6)*9});
    }
    // Debris can fly through another lot and detonate fuel.
    if(credit&&b.k<4&&s.bolts.length<38){
      const a=Math.atan2(b.y-s.people[s.active].y,b.x-s.people[s.active].x);
      for(let i=-1;i<=1;i+=2)bolt(s,b,a+i*.51,420,.31,5,14);
    }
  }
  function bolt(s,p,a,v,ttl,damage,kind=0){
    s.bolts.push({x:p.x,y:p.y,vx:v*Math.cos(a),vy:v*Math.sin(a),ttl,damage,kind,r:kind===1?23:12});
  }
  function steer(p,a,v){p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v}
  function split(s,p,a,number){
    for(let i=0;i<number;i++){
      const t=a+(i===0?.34:i===1?-.34:0);
      bolt(s,p,t,950,1.12,7,1);
      if(live(s,1)){
        s.bolts.at(-1).storm=true;fusion(s,1,p);
      }
    }
  }
  function swarm(s,p,a,number){
    for(let i=0;i<number;i++){
      bolt(s,p,a+1.35*(i%2?1:-1),635,1.18,7,2);
      s.bolts.at(-1).seeker=true;
    }
  }
  function assist(s,p,dir){
    if(!s.team)return false;
    const partner=s.people.filter(q=>q!==p&&q.side===p.side&&q.hp>0).sort((a,b)=>gap(p,a)-gap(p,b))[0];
    if(!partner)return false;
    const enemy=nearest(s,partner);if(!enemy)return false;
    s.team=0;
    steer(partner,Number.isFinite(dir)?dir:angle(partner,enemy),1420);
    fx(s,'arc',p,partner.x,tint(partner),partner.y);
    fx(s,'team',partner,p.id,tint(partner),partner.id);
    return true;
  }
  function volley(s,p,a,n,spread,v,dam,kind=2){
    for(let i=0;i<n;i++)bolt(s,p,a+(i-(n-1)/2)*spread,v,.92,dam,kind);
  }
  function zap(s,p,t,damage){
    if(!t)return;
    fx(s,'arc',p,t.x,tint(p),t.y);
    if(s.solo)wreck(s,t);
    else hurt(s,t,damage);
  }
  function awaken(s,p,a){
    if(s.rings||s.mode===4||s.superUsed||s.meter[p.side]<100)return false;
    s.superUsed=true;s.supers++;s.meter[p.side]=0;
    s.awake=1.35;s.secret=true;s.pierces+=2;
    p.shield+=7;
    const t=nearest(s,p),to=t?angle(p,t):a;
    fx(s,'awaken',p,p.id,tint(p));
    if(s.mode===2&&hasTeam(s,p)){
      s.team=0;
      for(const ally of s.people)if(ally!==p&&ally.hp&&ally.side===p.side){
        const target=nearest(s,ally);
        if(!target)break;
        const heading=angle(ally,target);
        steer(ally,heading,1580);bolt(s,ally,heading,1190,.82,8,2);
        fx(s,'arc',p,ally.x,tint(ally),ally.y);
        fx(s,'team',ally,p.id,tint(ally),ally.id);
      }
    }
    // Awakening adds to a pending string and never replaces its final input.
    if(!s.chain)s.skill++;
    switch(p.id){
      case 0:case 12:
        s.burn=1;boom(s,p,205,22,tint(p));break;
      case 1:
        s.ice=1.7;
        for(const e of s.people)if(e.hp&&e.side!==s.side){zap(s,p,e,14);if(e.evade<=0)e.cold=1}
        break;
      case 2:case 11:
        s.ghost=1.25;volley(s,p,to,5,.13,1310,10);break;
      case 3:
        p.r=67;p.shield+=19;boom(s,p,179,19,tint(p));break;
      case 4:case 13:
        for(const e of s.people)if(e.hp&&e.side!==s.side)zap(s,p,e,20);
        for(const b of s.lots.filter(b=>b.alive&&!b.solid).sort((b,c)=>gap(p,b)-gap(p,c)).slice(0,4)){
          fx(s,'arc',p,b.x,tint(p),b.y);wreck(s,b);
        }
        break;
      case 5:
        s.after=.46;volley(s,p,to,3,.2,1190,8);break;
      case 6:
        for(let i=0;i<5;i++)bolt(s,p,to+Math.PI*2*i/5,1050,1.05,11,1);
        break;
      case 7:case 9:
        s.magnet=.74;swarm(s,p,to,3);break;
      case 8:
        s.burn=1.65;volley(s,p,to,3,.5,1000,8,3);break;
      case 10:
        s.sonic=5;s.nextPulse=s.flight;break;
      case 14:
        volley(s,p,to,6,.54,925,8,3);break;
    }
    steer(p,to,1650);
    return true;
  }
  function follow(s,p,a){
    if(!s.chain||s.chainTime<=0||!routes[p.id])return false;
    const t=nearest(s,p),to=t?angle(p,t):a;
    const first=s.chain===1;
    const special=!first&&(s.secret||s.streak>=4||s.bank>0||s.awake>0);
    const near=t&&gap(p,t)<p.r+t.r+175;
    const strength=special?1.5:1;
    s.chain=first?2:0;s.chainTime=first?.95:0;
    fx(s,special?'secret':'chain',p,p.id,tint(p),first?2:3);
    if(special){
      if(!p.side)s.score+=950;
      earn(s,p.side,10);s.pierces++;
    }
    // Grapples only connect up close. A missed approach can be corrected with a boost.
    const grab=(radius,hit)=>{
      if(!t||t.evade>0||gap(p,t)>radius)return false;
      if(!s.solo){
        steer(t,angle(t,p),780);
        if(t.hp)t.cool=.09;
      }
      zap(s,p,t,hit);s.marked=true;return true;
    };
    const release=(force,damage)=>{
      if(t&&!(t.evade>0)&&(near||s.marked)){
        if(!s.solo&&t.hp)steer(t,to,force*strength);
        zap(s,p,t,Math.ceil(damage*strength));
      }
    };
    switch(p.id){
      case 0:
        if(first){
          steer(p,to,1450);s.burn=.33;
          grab(270,8);
        }else{
          release(1460,11);boom(s,p,175*strength,16*strength,tint(p));
        }
        break;
      case 1:
        if(first){
          volley(s,p,to,3,.22,1340,8);s.ice=1.38;steer(p,to,1200);
        }else{
          if(t&&(s.solo||t.cold)){
            boom(s,t,117*strength,14*strength,tint(p));
            if(!s.solo&&!special)t.cold=0;
          }
          if(special)volley(s,p,to,5,.27,1120,8);
        }
        break;
      case 2:
        if(first){
          s.ghost=.5;steer(p,to,1760);
          volley(s,p,a+Math.PI,3,.19,1430,8);
        }else{
          for(const dir of [-1,1])volley(s,p,to+dir*.72,special?3:1,.2,1320,8);
          s.ghost=.34;steer(p,to,2000);
        }
        break;
      case 3:
        if(first){
          p.shield+=7;steer(p,to,1425);p.r=63;
        }else{
          const spend=Math.min(p.shield,12);p.shield-=spend;
          boom(s,p,208*strength,(12+spend)*strength,tint(p));p.r=p.base;
          steer(p,to,475);
        }
        break;
      case 4:
        if(first){
          if(t){s.marked=true;zap(s,p,t,7)}
          steer(p,to,1200);swarm(s,p,to,1);
        }else{
          if(t&&s.marked)zap(s,p,t,Math.ceil(9*strength));
          for(const b of s.lots.filter(b=>b.alive&&!b.solid).sort((b,c)=>gap(p,b)-gap(p,c)).slice(0,special?4:2)){
            fx(s,'arc',p,b.x,tint(p),b.y);wreck(s,b);
          }
          if(special&&t)boom(s,t,100,7,tint(p));
        }
        break;
      case 5:
        if(first){
          if(grab(211,9))s.after=.11;
          else steer(p,to,1020);
        }else{
          release(1510,11);steer(p,to+Math.PI*.4,1280);
          if(special){s.magnet=.29;boom(s,p,174,12,tint(p))}
        }
        break;
      case 6:
        if(first){
          s.absorbed=0;
          for(const b of s.bolts)if(b.kind===1){
            fx(s,'arc',b,p.x,tint(p),p.y);s.absorbed++;
          }
          s.bolts=s.bolts.filter(b=>b.kind!==1);
          p.r+=Math.min(4,s.absorbed)*9;
          p.shield+=Math.min(4,s.absorbed)*4;steer(p,to,1380);
        }else{
          const n=Math.min(4,s.absorbed);
          boom(s,p,(116+n*22)*strength,(9+n*4)*strength,tint(p));
          if(special)split(s,p,to,3);
          p.r=p.base;
        }
        break;
      case 7:
        if(first){
          grab(405,6);s.magnet=.27;steer(p,to,560);
        }else{
          s.magnet=0;release(1650,13);boom(s,p,150*strength,9*strength,tint(p));
          if(special)volley(s,p,to,3,.12,1850,8);
        }
        break;
      case 8:
        if(first){
          s.burn=.92;steer(p,to,1600);
          s.mines.push({x:p.x,y:p.y,t:.14,r:99});
        }else{
          for(const m of s.mines)if(!m.hostile){m.t=Math.min(.04,m.t);m.r+=special?32:8}
          if(special)s.magnet=.31;
          boom(s,p,180*strength,13*strength,tint(p));
        }
        break;
      case 9:
        if(first){
          if(!grab(510,8))steer(p,to,1410);
          s.ghost=.33;
        }else{
          if(t&&special&&!s.solo&&t.evade<=0){
            [p.x,t.x]=[t.x,p.x];[p.y,t.y]=[t.y,p.y];release(1180,13);
          }
          if(!s.solo&&t&&near&&t.evade<=0)t.cold=1;
          boom(s,p,200*strength,11*strength,tint(p));
        }
        break;
      case 10:
        if(first){
          s.sonic=Math.max(s.sonic,2);s.nextPulse=s.flight;
          steer(p,to,890);grab(278,6);
        }else{
          s.sonic=0;release(1140,8);
          boom(s,p,216*strength,16*strength,tint(p));
          if(special)volley(s,p,to,5,.39,1430,7);
        }
        break;
      case 11:
        if(first){
          for(const b of s.bolts)if(b.kind===2){
            b.vx*=-1;b.vy*=-1;b.ttl=.48;
          }
          steer(p,to,1570);s.ghost=.27;
        }else{
          const n=special?10:6;
          for(let i=0;i<n;i++)bolt(s,p,to+i*Math.PI*2/n,1360,.72,8,2);
          if(special)s.ghost=.48;
        }
        break;
      case 12:
        if(first){
          steer(p,to,1100);s.burn=.51;scar(s,'rift',p,65,4.2);
        }else{
          for(let i=-1;i<=1;i++){
            s.mines.push({x:clamp((t||p).x+i*130,93,1187),y:(t||p).y,t:.21+.07*i,r:special?150:116});
          }
        }
        break;
      case 13:
        if(first){
          if(t){s.marked=true;fx(s,'beam',t,0,tint(p));zap(s,p,t,7)}
          steer(p,to,1350);
        }else if(t&&s.marked){
          fx(s,'beam',t,0,tint(p));boom(s,t,special?185:120,12*strength,tint(p));
        }
        break;
      case 14:
        if(first){volley(s,p,to,3,.44,1050,5,2);steer(p,to,1090)}
        else volley(s,p,to,special?4:2,.34,944,6,3);
        break;
    }
    return true;
  }
  // Boss signatures retain their first-phase tell and add an attack from another angle.
  function bossMove(s,p,t,a){
    if(!t)return;
    switch(p.id){
      case 7:s.magnet=.96;swarm(s,p,a,1);break;
      case 8:s.burn=1.8;volley(s,p,a+Math.PI,2,.4,880,5,3);break;
      case 9:s.ghost=.65;steer(p,a+Math.PI,1180);break;
      case 10:s.sonic=5;break;
      case 11:volley(s,p,a+Math.PI,3,.25,1380,8);break;
      case 12:s.mines.push({x:t.x,y:clamp(t.y+110,175,550),t:.83,r:125});break;
      case 13:volley(s,p,a,2,.2,1120,8);break;
      case 14:bolt(s,p,a,1190,1,11,3);break;
    }
  }
  function act(s,cmd,dir){
    if(cmd==='guard'||cmd==='counter'||cmd==='evade')return reaction(s,cmd,dir);
    if(s.phase!=='flight'||s.finishAt||s.hazard||s.flight>5)return false;
    const p=s.people[s.active];if(p.hp<=0)return false;
    const a=Number.isFinite(dir)?dir:Math.atan2(p.vy,p.vx);
    if(cmd==='team')return assist(s,p,dir);
    if(cmd==='awaken')return awaken(s,p,a);
    if(cmd==='chain')return follow(s,p,a);
    if(cmd==='boost'&&s.boost){
      const target=s.rings?.[s.gate],angle=target&&!Number.isFinite(dir)?Math.atan2(target.y-p.y,target.x-p.x):a;
      const perfect=s.bank>0;
      if(perfect){
        s.bank=0;s.pierces++;s.hot=.46;s.secret=true;s.perfects++;earn(s,s.side,11);
        if(!s.side)s.score+=500;
        fx(s,'perfect',p,angle,'#65fff3');
      }
      s.boost--;
      steer(p,angle,Math.min(2150,Math.max(1210,speed(p)*1.2)*(1+perk(s,7)*.12)*(perfect?1.23:1)));
      fx(s,'fire',p,angle,'#fff046');return true;
    }
    if(cmd==='brake'&&s.brake){
      s.brake--;p.vx*=.015;p.vy*=.015;p.shield+=6;fx(s,'guard',p,6,'#40eaff');return true;
    }
    if(cmd!=='skill'||!s.skill)return false;
    if(s.rings){
      // A shared phase action keeps every route available to every fighter.
      s.skill--;s.phaseStep=.62;
      steer(p,a,Math.max(1050,speed(p)));fx(s,'phase',p,a,'#f779ff');return true;
    }
    s.skill--;fx(s,'special',p,p.id,F[p.id].tint);
    if(p.id<routes.length&&s.mode!==4){
      s.chain=1;s.chainTime=.95;s.marked=false;s.absorbed=0;
      if(s.bank>0||s.hot>0||s.streak>=4)s.secret=true;
      if(live(s,2)){split(s,p,a,2);fusion(s,2,p)}
    }
    const t=nearest(s,p),toward=t?Math.atan2(t.y-p.y,t.x-p.x):a;
    switch(p.id){
      case 0:boom(s,p,202,31,'#ff4c34');break;
      case 1:s.ice=2.1;for(const e of s.people)if(e.hp&&e.side!==p.side){hurt(s,e,12);if(e.evade<=0)e.cold=1}steer(p,a,1080);break;
      case 2:s.ghost=1.15;steer(p,a,1830);break;
      case 3:p.r=60;p.shield+=18;steer(p,a,1290);break;
      case 4:for(let e of s.people)if(e.side!==p.side&&e.hp>0){fx(s,'arc',p,e.x,'#fff852',e.y);hurt(s,e,18)}
        for(const b of s.lots.filter(b=>b.alive&&!b.solid).sort((b,c)=>gap(p,b)-gap(p,c)).slice(0,2)){fx(s,'arc',p,b.x,'#fff852',b.y);wreck(s,b)}break;
      case 5:steer(p,toward,1610);s.after=.33;break;
      case 6:for(let i of [-1,1])bolt(s,p,a+.51*i,1070,1.6,20,1);break;
      case 7:s.magnet=.68;break;
      case 8:s.burn=1.15;steer(p,a,1180);break;
      case 9:if(t){
        fx(s,'arc',p,t.x,'#9855ff',t.y);
        if(s.solo){p.x=t.x;p.y=t.y;wreck(s,t)}
        else{
          hurt(s,t,17);
          if(t.hp&&t.evade<=0){
            [t.x,p.x]=[p.x,t.x];[t.y,p.y]=[p.y,t.y];steer(t,toward+Math.PI,950);
          }
        }
      }
        break;
      case 10:s.sonic=3;s.nextPulse=s.flight;break;
      case 11:for(let i=-2;i<=2;i++)bolt(s,p,toward+.21*i,1560,.86,14,2);break;
      case 12:if(t){s.mines.push({x:t.x,y:t.y,t:.48,r:146});s.mines.push({x:t.x+167,y:t.y,t:.66,r:147})}break;
      case 13:if(t){fx(s,'beam',t,0,'#ff1846');hurt(s,t,20);for(const b of s.lots)if(Math.abs(b.x-t.x)<36||Math.abs(b.y-t.y)<36)wreck(s,b)}break;
      case 14:for(let i of [-1,1])bolt(s,p,toward+.38*i,910,1.24,21,3);break;
    }
    if(p.enraged)bossMove(s,p,t,toward);
    return true;
  }
  function projectiles(s){
    const player=s.people[s.active];
    for(const q of [...s.bolts]){
      if(q.storm||q.seeker){
        const t=nearest(s,q);
        if(t){
          const now=Math.atan2(q.vy,q.vx),turn=angle(q,t)-now,limit=q.seeker?.065:.044;
          steer(q,now+clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-limit,limit),speed(q));
        }
      }
      if(s.side&&s.drones>0&&q.kind!==14){
        const defender=s.people.find(p=>!p.side&&p.hp&&gap(q,p)<130);
        if(defender){
          q.ttl=0;s.drones--;fusion(s,7,defender);
          fx(s,'arc',defender,q.x,'#8eecff',q.y);continue;
        }
      }
      q.x+=q.vx*step;q.y+=q.vy*step;q.ttl-=step;
      if(q.x<box.l||q.x>box.r)q.vx=q.x<box.l?Math.abs(q.vx):-Math.abs(q.vx);
      if(q.y<box.t||q.y>box.b)q.vy=q.y<box.t?Math.abs(q.vy):-Math.abs(q.vy);
      for(const b of s.lots)if(b.alive&&!b.solid&&gap(q,b)<q.r+b.r){wreck(s,b);if(q.kind!==1&&(q.kind!==2||s.solo))q.ttl=0;break}
      for(const e of s.people)if(e.hp>0&&e.side!==s.side&&gap(e,q)<e.r+q.r){
        if(e.evade>0)continue;
        if(q.storm)zap(s,player,e,11);
        hurt(s,e,q.damage);if(e.hp&&e.evade<=0)push(e,q.x,q.y,330);q.ttl=0;break;
      }
      if(q.kind===3&&q.ttl<=0)boom(s,q,110,13);
    }
    s.bolts=s.bolts.filter(b=>b.ttl>0);
    if(player.hp&&!s.hazard){
      if(rank(s,0)&&s.flight-s.lastFire>.24&&speed(player)>250){
        scar(s,'fire',player,48+rank(s,0)*6,4.8);
        s.lastFire=s.flight;
      }
      if(rank(s,1)&&s.flight>=s.nextZap){
        const target=nearest(s,player);
        s.nextZap=s.flight+.18;
        if(target&&gap(target,player)<232+rank(s,1)*47){
          zap(s,player,target,4+rank(s,1)*2);s.nextZap=s.flight+.52;
        }
      }
    }
    if(s.after>0){s.after-=step;const t=nearest(s,player);if(t)steer(player,Math.atan2(t.y-player.y,t.x-player.x),1510)}
    if(s.sonic>0&&s.nextPulse<=s.flight){s.sonic--;s.nextPulse=s.flight+.23;boom(s,player,167,12,'#f536bd')}
    if(s.magnet>0){
      s.magnet-=step;
      for(const q of s.people)if(q.side!==s.side&&q.evade<=0&&q.hp)push(q,player.x,player.y,-47);
      for(const b of s.lots)if(b.alive&&!b.solid&&gap(b,player)<(s.solo?335:495)){b.x+=(player.x-b.x)*.012;b.y+=(player.y-b.y)*.012}
      if(s.magnet<=0)boom(s,player,201,22,'#f63899');
    }
    if(s.burn>0){s.burn-=step;if(Math.floor((s.burn+step)*7)!==Math.floor(s.burn*7))s.mines.push({x:player.x,y:player.y,t:.28,r:98})}
    for(const b of s.mines)if((b.t-=step)<=0)boom(s,b,b.r,b.r>100?22:10,b.hostile?'#ff0055':'#ff701f',!!b.hostile);
    s.mines=s.mines.filter(m=>m.t>0);
  }
  function walls(s,p){
    const x=clamp(p.x,box.l+p.r,box.r-p.r),y=clamp(p.y,box.t+p.r,box.b-p.r);
    if(x===p.x&&y===p.y)return;
    const v=speed(p),e=.91+(p.side===s.side?.08*perk(s,3):0);
    if(x!==p.x)p.vx=(p.x<x?1:-1)*Math.abs(p.vx)*e;
    if(y!==p.y)p.vy=(p.y<y?1:-1)*Math.abs(p.vy)*e;
    p.x=x;p.y=y;
    if(v>290){
      if(p.side===s.side){s.bumps++;impact(s);if(p===s.people[s.active])s.bank=.36}
      else if(!s.hazard){
        const out=v>640&&p.hp<=p.max*.11&&p.shield===0&&p.guard<=0&&p.evade<=0&&p.counter<=0;
        if(out||p.cool<=0){hurt(s,p,out?p.hp:Math.round(v/122));p.cool=.18}
        if(out&&!p.hp){
          fx(s,'ringout',p,p.id,tint(p),x<=box.l+p.r?0:x>=box.r-p.r?1:y<=box.t+p.r?2:3);
          if(!s.side)s.score+=1200;
        }
      }
      fx(s,'wall',p,v,F[p.id].tint);
    }
  }
  function collide(s,p,b){
    if(!b.alive||s.phaseStep>0||p.evade>0)return;
    const dx=b.x-p.x,dy=b.y-p.y,rr=p.r+b.r;
    if(dx*dx+dy*dy>rr*rr)return;
    const d=Math.hypot(dx,dy)||1,nx=dx/d,ny=dy/d,v=p.vx*nx+p.vy*ny;
    if(b.k===9){
      const dest=s.lots.find(q=>q.k===9&&q!==b);
      if(!dest||p.portal>0||speed(p)<100)return;
      fx(s,'port',p,65,'#e878ff');p.x=dest.x;p.y=dest.y;p.portal=.38;fx(s,'port',p,65,'#e878ff');return;
    }
    if(!b.solid&&speed(p)>95){
      wreck(s,b,!s.hazard);
      if(p.side===s.side&&(s.ghost>0||s.pierces>0||p.id===3&&p.r>45)){
        if(s.ghost<=0&&s.pierces>0)s.pierces--;return;
      }
      const cut=b.k===7?.27:b.k===11?.35:.79;
      p.vx=p.vx*cut-nx*Math.max(v,0)*.24;p.vy=p.vy*cut-ny*Math.max(v,0)*.24;
      return;
    }
    p.x-=nx*(rr-d+.2);p.y-=ny*(rr-d+.2);
    if(v<=0)return;
    p.vx-=nx*v*1.95;p.vy-=ny*v*1.95;
    if(b.solid&&v>85){
      b.hit=.27;impact(s);s.bumps++;if(p===s.people[s.active])s.bank=.36;
      steer(p,Math.atan2(p.vy,p.vx)+(b.k===10?.33:0),Math.min(1500,speed(p)*1.16+360));
      fx(s,'wall',b,v,b.k===8?'#37f7ff':'#ffad21');
    }
  }
  function contact(s,a,b){
    const dx=b.x-a.x,dy=b.y-a.y,r=a.r+b.r;
    if(dx*dx+dy*dy>=r*r)return;
    const d=Math.hypot(dx,dy),nx=d?dx/d:1,ny=d?dy/d:0;
    const ma=a.mass*a.r/a.base,mb=b.mass*b.r/b.base;
    const t=(r-d+.2)/(ma+mb);
    a.x-=nx*mb*t;a.y-=ny*mb*t;b.x+=nx*ma*t;b.y+=ny*ma*t;
    const approach=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
    if(approach<=0)return;
    const impulse=approach*1.93/(ma+mb);
    a.vx-=nx*impulse*mb;a.vy-=ny*impulse*mb;b.vx+=nx*impulse*ma;b.vy+=ny*impulse*ma;
    if(approach<115||a.side===b.side||s.hazard)return;
    const p=a.side===s.side?a:b,q=p===a?b:a;
    if(q.cool>0)return;
    const damage=clamp(approach/38+7,10,48)*(1+perk(s,0)*.10)+(s.hits===0?perk(s,6)*6:0)+Math.min(5,s.bumps)*perk(s,10)*2;
    hurt(s,q,damage);heal(s,perk(s,9)*3);
    if(s.side&&stat(s,11))hurt(s,p,damage*.06*stat(s,11),true);
    q.cool=.19;
    if(s.ghost>0){p.vx+=Math.sign(q.x-p.x)*Math.abs(nx)*1150;p.vy+=Math.sign(q.y-p.y)*Math.abs(ny)*1150}
  }
  function disaster(s){
    s.hazard={time:0,type:s.track.risk,seen:new Set()};s.warning=false;
    const k=s.hazard.type;fx(s,'danger',{x:640,y:s.lane},k);
    if(k===3){
      boom(s,s.tell,133,17,'#ff5315',true);
      scar(s,'fire',s.tell,70,5.3,-1);
    }
    if(k===1)s.terrain=s.terrain.filter(z=>z.kind!=='fire');
    if(k===2){
      for(let i=0;i<3;i++)scar(s,'rift',{x:340+i*300,y:i===1?s.lane:716-s.lane},54,7.2,-1);
      for(const p of s.people)if(p.hp>0)steer(p,Math.sin(p.x+p.y)*Math.PI,525);
      for(const b of s.lots)if(b.alive&&!b.solid&&(Math.round(b.x+b.y)+s.turn)%4===0)wreck(s,b,false);
    }
  }
  function sweep(s){
    const h=s.hazard;h.time+=step;
    if(h.type>1||h.derailed)return;
    const rail=h.type===0;
    h.x=rail?h.time*1940-100:1440-h.time*1800;
    if(rail){
      const stop=s.terrain.find(z=>z.kind!=='fire'&&Math.abs(h.x-z.x)<54&&Math.abs(z.y-s.lane)<z.r+43);
      if(stop){
        h.derailed=true;stop.life=0;
        fx(s,'derby',stop,s.people[s.active].id,'#ffb425');
        boom(s,stop,172,19,'#ffda3b',true);
        for(const dx of [-92,92])scar(s,'fire',{x:stop.x+dx,y:s.lane},66,5.6,-1);
        return;
      }
    }
    for(const obj of [...s.people,...s.lots]){
      if(h.seen.has(obj)||obj.hp===0||obj.solid||obj.alive===false||Math.abs(obj.x-h.x)>63)continue;
      if(rail&&Math.abs(obj.y-s.lane)>67)continue;
      h.seen.add(obj);
      if(obj.r&&obj.max){if(obj.evade>0)continue;obj.vx=rail?957:-685;obj.vy=rail?0:Math.sin(obj.y)*240;if(rail)hurt(s,obj,14,true)}
      else if(rail||obj.k===5)wreck(s,obj,false);
    }
  }
  function done(s){
    const left=s.people.some(p=>!p.side&&p.hp>0),right=s.people.some(p=>p.side&&p.hp>0);
    if(s.solo){
      const clear=s.rings?s.gate===s.rings.length:!s.lots.some(b=>b.alive&&(s.mode===4?b.k===11:!b.solid));
      if(clear||s.ammo<=0){s.won=clear;s.phase='result';return}
    }else if(!left||!right||s.turn>=29){
      const life=n=>s.people.reduce((a,p)=>a+(p.side===n?p.hp/p.max:0),0);
      s.won=left&&(!right||life(0)>=life(1));s.phase='result';return;
    }
    heal(s,perk(s,19)*4);s.turn++;
    if(!s.solo)s.side=1-s.side;
    prepare(s);
  }
  function relay(s){
    const p=s.people[0],target=s.rings[s.gate];
    if(!target||gap(p,target)>48)return;
    s.gate++;s.boost=1;impact(s);
    const final=s.gate===s.rings.length;
    s.score+=1000+200*s.gate;
    fx(s,'ring',target,s.gate,final?'#fff144':'#3cffe8',final?1:0);
    if(final){
      s.score+=1000*s.ammo;s.finishAt=s.flight+.38;
      p.vx=p.vy=0;s.bolts=[];s.mines=[];
    }
  }
  function tick(s){
    if(s.phase!=='flight')return;
    s.flight+=step;s.time+=step;s.ghost-=step;s.ice-=step;
    s.bank=Math.max(0,s.bank-step);s.hot=Math.max(0,s.hot-step);s.phaseStep=Math.max(0,s.phaseStep-step);
    if(s.finishAt){if(s.flight>=s.finishAt)done(s);return}
    s.chainTime=Math.max(0,s.chainTime-step);
    if(!s.chainTime)s.chain=0;
    s.awake=Math.max(0,s.awake-step);
    if(s.terrain.length)fields(s);
    if(s.react&&s.mode===2){
      const target=nearest(s,s.people[s.active]);
      s.defender=s.people.indexOf(target);s.clutch=!!target&&criticalLife(target);
      if(!target)s.react=0;
    }
    for(const p of s.people){
      p.guard=Math.max(0,p.guard-step);p.counter=Math.max(0,p.counter-step);p.evade=Math.max(0,p.evade-step);
    }
    for(const b of s.lots)b.hit=Math.max(0,b.hit-step);
    projectiles(s);
    if(s.hazard)sweep(s);
    let moving=false;
    for(let p of s.people){
      p.hurt=Math.max(0,p.hurt-step);p.cool-=step;p.portal-=step;
      if(!p.hp)continue;
      const v=speed(p),smooth=p.side===s.side?perk(s,12):0;
      const rate=(p.evade>0?3.7:s.ice>0?.31:1)/(1+.08*smooth);
      const scale=clamp((Math.min(2150,v)*(1-step*.74*rate)-step*146*rate)/(v||1),0,1);
      p.vx*=scale;p.vy*=scale;
      p.x+=p.vx*step;p.y+=p.vy*step;
      if(Math.abs(p.vx)>30)p.face=Math.sign(p.vx);
      walls(s,p);
      for(const b of s.lots)collide(s,p,b);
      walls(s,p);
      if(speed(p)>35)moving=true;
    }
    for(let i=0;i<s.people.length;i++)for(let j=i+1;j<s.people.length;j++){
      const a=s.people[i],b=s.people[j];if(a.hp&&b.hp&&a.evade<=0&&b.evade<=0)contact(s,a,b);
    }
    if(s.rings){relay(s);if(s.finishAt)return}
    if(s.hazard){if(s.hazard.time>1.18)done(s);return}
    const active=moving||s.bolts.length||s.mines.length||s.magnet>0||s.sonic>0;
    if(!active&&s.flight>.45&&s.chainTime<=0)s.phaseTime+=step;else s.phaseTime=0;
    if(s.phaseTime>.29||s.flight>4.6){
      if(s.warning&&s.people.some(p=>p.side===0&&p.hp)&&s.people.some(p=>p.side===1&&p.hp))disaster(s);
      else done(s);
    }
  }
  function trial(s,a,power){
    const clone={...s,dry:true,meter:[...s.meter],stored:[...s.stored],terrain:s.terrain.map(x=>({...x})),people:s.people.map(q=>({...q})),lots:s.lots.map(q=>({...q})),bolts:[],mines:[]};
    shoot(clone,a,power);
    return clone;
  }
  function guide(s,a,power){
    const copy=trial(s,a,power),p=copy.people[s.active],dots=[];
    const N=(s.rings?78:s.level===2?32:48)+11*perk(s,18);
    for(let i=0;i<N;i++){
      tick(copy);if(i%2===0)dots.push([p.x,p.y]);if(copy.hits||copy.phase!=='flight')break;
    }
    return dots;
  }
  function plan(s){
    const rand=random(s.seed+s.turn*937),base=aim(s);
    let best=-Infinity,angle=base;
    const candidates=[11,20,34][s.level];
    for(let i=0;i<candidates;i++){
      const a=base+(i===0?0:i%3?(rand()-.5)*.94:rand()*Math.PI*2);
      const sim=trial(s,a,.95);
      for(let f=0;f<125&&sim.phase==='flight'&&!sim.hazard;f++)tick(sim);
      const p=sim.people[s.active],t=sim.people.find(b=>b.side!==s.side&&b.hp>0);
      const damage=sim.people.reduce((v,b,j)=>v+(s.people[j].hp-b.hp)*(s.side===b.side?-1:1),0);
      const score=damage*4+sim.wrecks*4-(t?gap(p,t)*.044:0)+rand()*(s.level===0?42:9);
      if(score>best){best=score;angle=a}
    }
    return angle+(rand()-.5)*[.19,.065,.015][s.level];
  }
  return {routes,fusions,setup,aim,shoot,tick,act,guide,plan,box,step,speed,gap,squad,nearest};
})();
