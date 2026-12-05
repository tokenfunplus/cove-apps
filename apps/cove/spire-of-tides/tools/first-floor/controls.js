const ids=sel=>document.getElementById(sel);
const flat=grid.join(''),spawn=flat.indexOf('<'),exit=flat.indexOf('>'),key=flat.indexOf('y'),gate=flat.indexOf('Y'),vault=flat.lastIndexOf('Y'),gem=flat.indexOf('a'),enemy=flat.indexOf('3');
const options=[
 {title:'开西闸，绕过石卫',desc:'消耗铜钥匙，保住全部生命。',targets:[key,gate,exit]},
 {title:'开晶室，再打石卫',desc:'消耗铜钥匙，获得永久攻击 +4。',targets:[key,vault,gem,enemy,exit]},
 {title:'保留钥匙，直接迎战',desc:'把铜钥匙带上二层，留给后面的门。',targets:[key,enemy,exit]}
];
function fresh(){return {grid,pos:spawn,hp:80,atk:16,def:7,keys:0,gone:new Set(),event:'从西南入口出发'};}
function travel(state,to){
 const q=[state.pos],prev=new Map([[state.pos,null]]);
 for(const id of q){if(id===to)break;for(const d of [-13,1,13,-1]){const next=id+d,t=flat[next];
 if(!t||prev.has(next)||t==='#'||(next!==to&&!state.gone.has(next)&&'Y3ay>'.includes(t)))continue;
 prev.set(next,id);q.push(next);}}
 if(!prev.has(to))throw Error('此路线无法到达目标');const path=[];for(let id=to;id!==state.pos;id=prev.get(id))path.unshift(id);return path;
}
function advance(state,id){state.pos=id;const t=flat[id];if(state.gone.has(id))return;
 if(t==='y'){state.keys++;state.event='拾起一把铜钥匙';}else if(t==='Y'){if(!state.keys)throw Error('缺少铜钥匙');state.keys--;state.event=id===gate?'打开西侧水闸':'打开东侧刃晶室';}else if(t==='a'){state.atk+=4;state.event='拾起刃晶，攻击提升至 '+state.atk;}else if(t==='3'){const result=resolveMelee(state,guard),loss=state.hp-result.heroHp;state.hp=result.heroHp;state.event='击败堤岸石卫，损失 '+loss+' 生命';}else if(t==='>'){state.event='抵达北阶，路线完成';return;}else return;
 state.gone.add(id);
}
function trace(option){const st=fresh(),path=[spawn];for(const to of option.targets)for(const id of travel(st,to)){path.push(id);advance(st,id);}return {path,state:st};}
const runs = options.map(trace);
const openingMs = 450, strikeMs = 820, impact = 0.49, victoryMs = 720;
let route = 1, index = 0, st = fresh(), walkTimer = null, duel = null, animation = 0;

function setText(id, text) {
  const element = ids(id);
  if (element.textContent !== String(text)) element.textContent = text;
}
function stopWalk() { clearInterval(walkTimer); walkTimer = null; }
function draw() {
  plotFloor(ids('board'), {...st, trail:runs[route].path});
  setText('hp', st.hp); setText('atk', st.atk); setText('keys','铜钥匙 × '+st.keys);
  setText('progress', st.event);
  setText('play', walkTimer ? '暂停演示' : index === runs[route].path.length-1 ? '再演示一次' : index ? '继续演示' : '逐步演示');
  ids('play').disabled = Boolean(duel);
  ids('watch').hidden = !options[route].targets.includes(enemy);
  ids('watch').disabled = Boolean(duel);
  [...ids('routes').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===route)));
}
function dismissDuel() {
  cancelAnimationFrame(animation);
  duel = null;
  ids('duel').hidden = true;
}
function pick(i) {
  stopWalk(); dismissDuel(); route=i; index=0; st=fresh(); draw();
}
function walk() {
  stopWalk();
  walkTimer=setInterval(()=>{
    const next=runs[route].path[index+1];
    if(next===enemy && !st.gone.has(enemy)){ beginDuel(false); return; }
    index++; advance(st,next);
    if(index===runs[route].path.length-1) stopWalk();
    draw();
  },210);
  draw();
}
function showHealth(heroHp, enemyHp) {
  ids('hero-meter').value=heroHp; ids('guard-meter').value=enemyHp;
  setText('hero-readout',heroHp+' / '+duel.initialHp);
  setText('guard-readout',enemyHp+' / '+guard.hp);
  setText('hp',heroHp);
}
function beginDuel(direct) {
  stopWalk();
  const strikes=resolveMelee(st,guard);
  duel={direct,strikes,initialHp:st.hp,elapsed:0,lastTime:null,paused:false,settled:false,
    reduced:matchMedia('(prefers-reduced-motion: reduce)').matches};
  ids('duel').hidden=false; ids('hero-meter').max=st.hp; ids('guard-meter').max=guard.hp;
  setText('duel-toggle','暂停'); setText('duel-next','跳过'); st.event='遇到堤岸石卫'; draw();
  renderDuel();
  ids('duel-toggle').focus({preventScroll:true});
  if(direct) ids('duel').scrollIntoView({block:'nearest',behavior:'instant'});
  animation=requestAnimationFrame(tick);
}
function previewDuel() {
  const path=runs[route].path;
  const encounter=path.indexOf(enemy);
  if(encounter<0) return;
  pick(route);
  while(index+1<encounter) advance(st,path[++index]);
  beginDuel(true);
}
function renderDuel() {
  const {hits}=duel.strikes;
  const time=duel.elapsed-openingMs;
  const beat=time<0 ? -1 : Math.min(hits.length-1,Math.floor(time/strikeMs));
  const current=hits[beat], phase=current ? Math.min(1,time/strikeMs-beat) : 0;
  const struck=phase>=impact;
  const state=hits[struck?beat:beat-1];
  const hp=state?.heroHp??duel.initialHp, remaining=state?.enemyHp??guard.hp;
  showHealth(hp,remaining);
  setText('duel-round',current ? '第 '+current.round+' 回合' : '双方就位');
  setText('duel-caption',!current?'旅人准备出手':current.side==='hero'?
    (struck?'刃击命中 · 石卫 −'+current.damage:'旅人提刃突进'):
    (struck?'石拳命中 · 旅人 −'+current.damage:'石卫挥拳反击'));
  drawDuel(ids('arena'),{actor:current?.side,progress:phase,damage:current?.damage,struck,
    defeated:remaining===0 && phase>.8,reduced:duel.reduced});
}
function tick(time) {
  if(!duel||duel.paused||duel.settled) return;
  if(duel.lastTime!==null) duel.elapsed+=Math.max(0,time-duel.lastTime);
  duel.lastTime=time;
  const end=openingMs+strikeMs*duel.strikes.hits.length;
  if(duel.elapsed>=end+victoryMs){finishDuel();return;}
  renderDuel();
  animation=requestAnimationFrame(tick);
}
function finishDuel() {
  if(!duel || duel.settled) return;
  cancelAnimationFrame(animation);duel.settled=true;
  const {strikes,initialHp,direct}=duel;
  index++;st.hp=strikes.heroHp;st.pos=enemy;st.gone.add(enemy);
  const loss=initialHp-st.hp;
  st.event='击败堤岸石卫，损失 '+loss+' 生命';draw();
  drawDuel(ids('arena'),{progress:1,defeated:true,reduced:true});
  showHealth(st.hp,0);
  setText('duel-round','战斗结束');
  setText('duel-caption','石卫倒下 · 战损 '+loss);
  setText('duel-toggle','重看交手');setText('duel-next','继续赶路');
  if(!direct){dismissDuel();walk();}
}
function toggleDuel() {
  if(!duel) return;
  if(duel.settled){previewDuel();return;}
  duel.paused=!duel.paused;cancelAnimationFrame(animation);
  setText('duel-toggle',duel.paused?'继续':'暂停');
  if(!duel.paused){duel.lastTime=null;animation=requestAnimationFrame(tick);}
}
options.forEach((option,i)=>{
  const button=document.createElement('button');button.type='button';button.className='route';
  const loss=80-runs[i].state.hp;
  button.innerHTML='<div class="pair"><span class="label">'+option.title+'</span><strong class="cost">'+(loss?'−'+loss:'0')+' 生命</strong></div><small>'+option.desc+'</small>';
  button.onclick=()=>pick(i);ids('routes').append(button);
});
ids('play').onclick=()=>{
  if(walkTimer){stopWalk();draw();return;}
  if(index===runs[route].path.length-1)pick(route);
  walk();
};
ids('reset').onclick=()=>pick(route);ids('watch').onclick=previewDuel;
ids('duel-toggle').onclick=toggleDuel;
ids('duel-next').onclick=()=>{
  if(!duel) return;
  if(!duel.settled){finishDuel();return;}
  dismissDuel();walk();ids('play').focus({preventScroll:true});
};
for(const [label,type] of [['旅人','hero'],['铜钥匙','key'],['铜门','gate'],['刃晶','blade'],['石卫','guard'],['北阶','stairs']]){
  const item=document.createElement('span'),c=document.createElement('canvas');
  c.width=c.height=24;const rect=brush(c.getContext('2d'));
  if(type==='gate') drawGate(rect,0,0);else if(type==='stairs') stairs(rect,0,0);else sprite(rect,type,4,4);
  item.append(c,document.createTextNode(label));ids('legend').append(item);
}
lighthouse(ids('sky'));pick(1);
