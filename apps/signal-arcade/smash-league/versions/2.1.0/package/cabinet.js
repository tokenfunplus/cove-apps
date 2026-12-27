"use strict";
// Career records and a seedable system of augment schools. A run never borrows another run's powers.
const Circuit=(()=>{
  const venues=[0,2,4,6,0,1, 8,10,7,6,9,3, 12,14,5,11,13,15];
  const divisions=['District league|地区联赛|地区リーグ','World league|世界联赛|世界リーグ','Crown league|冠军联赛|王者リーグ'];
  const schools=[
    ['Ember|烈焰|炎','Ignite your trail|留下燃烧轨迹|炎の軌跡','#ff6741'],
    ['Arc|雷电|雷','Strike with lightning|追击落雷|落雷で追撃','#ffe81b'],
    ['Echo|分裂|分裂','Launch a clone|发射分身|分身を発射','#8dff69'],
    ['Aegis|反击|反撃','Reactive armor|反击装甲|反撃の装甲','#4de6ff'],
    ['Void|重力|重力','Pull nearby targets|吸引附近目标|近くの敵を吸引','#c294ff'],
    ['Fury|狂战|狂戦','Power up at low HP|残血爆发|瀕死で強化','#ff4576'],
    ['Ruin|拆迁|解体','Explosive debris|爆破碎片|破片が爆発','#ffb44a'],
    ['Swarm|召唤|召喚','Call homing drones|追踪无人机|追尾ドローン','#76ffea']
  ];
  const grades=['Rare|稀有|レア','Epic|史诗|エピック','Legend|传说|伝説','Cursed|诅咒|呪い'];
  const gear=[
    ['Street gloves|街头拳套|街のグローブ','Impact +20%|冲击伤害 +20%|衝突 +20%',0,0],
    ['Boiler vest|锅炉胸甲|鉄の胸当て','Start with 18 shield|开场护盾 18|初期シールド18',13,28],
    ['Twin jets|双喷背包|二連ジェット','Two extra boosts|额外冲刺 2 次|追加加速2回',16,44],
    ['Fox mask|狐面|狐面','Two extra specials|额外技能 2 次|追加必殺技2回',17,62],
    ['Road spikes|破城钉|突破スパイク','Pierce two buildings|穿过两栋建筑|建物を2つ貫通',4,39],
    ['Vampire belt|夜行腰带|吸血ベルト','6 HP on contact|撞击回复 6 HP|命中でHP6回復',9,52]
  ];
  const lessons=[['Power|力量|パワー',0],['Armor|体魄|体力',2],['Speed|速度|スピード',1]];
  const names=['Fight|比赛|試合','Gym|训练|特訓','Gear|装备|装備','Contracts|签约|契約','Evolutions|进化|進化'];
  function fresh(id){
    return {hero:id,signed:1<<id,step:0,gold:36,fans:0,gear:0,owned:1,train:[0,0,0],build:Array(8).fill(0),scars:0,
      rivals:Array(15).fill(0),season:1,combo:0,crowns:0,revenge:null,press:null,offer:null,losses:0,wins:0,score:0,stance:0,runner:false};
  }
  function card(seed,stage,wave,k,redraw){
    const rng=League.random((seed+1)*31+stage*281+wave*7189+(k+1)*739+redraw*93747);
    rng();const school=Math.floor(rng()*8),r=rng();
    const grade=r<.13?3:r<.23?2:r<.53?1:0;
    return {school,grade,power:[1,2,3,3][grade],loss:grade===3?14:0}
  }
  function add(build,offer){
    const stacks=Array.from({length:8},(_,i)=>build?.[i]||0);
    stacks[offer.school]=Math.min(3,stacks[offer.school]+offer.power);return stacks
  }
  const fused=stacks=>Arena.fusions.filter(f=>f.need.every(k=>stacks[k]>0));
  const preview=(stacks,pick)=>fused(add(stacks,pick)).find(f=>f.need.includes(pick.school)&&!(stacks?.[pick.school]));
  const tier=c=>Math.min(2,Math.floor(c.step/6));
  function deals(c){
    const r=League.random(c.step*9987+c.season*8827);
    const a=Array.from({length:8},(_,i)=>i).filter(i=>c.build[i]<3),out=[];
    for(let j=0;j<3&&a.length;j++){
      const school=a.splice(Math.floor(r()*a.length),1)[0];
      const g=(j===2?(c.step%2?3:2):j);
      out.push({school,grade:g,power:[1,2,3,3][g],loss:g===3?14:0});
    }
    return out;
  }
  const sponsorNames=['Perfect boost|完美冲刺|ジャスト加速','Parry a hit|弹反一次|攻撃を弾く','Secret finisher|隐藏终结技|隠し技','Awaken|完成觉醒|覚醒','Chain 5|五连击|5コンボ','Store a hit|蓄力反击|反撃を蓄積'];
  function sponsor(c,rematch=false){
    if(c.fans<30)return null;
    const n=(c.step+c.season-1+(rematch?3:0))%6;
    return {n,prize:c.fans>=200?26:c.fans>=100?18:12}
  }
  function goal(s,e){
    if(!s.sponsor||s.paid)return false;
    const n=s.sponsor.n,defense=n===1||n===5;
    if(!!s.side!==defense)return false;
    const success=n===4?s.streak>=5:n===5?['counter','clutch'].includes(e.kind):e.kind===['perfect','parry','secret','awaken'][n];
    if(success)s.paid=true;
    return success
  }
  function options(c,rematch){
    const stage=rematch?c.revenge.stage:venues[c.step%18],cards=[];
    lessons.forEach(([,k],i)=>cards[k]=c.train[i]);
    const [, ,slot]=gear[c.gear];cards[slot]=(cards[slot]||0)+2;
    const world=globalThis.RoarWorld?.read()||{};
    if(world.rescue)cards[19]=1;
    return {mode:0,career:true,rematch,sponsor:sponsor(c,rematch),hero:c.hero,stage,seed:Math.floor(Math.random()*990000),level:Math.min(2,tier(c)+(c.stance===2?1:0)),cards,
      build:[...c.build],scars:c.scars,score:0,headStart:c.stance===1?24:0,grudge:Math.min(3,Math.max(0,c.rivals[League.tracks[stage].foe]))}
  }
  function settle(c,s,opt){
    const id=s.track.foe,prev=c.rivals[id],before=c.step,rematch=opt.rematch;
    const gain=s.won?(rematch?32:26+12*tier(c))+(c.stance===2?20:0):c.losses===0?8:3;
    const extra=s.won&&s.paid&&opt.sponsor?opt.sponsor.prize:0;
    c.score+=s.score;c.gold+=gain+extra;c.combo=Math.max(s.best,c.combo);
    c.rivals[id]+=s.won?1:-1;c.stance=0;
    if(s.won){
      c.wins++;c.fans+=12+Math.min(25,s.best);c.losses=0;
      if(!rematch){
        c.step++;
        if(c.step%6===0){c.crowns++;c.signed|=1<<[14,12,13][c.step/6-1]}
        if(c.step%3===2)c.revenge={stage:s.stage,id};
      }
    }else c.losses++;
    if(rematch)c.revenge=null;
    c.press={id,win:!!s.won,prev,rematch,stage:s.stage,gain:gain+extra,extra,before};
    if(s.won&&s.boss)globalThis.RoarWorld?.earn({injured:id});
    if(c.crowns)globalThis.RoarWorld?.earn({cups:Math.min(3,c.crowns)});
  }
  function answer(c,choice){
    if(!c.press)return;
    const p=c.press;
    if(choice===0){c.stance=1;c.fans+=8}
    else if(choice===1){c.stance=2;c.fans+=25}
    else {c.gold+=10;c.scars=Math.max(0,c.scars-14)}
    c.press=null;
    if(p.win&&!p.rematch&&c.step<18){const picks=deals(c);c.offer=picks.length?picks:null}
  }
  function invest(c,type,i){
    if(c.press||c.offer)return false;
    if(type==='train'&&lessons[i]){
      const cost=14+c.train[i]*12;
      if(c.train[i]>=3||c.gold<cost)return false;
      c.gold-=cost;c.train[i]++;return true;
    }
    if(type==='gear'&&gear[i]){
      const cost=(c.owned&(1<<i))?0:gear[i][3];
      if(c.gold<cost)return false;
      c.gold-=cost;c.owned|=1<<i;c.gear=i;return true;
    }
    if(type==='sign'&&Number.isInteger(i)&&i>=0&&i<15){
      const cost=(c.signed&(1<<i))?0:i>=12?Infinity:25;
      if(c.gold<cost)return false;
      c.gold-=cost;c.signed|=1<<i;c.hero=i;return true;
    }
    return false
  }
  return {sponsorNames,sponsor,goal,fresh,venues,divisions,gear,lessons,names,schools,grades,add,card,preview,fused,tier,deals,options,settle,answer,invest};
})();

const Cabinet=(()=>{
  const {fighters:F,tracks:T,modes:M,clamp,random,daily}=League;
  const lang=()=>/^zh/i.test(navigator.language)?1:/^ja/i.test(navigator.language)?2:0;
  const ui={lang:lang(),scene:'menu',modal:'',resume:'',clock:0,mode:0,route:0,slot:0,team:[0,1,2],rival:5,hero:0,stage:0,level:0,champ:0,focus:'',hover:'',pressed:'',selectTime:0,
    time:0,intro:0,transition:0,music:true,sound:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,
    records:{relay:Array(T.length).fill(0),best:Array(M.length).fill(0),games:0,blocks:0,max:0,cups:0,daily:0,wins:0,stars:Array(16).fill(0),run:null,medals:0},palette:0,
    fx:[],trail:[],saveError:false,buttons:[],help:0,toast:'',toastAt:-10,turn:0,acc:0,pause:false};
  const tr=label=>{const arr=String(label).split('|');return arr[ui.lang]||arr[0]};
  const name=i=>tr(F[i].name);
  const select=()=>ui.mode===1&&ui.slot===1?ui.rival:ui.mode===2?ui.team[ui.slot]:ui.hero;
  const level=()=>['Friendly|休闲|かんたん','Pro|标准|標準','Savage|疯狂|激辛'][ui.level];
  const stage=()=>ui.mode===6?ui.route:ui.mode===4?daily()%16:ui.mode===3?ui.champ*2+1:ui.mode===0?ui.records.run?.stage||0:ui.stage;
  function message(text){ui.toast=text;ui.toastAt=ui.clock;document.querySelector('#live').textContent=tr(text)}
  let put,queue=Promise.resolve();
  async function restore(){
    try{
      let obj;
      if(globalThis.cove){
        await cove.ready;
        await cove.sql.migrate([[{sql:'CREATE TABLE league(id INTEGER PRIMARY KEY, scores TEXT NOT NULL)'}]]);
        const rows=await cove.sql.query('SELECT scores FROM league WHERE id = 1');obj=rows[0]?.scores;
        put=raw=>cove.sql.execute('INSERT INTO league(id,scores) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET scores=excluded.scores',[raw]);
      }else{
        obj=localStorage.getItem('roarcast.league.v1');put=raw=>localStorage.setItem('roarcast.league.v1',raw);
      }
      const saved=JSON.parse(obj||'{}');
      globalThis.RoarWorld?.restore(saved.world);
      if(saved.records&&Array.isArray(saved.records.stars)&&Array.isArray(saved.records.best)){
        Object.assign(ui.records,saved.records);
        // Older installations have six scores and no relay history.
        ui.records.best=M.map((_,i)=>Number(ui.records.best[i])||0);
        ui.records.relay=T.map((_,i)=>clamp(Math.floor(Number(ui.records.relay?.[i]))||0,0,League.relays[i].par+2));
        ui.route=Math.max(0,ui.records.relay.indexOf(0));
        for(const k of ['music','motion','sound'])if(typeof saved[k]==='boolean')ui[k]=saved[k];
        for(const k of ['lang','palette','level','hero'])if(Number.isInteger(saved[k]))ui[k]=clamp(saved[k],0,k==='hero'?11:k==='palette'?League.paletteCount(ui.records.relay)-1:2);
        ui.team=Arena.squad(ui.hero);
      }
    }catch{ui.saveError=true}
    globalThis.RoarWorld?.bind('league',save);
    changeLanguage(ui.lang);
  }
  function save(){
    if(!put)return;
    const {music,sound,motion,records,lang,palette,hero,level}=ui;
    const raw=JSON.stringify({world:globalThis.RoarWorld?.read(),music,sound,motion,records,lang,palette,hero,level});
    queue=queue.then(()=>put(raw)).catch(()=>{ui.saveError=true});
  }
  function changeLanguage(n){
    ui.lang=n%3;document.documentElement.lang=['en','zh-CN','ja'][ui.lang];ui.hover=ui.focus='';
    document.querySelector('canvas').setAttribute('aria-label',tr('Smash League. Arrows to aim, space to shoot, J to use a special.|弹射联赛。方向键瞄准，空格发射，J 放招。|スマッシュリーグ。矢印で狙い、スペースで発射、Jで必殺技。'));
  }
  const slices={click:['foley',.75,.145],wind:['foley',1.56,.175],chime:['foley',2.56,.59],smash:['foley',3.93,1.14],slamfx:['foley',3.22,.6],clang:['foley',5.31,.56],roar:['foley',6,1.49],crowd:['foley',7.68,2.92],
    punch:['hits',0,.22],bang:['hits',2.98,.89],zap:['hits',6,.71]};
  let ctx,master,last={},started=false;
  const buffers={};
  function audio(){
    started=true;
    if(ui.music)Radio.play(ui.scene!=='menu'&&(ui.s?.boss||ui.heat)?'clutch':'league');
    if(!ui.sound||!window.AudioContext)return;
    if(ctx){if(ctx.state==='suspended')ctx.resume().catch(()=>{});return}
    ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
    for(let [k,src] of Object.entries(Sounds)){
      const bytes=Uint8Array.from(atob(src),c=>c.charCodeAt(0));
      ctx.decodeAudioData(bytes.buffer).then(b=>buffers[k]=b).catch(()=>{});
    }
  }
  function sound(k,vol=.55,rate=1,x=640){
    const [id,start=0,len]=slices[k]||[k];
    if(!ctx||!ui.sound||!buffers[id]||ctx.currentTime<(last[k]??-2)+.064)return;
    const src=ctx.createBufferSource(),gain=ctx.createGain(),t=ctx.currentTime;
    last[k]=t;src.buffer=buffers[id];src.playbackRate.value=rate;
    const seconds=(len||src.buffer.duration)/rate;
    gain.gain.setValueAtTime(vol,t);gain.gain.setValueAtTime(vol,t+seconds*.82);gain.gain.linearRampToValueAtTime(0,t+seconds);
    src.connect(gain);
    if(ctx.createStereoPanner){const pan=ctx.createStereoPanner();pan.pan.value=clamp((x-640)/830,-.8,.8);gain.connect(pan).connect(master)}else gain.connect(master);
    src.start(t,start);src.stop(t+seconds+.01);
  }
  function volume(){
    if(ui.music&&!document.hidden&&started)Radio.play(ui.scene!=='menu'&&(ui.s?.boss||ui.heat)?'clutch':'league');else Radio.stop();
    if(master)master.gain.setTargetAtTime(ui.sound&&!document.hidden?1:0,ctx.currentTime,.014);
  }
  function homePro(reset=false){
    const c=ui.records.pro??=Circuit.fresh(ui.hero);
    if(globalThis.RoarWorld?.read().rescue)c.signed|=1<<5;
    ui.career=true;ui.mode=0;ui.heat=false;ui.modal=ui.resume=ui.focus=ui.hover='';ui.scene='club';
    ui.s=null;ui.fx=[];ui.rip=null;ui.page=0;ui.peek=c.hero;ui.entry=ui.clock;
    if(reset&&c.step>=18&&!c.press){
      Object.assign(c,{season:c.season+1,step:0,score:0,scars:0,build:Array(8).fill(0),revenge:null,stance:0})
    }
    Booth.stop();volume();save()
  }
  function careerAction(id){
    const c=ui.records.pro;
    if(id==='career'){homePro();return}
    if(id==='home'){ui.career=false;menu();return}
    if(id==='newseason'){homePro(true);return}
    if(!c||ui.scene!=='club')return;
    const key=id.replace(/[0-9]/g,''),i=Number(id.slice(key.length));
    if(key==='protab'){ui.page=i;ui.entry=ui.clock;return}
    if(key==='reply'){Circuit.answer(c,i);ui.entry=ui.clock}
    if(key==='fight'||key==='rematch'){
      if(c.press||c.offer||key==='fight'&&c.step>=18||key==='rematch'&&!c.revenge)return;
      const o=Circuit.options(c,key==='rematch');
      ui.page=0;start(o);return;
    }
    if(key==='pick'&&c.offer?.[i]){
      const o=c.offer[i],f=Circuit.preview(c.build,o);
      c.build=Circuit.add(c.build,o);c.scars+=o.loss;c.offer=null;ui.entry=ui.clock;
      sound('chime',.6,f?1.4:.92);
      message(f?tr('Fusion|进化|融合')+' · '+tr(f.name):Circuit.schools[o.school][0])
    }
    if(['train','sign','gear'].includes(key)){
      if(Circuit.invest(c,key,i)){sound('chime',.46,1.15);ui.entry=ui.clock}
      else message(i>=12?'Win a division to recruit this champion|赢得联赛冠军后签约|リーグ制覇で解放':'Not enough coins or already maxed|金币不足或已满级|コイン不足または最大レベル')
    }
    save()
  }
  function act(cmd,dir){
    if(!ui.s||ui.scene!=='match'||ui.modal||ui.intro>0)return false;
    const s=ui.s,defense=['guard','evade','counter'].includes(cmd);
    if(defense?(human()&&ui.mode!==1):!human())return false;
    if(cmd==='skill'&&s.chain>0)cmd='chain';
    const hit=Arena.act(s,cmd,dir);
    if(hit&&defense){sound('clang',.28,1.45);ui.guardAt=ui.clock}
    if(!hit&&cmd==='evade'&&s.react)message('Need 20 energy|需要 20 能量|エネルギー20が必要');
    if(!hit&&cmd==='awaken'&&!s.rings)message('Awakening needs 100 energy|满 100 能量即可觉醒|エネルギー100で覚醒');
    return hit
  }
  function banner(e,script,large){
    ui.rip={id:e.v,right:ui.s.people[ui.s.active].x<640,other:e.extra,text:script,start:ui.clock,dur:large?.84:.56,kind:e.kind};
    if(large&&ui.motion){ui.slow=Math.max(ui.slow,.5);ui.freeze=.06}
    ui.callout=null;Booth.say(script)
  }

  function draft(){
    const r=random(ui.s.seed+ui.s.stage*661+ui.s.wave*591+ui.redraw*237),arr=[];
    for(let i=0;i<20;i++)if((ui.s.cards[i]||0)<3&&(ui.mode!==5||[1,3,4,7,8,12,14,16,17,18].includes(i)))arr.push(i);
    if(!arr.length){upgrade(-1);return}
    for(let i=arr.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
    ui.choices=arr.slice(0,3);ui.entry=ui.clock;ui.scene='draft';ui.hover=ui.focus='';
  }
  function start(variant={}){
    const run=ui.mode===0&&!variant.career?ui.records.run:null;
    const hero=ui.mode===2?ui.team[0]:ui.hero;
    const opt={mode:ui.mode,stage:stage(),hero,level:ui.level,squad:[...ui.team],rival:ui.mode===1?ui.rival:(hero+7)%12,
      seed:ui.mode===4?daily():Math.floor(Math.random()*999999),cards:run?.cards||[],score:run?.score||0,build:run?.build||[],scars:run?.scars||0,...variant};
    ui.career=!!opt.career;ui.rip=null;ui.heat=false;ui.cheer=false;
    if(ui.mode===0&&!ui.career){ui.records.run={build:[...opt.build],scars:opt.scars,stage:opt.stage,cards:[...opt.cards],score:opt.score};save()}
    ui.unlocked=0;ui.callout=null;ui.options=opt;ui.s=Arena.setup(opt);
    const lead=ui.s.people[0];lead.hp=lead.max=Math.max(42,lead.max-(opt.scars||0));
    if(ui.career){
      ui.s.sponsor=opt.sponsor;ui.s.meter[0]+=opt.headStart;ui.s.people[1].shield+=opt.grudge*6;
      const rescued=globalThis.RoarWorld?.read().rescue;
      if(rescued)lead.shield+=8;
    }
    ui.scene='match';ui.intro=ui.s.boss?2.55:1.6;
    ui.modal=ui.hover=ui.focus='';ui.fx=[];ui.trail=[];ui.frames=[];ui.highlight=null;ui.recStamp=0;ui.redraw=0;
    ui.kick=ui.freeze=ui.slow=ui.bullet=ui.acc=0;ui.frameAt=0;ui.resultAt=0;ui.time=0;
    ready();volume();Booth.say(ui.s.boss?'Here comes the boss!|首领登场！|ボスが現れた！':'Welcome to Smash League!|欢迎来到弹射联赛！|スマッシュリーグ開幕！');sound('crowd',.45);sound(ui.s.boss?'roar':'clang',.66);
  }
  const human=()=>!ui.s.side||ui.mode===1;
  function ready(){
    const s=ui.s;ui.aim=human()?Arena.aim(s):Arena.plan(s);ui.botAt=human()?0:.8;ui.botDef=false;ui.botChain=0;ui.hintAt=0;
    ui.power=.89;ui.drag=null;ui.brace=false;ui.botMove=false;ui.turn=s.turn;ui.nextTime=.38;ui.turnAt=ui.clock;
    ui.bullet=0;ui.guide=null;ui.trail=[];ui.hover=ui.focus='';
    document.querySelector('#live').textContent=name(s.people[s.active].id)+' '+tr(human()?'Your shot|轮到你|あなたの番':'Thinking|对手瞄准|相手の番');
  }
  function fire(){
    if(ui.modal||ui.scene!=='match'||ui.intro>0||ui.s.phase!=='ready')return;
    const s=ui.s;
    ui.frames=[];ui.trail=[];ui.frameAt=0;ui.recStamp=0;ui.guide=null;ui.kick=.38;
    Arena.shoot(s,ui.aim,ui.power);ui.drag=null;ui.brace=false;
  }
  function end(){
    const r=ui.records,s=ui.s;
    ui.scene='result';ui.focus=ui.hover='';ui.resultAt=ui.clock;
    r.games++;r.max=Math.max(r.max,s.best);r.blocks+=s.wrecks;
    r.best[ui.mode]=Math.max(r.best[ui.mode],s.score);
    if(ui.career)Circuit.settle(r.pro,s,ui.options);
    if(s.won){
      r.wins++;
      if(!ui.career&&s.boss)globalThis.RoarWorld?.earn({injured:s.track.foe});
      if(!ui.career&&s.mode===0&&s.stage===15)globalThis.RoarWorld?.earn({cups:1});
      if(s.mode===4)r.daily=s.seed;
      if(s.mode===6){
        const old=League.paletteCount(r.relay);
        r.relay[s.stage]=Math.min(r.relay[s.stage]||Infinity,s.turn+1);
        if(League.paletteCount(r.relay)>old)ui.unlocked=old;
      }
      if(s.mode===0&&!ui.career){
        r.stars[s.stage]=Math.max(r.stars[s.stage],1+(s.people[0].hp>=s.people[0].max*.43)+(s.turn<7));
        if(s.stage===15){r.cups++;r.run=null}
        else r.run={build:[...s.build],scars:ui.options.scars,stage:s.stage+1,cards:[...s.cards],score:s.score,pending:true,seed:s.seed};
      }
      if(s.mode===3)r.medals|=1<<Math.floor(s.stage/2);
    }
    ui.resultWin=s.won||s.mode===1||s.mode===5;
    if(s.mode!==1&&s.won)Booth.say('That’s a victory!|拿下这一场！|勝利だ！');
    sound(ui.resultWin?'crowd':'slamfx',.6);sound(ui.resultWin?'chime':'roar',.5);
    save();
  }
  function next(){
    const s=ui.s;
    if(ui.career){homePro();return}
    if(s.won&&s.mode===6){
      ui.route=(s.stage+1)%T.length;
      if(ui.route===0)menu();else start();
    }
    else if(s.won&&(s.mode===0&&s.stage<15||s.mode===5)&&s.cards.reduce((a,b)=>a+(b||0),0)<60)draft();
    else if(s.won&&s.mode===0)menu();
    else if(s.won&&s.mode===5)upgrade(-1);
    else start(ui.mode===5?{}:ui.options);
  }
  function upgrade(k){
    const s=ui.s,cards=[...s.cards];
    if(k>=0)cards[k]=(cards[k]||0)+1;
    const item=k<0?null:Circuit.card(s.seed,s.stage,s.wave,k,ui.redraw);
    const build=item?Circuit.add(s.build,item):s.build,scars=(ui.options?.scars??ui.records.run?.scars??0)+(item?.loss||0);
    if(s.mode===0)start({stage:s.stage+1,cards,score:s.score,build,scars});
    else start({build,scars,stage:(s.stage+3)%16,score:s.score+500,cards,wave:s.wave+1,ammo:Math.min(9,s.ammo+Math.max(1,4-Math.floor((s.wave+1)/3)))});
  }
  function menu(){
    if(ui.career){homePro();return}
    ui.resume='';ui.heat=false;Booth.stop();ui.scene='menu';ui.slot=0;ui.modal=ui.hover=ui.focus='';ui.fx=[];ui.s=null;ui.trail=[];ui.drag=null;ui.intro=0;
    volume();save();
  }
  function record(s){
    if(s.time<ui.frameAt)return;
    ui.frameAt=s.time+1/32;
    const frame={...s,terrain:s.terrain.map(e=>({...e})),meter:[...s.meter],stored:[...s.stored],people:s.people.map(x=>({...x})),lots:s.lots.map(x=>({...x})),mines:s.mines.map(x=>({...x})),bolts:s.bolts.map(x=>({...x})),
      hazard:s.hazard?{...s.hazard}:null,events:[],visual:ui.fx.filter(e=>ui.time-e.at<.68),trail:ui.trail.slice(),stamp:ui.time};
    ui.frames.push(frame);
    if(ui.frames.length>195)ui.frames.shift();
    const merit=s.streak+3*s.hits+4*(s.gate||0)+(s.people.some(p=>!p.hp&&p.side!==s.side)?14:0);
    ui.recStamp=Math.max(ui.recStamp,merit);
  }
  function shout(script,id){
    ui.callout={text:script,id,until:ui.time+1.13,right:ui.s.people[ui.s.active].x<640};
    Booth.say(script)
  }
  function events(){
    const s=ui.s;
    for(const e of s.events.splice(0)){
      e.at=ui.time;ui.fx.push(e);
      if(Circuit.goal(s,e)){
        sound('crowd',.44);sound('chime',.45,1.4);
        message(tr('Sponsor goal! Win for|赞助目标达成！获胜再得|スポンサー目標達成！勝利で')+' +'+s.sponsor.prize)
      }
      const play=(id,v,r)=>sound(id,v,r,e.x);
      switch(e.kind){
        case 'chain':case 'secret':
          banner(e,Arena.routes[e.v][e.kind==='secret'?2:e.extra===3?1:0],e.extra===3);
          play('zap',.52,1.3);play('punch',.61,e.extra===3?.83:1.23);break;
        case 'rage':case 'awaken':case 'team':
          banner(e,e.kind==='rage'?'PHASE II|第二形态|第2形態':e.kind==='team'?'DOUBLE RUSH|双人合击|ダブルラッシュ':'AWAKENING|觉醒！|覚醒！',true);
          play('crowd',.58,1.06);play('roar',.6,.83);play('bang',.46,1.12);break;
        case 'clutch':case 'parry':case 'evade':case 'counter':case 'surge':
          play('chime',.63,1.34);play('clang',.49,.86);
          if(e.kind==='parry'||e.kind==='clutch'){play('crowd',.42,1.32);if(ui.motion)ui.slow=.29}break;
        case 'fusion':play('zap',.37,.82);break;
        case 'collapse':case 'ringout':case 'derby':
          play('smash',.52,.74);play('bang',.48,.64);ui.kick=.8;break;
        case 'ring':
          play('chime',.52,1+e.v*.09);play('zap',.4,1.3);
          if(e.extra)play('crowd',.48,1);else ui.bullet=.49;
          break;
        case 'phase':play('wind',.8,.9);play('chime',.34,.71);break;
        case 'perfect':play('zap',.58,1.56);play('crowd',.27,1.26);break;
        case 'fire':play('wind',.9,1.15);play('zap',.45,1.24);break;
        case 'wall':play('clang',.33,1.35);break;
        case 'break':play('smash',.35,1.18+Math.random()*.28);play('punch',.5,1.12);ui.kick=.38;break;
        case 'boom':play('bang',.66,.92);ui.kick=.68;break;
        case 'hit':play('punch',.81,1.05);play('slamfx',.61,.88);ui.kick=.72;if(e.v>20&&ui.motion)ui.freeze=.042;break;
        case 'ko':if(!Booth.on())play('ko',.8,1);else Booth.say('Knockout!|击倒！|ノックアウト！');ui.kick=1;if(ui.motion)ui.slow=.45;break;
        case 'special':shout(Booth.shouts[e.v],e.v);if(!Booth.on())play('slam',.68,1.07);play('zap',.61,.88);ui.kick=.7;if(ui.motion)ui.slow=.3;break;
        case 'danger':play('roar',.38,.75);break;
        case 'heal':case 'guard':case 'port':play('chime',.5,1.18);break;
      }
    }
    if(!ui.heat&&!s.solo&&s.people.some(p=>p.hp>0&&p.hp<=p.max*.32)){ui.heat=true;volume()}
    if(!s.rings&&s.streak>=7&&!ui.cheer){
      ui.cheer=true;
      if(!Booth.on())sound('combo',.65);
      if(!ui.callout||ui.callout.until<ui.time)shout('The crowd goes wild!|全场沸腾了！|会場は大熱狂！',s.people[s.active].id);
      sound('crowd',.42)
    }
    if(s.streak===0)ui.cheer=false;
    ui.fx=ui.fx.filter(e=>ui.time-e.at<1).slice(-65);
  }
  function update(dt){
    ui.clock+=dt;
    if(ui.modal||globalThis.RoarWorld?.active)return;
    if(ui.scene==='replay'){
      ui.playhead+=dt*21;
      if(ui.playhead>=ui.highlight.frames.length){ui.playhead=0;ui.scene='result';ui.focus=''}
      return;
    }
    if(ui.scene!=='match')return;
    if(ui.intro>0){ui.intro-=dt;return}
    ui.freeze-=dt;if(ui.freeze>0)return;
    ui.slow-=dt;ui.bullet-=dt;
    if(ui.bullet>0)dt*=.21;else if(ui.slow>0)dt*=.34;
    ui.time+=dt;ui.kick=Math.max(0,ui.kick-4*dt);
    const s=ui.s;
    if(s.phase==='ready'){
      if(!human()&&(ui.botAt-=dt)<=0)fire();
      return;
    }
    ui.acc+=dt;
    while(ui.acc>=Arena.step&&s.phase==='flight'){
      ui.acc-=Arena.step;
      const p=s.people[s.active];
      if(!human()&&!ui.botMove&&s.flight>(p.id===0||p.id===10?.49:.28)){
        const target=Arena.nearest(s,p);
        if(s.boss||s.level>0||s.turn%4===1)Arena.act(s,'skill');
        if(target&&s.level===2&&Arena.speed(p)<480)Arena.act(s,'boost',Math.atan2(target.y-p.y,target.x-p.x));
        if(s.mode===2&&s.level)Arena.act(s,'team');
        ui.botMove=true;
      }
      // Advanced opponents defend once per shot, instead of reading every input.
      if(human()&&ui.mode!==1&&s.level>0&&s.react&&!ui.botDef&&s.flight>.12&&s.people[s.defender]&&
        (s.seed+s.turn*11)%5<s.level&&Arena.gap(p,s.people[s.defender])<230){
        ui.botDef=true;Arena.act(s,(s.seed+s.turn)%2?'guard':'counter')
      }
      if(!human()&&s.chain>0&&s.chainTime<.64&&ui.botChain<(s.boss?s.level+1:s.level)){
        if(Arena.act(s,'chain'))ui.botChain++;
      }
      if(!human()&&s.meter[1]>=100&&s.flight>.18&&s.level>0)Arena.act(s,'awaken');
      if(!ui.trail.length||s.time-ui.trail.at(-1).stamp>.015){
        ui.trail.push({x:p.x,y:p.y,stamp:s.time});if(ui.trail.length>16)ui.trail.shift();
      }
      Arena.tick(s);events();record(s);
    }
    if(s.phase!=='flight'){
      if(!ui.highlight||ui.recStamp>=ui.highlight.merit)ui.highlight={frames:ui.frames,merit:ui.recStamp};
      if(s.phase==='result')end();else ready();
    }
  }
  return {ui,tr,name,careerAction,homePro,act,select,stage,level,restore,save,changeLanguage,sound,audio,volume,menu,start,next,upgrade,draft,fire,human,message,update};
})();
