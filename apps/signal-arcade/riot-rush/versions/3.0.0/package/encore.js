// The normal route keeps its seven stable stage IDs. The vault opens a side story.
const Encore=(()=>{
  const cathedral={
    name:"Silent Cathedral",scene:"cathedral",floor:.64,rule:"storm",
    waves:[[6,11,9],[8,7,10,8],[11,6,9,7,10],[16]],
    pattern:["shot","blink","bomb","charge","spin","quake"],tip:"Parry the choir"
  };
  const grades=["D","C","B","A","S","SS","SSS"];
  const modes=["Campaign","Survival","Boss rush","Daily run","Silent Cathedral"];
  const relics=[
    ["Undertow",0,"slow"],["Arc caster",3,"shock"],["Rime blade",2,"freeze"],
    ["Eclipse",2,"blind"],["Viper fang",0,"poison"],["Sunforge",1,"burn"],["Bass cannon",3,"shrink"]
  ];
  const finishers=["Rogue wave","Chain storm","Polar star","Black moon","Split fang","Aftershock","Refrain"];
  const trials=[
    "Throw a rival with Breaker Toss.",
    "Flash through two rivals in one cast.",
    "Freeze a rival with Icebreaker.",
    "Land a charged Moon Draw.",
    "Strike from behind with Shadow Strike.",
    "Land a charged Titan Stomp.",
    "Shrink a rival with Sonic Wave."
  ];
  const perks=[
    {title:"Serrated",detail:"Melee inflicts bleed",sprite:2},
    {title:"Ignition",detail:"KOs explode",sprite:5},
    {title:"Leech",detail:"Heal on every 4th hit",sprite:6},
    {title:"Wingman",detail:"Summon a drone",sprite:7}
  ];
  const travel=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*1.7);
  const grade=s=>grades[[6,15,26,42,62,85].filter(t=>s>=t).length];
  function begin(g){
    g.grade="D";
    g.report={style:0,recent:[],hits:0,dodges:0,parries:0,best:0,seconds:0,used:new Set(),
      ended:false,unlock:false,awards:[],drone:0};
    for(const p of g.players){
      p.relic=!g.daily&&g.profile.relic[p.hero];
      p.leech=0;p.castHits=0;p.scored=Object.create(null);
      if(p.relic)p.weapon=relics[p.hero][1];
    }
    if(!g.survival&&!g.daily&&!g.practice&&!g.secret&&!g.gauntlet){
      const rewards=[[0,9,10],[3,11,12],[6,7,8],[0,10,9],[1,5,6],[2,11,12]];
      if(rewards[g.level])g.offers=[...rewards[g.level]];
    }
    // Never offer a passive twice unless the game actually stacks it.
    const allowed=i=>!g.mods[i]||[0,1,2,4].includes(i);
    for(let i=0;i<g.offers.length;i++){
      if(allowed(g.offers[i]))continue;
      g.offers[i]=[9,10,11,12,3,5,7,8,0,1,2,4].find(id=>allowed(id)&&!g.offers.includes(id));
    }
  }
  function points(g,n){
    g.report.style=Rush.clamp(g.report.style+n,0,100);
    g.grade=grade(g.report.style);
  }
  function hit(g,a){
    const {p,e,kind,kill}=a,r=g.report;
    r.best=Math.max(r.best,a.combo);
    if(kind==="special"){
      p.castHits++;
      if((p.hero===0&&!e.boss)||(p.hero===1&&p.castHits>=2)||
        ((p.hero===3||p.hero===5)&&p.castCharge>=12)||
        (p.hero===4&&(p.x-e.x)*e.dir<0))r.used.add(p.hero);
    }
    const melee=!!Rush.strike[kind],weapon=["pulse","bat","ice","hammer"].includes(kind);
    if(melee||weapon||["special","final","counter","burst","parry","reflect"].includes(kind)){
      // Count a crowd strike once for variety, but every contact for gear.
      if(p.scored[kind]!==g.frame){
        p.scored[kind]=g.frame;
        const id=p.seat+"/"+kind;
        const repeats=r.recent.filter(m=>m===id).length;
        points(g,repeats>=2?-1:repeats===1?0:kind==="final"?9:4);
        r.recent.push(id);
        if(r.recent.length>6)r.recent.shift();
      }
      if(g.mods[11]&&++p.leech%4===0&&!p.dead)p.hp=Math.min(p.max,p.hp+4);
      if(g.mods[9]&&melee&&!e.dead){
        if(!e.bleed)e.bleedClock=30;
        e.bleed=120;e.bleeder=p;
      }
      if(weapon&&p.relic&&!e.dead)g.applyStatus(e,relics[p.hero][2],undefined,p);
    }
    if(kill&&g.mods[10]&&kind!=="explosion"){
      g.event("detonate",{x:e.x,y:e.y,type:"bomb"});
      for(const other of g.enemies){
        if(!other.dead&&other!==e&&travel(e,other)<260)g.hurt(other,32,Math.sign(other.x-e.x)||1,10,"explosion",p);
      }
    }
  }
  function tick(g){
    if(g.finish)return;
    g.report.seconds=Math.floor(g.time/60);
    for(const e of g.enemies){
      if(e.dead||!e.bleed)continue;
      e.bleed--;
      if(--e.bleedClock===0){
        e.bleedClock=30;
        g.hurt(e,4,1,0,"bleed",e.bleeder);
      }
    }
    if(g.mods[12]&&++g.report.drone>=100){
      const p=g.players.find(a=>!a.dead),e=g.enemies.find(a=>!a.dead&&!a.transform);
      if(p&&e){
        g.report.drone=0;g.event("arc",{p,e:{x:p.x-p.dir*85,y:p.y-117},mate:e});
        g.hurt(e,18,p.dir,4,"drone",p);
      }
    }
  }
  function record(g){
    const r=g.report;
    if(g.practice||r.ended)return;
    r.ended=true;
    const slot=(g.secret?4:g.survival?1:g.gauntlet?2:g.daily?3:0)*4+(g.hard?2:0)+Number(g.duo);
    for(const p of g.players){
      const list=g.profile.scores[p.hero];
      list[slot]=Math.max(list[slot],g.score);
    }
  }
  function event(g,key,a){
    const r=g.report;
    if(!r)return;
    switch(key){
      case "hit":hit(g,a);break;
      case "special":a.castHits=0;break;
      case "status":{
        const p=a.source;
        if(p?.casting&&a.target.seat==null&&((p.hero===2&&a.key==="freeze")||
          (p.hero===6&&a.key==="shrink")))r.used.add(p.hero);
        break;
      }
      case "ouch":r.hits++;points(g,-8);break;
      case "parry":
        r.parries++;points(g,12);
        if(g.secret)g.progress=Math.min(g.goal[1],r.parries);
        break;
      case "counter":r.dodges++;points(g,8);break;
      case "juggle":case "bounce":case "link":case "shatter":points(g,4);break;
      case "jackpot":
        if(g.vault&&g.vaultLeft===0&&!g.practice&&!g.daily&&!g.profile.secretOpen){
          g.profile.secretOpen=r.unlock=true;g.event("earn");
        }
        break;
      case "clear":
        if(g.practice)break;
        if(g.secret)g.profile.secretClear=true;
        if(!g.daily)for(const id of r.used){
          const n=g.profile.challenges[id];
          if(n<3){
            g.profile.challenges[id]++;
            r.awards.push([id,[finishers[id],relics[id][0],"Prism"][n]]);
          }
        }
        g.score+=grades.indexOf(g.grade)*300;
        break;
      case "lost":case "win":case "upgrade":record(g);break;
    }
  }
  function flourish(g,p){
    if(g.daily||!g.profile.challenges[p.hero])return;
    g.event("flourish",p);
    const type=["slow","shock","freeze","blind","poison","burn","shrink"][p.hero];
    for(const e of g.enemies){
      if(!e.dead&&!e.transform&&travel(p,e)<325){
        g.applyStatus(e,type,undefined,p);
        g.hurt(e,12,Math.sign(e.x-p.x)||p.dir,6,"flourish",p);
      }
    }
  }
  return {cathedral,trials,begin,tick,event,perks,relics,finishers,modes,flourish};
})();
Rush.upgrades.push(...Encore.perks);
