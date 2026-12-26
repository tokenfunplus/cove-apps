(() => {
'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const seats = [0,1,2];
const paint = ['#48dbff','#ffac37','#d585ff'];
const cardArt = {
  slam:['0% 0%','#ff765c','#a51f14'], shield:['50% 0%','#68dfff','#174b9f'],
  hype:['100% 0%','#ffdb3b','#874500'], blast:['0% 50%','#d684ff','#602ab6'],
  snack:['50% 50%','#74ff99','#096439'], rush:['100% 50%','#ffaf47','#bc4600'],
  drain:['0% 100%','#fd93ca','#a30e52'], pose:['50% 100%','#5ae9dc','#066670']
};
Circuit.specials.forEach((id,i)=>{
  cardArt[id]=['0% 100%',['#49ffff','#ffb73b','#e097ff','#ff83c8','#ff785f','#49ffe9','#ff6507'][i],['#04548c','#af4500','#581185','#b82259','#9c1232','#1135a0','#922111'][i]];
});
const panels=['fin','ebb','pounce','coronet','inkjet','remix','comet','orbit','jab','pulse','bolt','shell','frenzy','wildfire','vortex','meteor'];
for(const hero of Evolution.heroes){
  for(const id of [...Evolution.basics[hero],...Evolution.branches[hero].map(b=>b.id)]){
    cardArt[id]=cardArt[Circuit.specials[hero]];
  }
}
Packs.sets.forEach(({ids},p)=>ids.forEach(id=>{
  cardArt[id]=[Elements.pos(Packs.index(id)),Elements.colors[p],Elements.shadows[p]];
}));
const effectName=i=>['shark','lion','octopus','combo','hit','steal','combo'][L10n.role(i)];
const {t,name:fighter,voice}=L10n;
const typeName=kind=>L10n.lang==='en'?(kind==='hit'?'Hit':'Show'):t(kind);
const host = globalThis.cove;
const dialog = $('dialog'), go = $('#action'), hand = $('#hand'), arena = $('#arena');
const game = $('#game'), slot = [$('#slot0'),$('#slot1')];
let session, state, phase, history, last, epoch=0, slow=true, ai='fast', canModel=false;
let standardAI='fast',perfect=false,castIds=null,standIns=[];
function roleNames(){
  const ids=ai==='roles' && Lineup.ids(host);
  return ids?ids.filter(Boolean).join(' / '):t('Assign two rivals in Cove first.');
}
const reel=$('#reel');
let fx=.93, sample=0, tab='', narration='device', openerEnds=0;
const voiceChoices=new Map();
let ringside=true, extraTimer, nextExtra=0, idleCount=0;
const heard=new Set();
try{ringside=localStorage.getItem('roarcast.broadcast')!=='highlights';}catch{}
function extraCall(key,delay=450,i=0) {
  if(!League.hidden()||!ringside||!slow||heard.has(key)||document.hidden||dialog.open)return;
  clearTimeout(extraTimer);
  const token=epoch, stage=phase, locale=L10n.lang;
  extraTimer=setTimeout(()=>{
    if(!League.hidden()||!ringside||!slow||token!==epoch||stage!==phase||locale!==L10n.lang||dialog.open||
       document.hidden||Booth.busy||performance.now()<nextExtra||game.hasAttribute('data-replaying'))return;
    if(key==='pair'&&!Roar.combo(...chosen().map(n=>state.players[0].hand[n])))return;
    if(key==='switch'&&replacement===undefined)return;
    const arena=narration==='arena' && globalThis.Extras?.[key];
    if(!arena && (narration!=='device'||Studio.voiceMode()!=='auto'))return;
    const player=(phase==='cut'?afterOpener:state).players[0];
    if(!player.hp)return;
    heard.add(key);
    nextExtra=performance.now()+2500;
    Booth.call('hype',false,'',key,key==='switch'&&Mic.active(state)?Mic.call(state,'reversal'):Sideline.event(key,{i,round:state.round,hp:player.hp}),castIds?.[2]);
  },delay);
}
function talking(active){
  game.toggleAttribute('data-live-voice',active);
  const sound=$('[data-open="sound"]');
  sound.setAttribute('aria-label',t(active?'Stop commentary':'Sound studio'));
  sound.dataset.tip=sound.getAttribute('aria-label');
  const stop=$('#stopCue');
  stop.hidden=!active;
  stop.textContent=t('Stop commentary');
}
$('#stopCue').onclick=()=>{Booth.stop();$('#tryGrit')?.focus();};
function defaultVoice() {
  if (!host && L10n.lang==='zh') return 'arena';
  return Studio.voiceMode()==='none'?'pack':'device';
}
function chooseVoice(value, remember=false) {
  narration=value;
  if(remember)voiceChoices.set(L10n.lang,value);
  Booth.setMode(value);
  voiceBadge();
}
let picks=[], scouted=-1, seen=null, awaiting=null, afterOpener=null, replacement, armed=-1, rivals;
let drag=null, dialogResume, visibleBoard, revealLabels;
const burstLabels=new WeakMap();
const time=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function wait(ms) {
  await time(slow?ms:ms*.52);
  if (dialog.open) await new Promise(resolve=>dialogResume=resolve);
}
function setPhase(value) {
  clearAim();
  Voltage.ready(false);
  reel.hidden=value!=='done';
  phase=value;
  $('#ribbon').inert=!['pick','done','cut'].includes(phase);
  Score.phase(value);
  game.className=({pick:'picking',cut:'cutting',model:'thinking',reveal:'playing',done:'finished'})[phase];
}
function message(text) {
  if (dialog.open) $('#notice').textContent=text;
  else Booth.caption(text,2600);
}
function readout(title,hint) {
  $('#call').textContent=title;
  $('#hint').textContent=hint;
}
function segments(value,total,old=0) {
  return Array.from({length:total},(_,i)=>`<i class="${i<value?'lit':i<old?'lost':''}"></i>`).join('');
}
function animate(node,frames,ms,delay=0,easing='cubic-bezier(.2,.78,.2,1)') {
  if (!node || Stage.reduce()) return;
  return node.animate(frames,{duration:ms,easing,delay,fill:'backwards'});
}
function burst(i,text,kind,color,life=1250) {
  const node=document.createElement('span');
  node.className='comic '+kind;
  node.dataset.seat=i;
  node.style.setProperty('--x',((i+.5)*100/3)+'%');
  node.style.setProperty('--accent',color);
  if(typeof text==='function')burstLabels.set(node,text);
  node.innerHTML=typeof text==='function'?text():text;
  $('#signals').append(node);
  if(life) setTimeout(()=>node.remove(),life);
  return node;
}
function drawSeats(board,old,entry=false,relabel=false) {
  visibleBoard=board;
  const goal=Circuit.goal(board),puzzle=session.puzzle;
  const count=puzzle?1:board.round,limit=puzzle?1:goal?.limit||(state.challenge?3:8);
  game.dataset.city=board.doom?String(board.city):'';
  game.dataset.rage=board.bossPhase===2?'yes':'no';
  $('#num').textContent=count;
  $('#modeName').textContent=puzzle?t('Rewind'):state.challenge?t('Double K.O.'):t('Round');
  $('#limit').textContent=' / '+limit;
  $('#track').innerHTML=segments(count,limit);
  const parent=$('#seats');
  if(!parent.children.length) parent.innerHTML=seats.map(i=>`<button type="button" class="fighter" data-index="${i}"></button>`).join('');
  board.players.forEach((p,i)=>{
    const live=(board.result?.winner??board.air)===i && p.hp>0, was=old?.players[i];
    const b=parent.children[i];
    b.className='fighter'+(live?' live':'')+(p.hp?'':' dead');
    b.classList.toggle('critical',p.hp>0 && p.hp<=3);
    b.setAttribute('aria-label',t('{0}, {1} health, {2} stars',fighter(i),p.hp,p.stars)+(live?t(', on air'):'')+(i&&!session.puzzle&&ai==='fast'?t(', scout first card type'):''));
    b.innerHTML=`<span class="plate">
     <span class="name"><span class="seat">${i ? (ai!=='fast'?'LLM':'AI')+' '+i:t('You')}</span>${fighter(i)}</span>
     <span class="rating ${p.stars>was?.stars?'up':''}">${icon('star')}${p.stars}<small>/12</small></span>
     <span class="gauge">${icon('heart')}<span class="hp ${p.hp<=4?'low':''}">${segments(p.hp,12,was?.hp)}</span>${p.hp}</span>
    </span>${p.hp?'':'<span class="ko">'+t('K.O.')+'</span>'}`;
  });
  if(!relabel)Stage.update(board,entry);
}
// Fighters take short turns in the spotlight while the player studies the hand.
const chatter = [
  ['Delicious!','One more bite!','Come on!','Still got teeth…'],
  ['Kneel!','Down already?','Got a problem?','My crown…'],
  ['Fooled you!','Gotcha!','Too slippery!','Out of ink…']
];
let restAt=0, idleOrder=[], lastIdle=-1, lastJab=-1, variants=[];
function flourish(i,kind) {
  if(Stage.reduce())return;
  const [x,y]=Stage.point(i);
  const sticker=document.createElement('span');
  sticker.className='flourish '+kind;
  sticker.style.left=x*100+'%';
  sticker.style.top=y*100+'%';
  const icons={groove:['♪','♫','♪'],boast:['✦','✧','✦'],tease:['','',''],yawn:['·','·','·']};
  for(const [n,s] of icons[kind].entries()){
    const p=document.createElement('i');
    p.textContent=s;
    const dir=i===2?1:-1;
    p.style.setProperty('--reach',dir*(n===1?1.39:.96));
    p.style.setProperty('--lean',dir*(n===1?19:-13)+'deg');
    p.style.animationDelay=n*137+'ms';
    sticker.append(p);
  }
  $('#signals').append(sticker);
  setTimeout(()=>sticker.remove(),1440);
}
function banter(i,reason) {
  const tired=visibleBoard.players[i].hp<=3 && reason!=='hit', cheer=reason==='hit';
  const kind=tired?'yawn':['groove','boast','tease'][i];
  const variant=tired?3:cheer?(variants[i]^=1):2;
  const role=L10n.role(i);
  const phrase=reason==='guard'?(role===2?'Missed me!':'That tickles!'):chatter[role]?.[variant]||Circuit.names[role];
  const words=()=>(reason==='tap'&&Mic.recall(state,i))||Adaptive.taunt(state,i,reason)||t(phrase);
  if(!Stage.reduce())Stage.play(i,cheer?'jeer':kind);
  const node=burst(i,words,'talk banter '+reason,paint[i],cheer?1230:1480);
  node.dataset.cue=reason;
  flourish(i,kind);
  if(state.adaptive||role>2||variant===3||reason==='guard')return 0;
  const key=['shark','lion','octo'][role]+(variant+1);
  return Booth.quip(key,i);
}
function delayIdle(delay=4850){restAt=performance.now()+delay;}
for(const key of ['keydown','pointerdown','visibilitychange'])
  document.addEventListener(key,()=>delayIdle(),true);
setInterval(()=>{
  if(!state||!League.hidden()||phase!=='pick'||!slow||document.hidden||dialog.open||drag||Stage.reduce()||
      game.matches('[data-charging],[data-speaking]')||performance.now()<restAt)return;
  const live=seats.filter(i=>state.players[i].hp);
  idleOrder=idleOrder.filter(i=>live.includes(i));
  if(!idleOrder.length){
    idleOrder=live.slice();
    for(let j=idleOrder.length-1;j>0;j--){
      const k=Math.floor(Math.random()*(j+1));
      [idleOrder[j],idleOrder[k]]=[idleOrder[k],idleOrder[j]];
    }
    if(idleOrder[0]===lastIdle)idleOrder.reverse();
  }
  lastIdle=idleOrder.shift();
  if(lastIdle===undefined)return;
  delayIdle(6200+Math.random()*3150);
  Voltage.focusOn(lastIdle,'scout');
  if(++idleCount%3===0)extraCall('idle',20);
  else banter(lastIdle,'idle');
},400);
function scout(i) {
  if(game.hasAttribute('data-replaying') || (phase!=='pick' && phase!=='done')||!state.players[i].hp) return;
  const cd=performance.now();
  if(cd-(scout.when||-1000)<400)return;
  scout.when=cd;
  clearAim();
  Voltage.focusOn(i,'scout');
  all('.talk,.flourish').forEach(n=>n.remove());
  if(!i||session.puzzle||phase==='done'||ai!=='fast'||!state.players[0].hp) {
    if(!banter(i,'tap'))Booth.play(effectName(i));
    return;
  }
  const style=['groove','boast','tease'][i];
  Stage.play(i,style);flourish(i,style);
  Booth.play(effectName(i));
  if(scouted===-1) {
    scouted=i;
    extraCall('scout',620,i);
    const id=state.players[i].hand[rivals[i][0]];
    seen=Roar.cards[id].type;
    burst(i,()=>t('Opens with {0}',t(seen)),'scouted',paint[i],0);
    choice();
  }
  const taunt=()=>i===scouted ? (seen==='hit'?(i===1?t('Catch this!'):t('Heads up!')):(i===1?t('Watch me!'):t('Showtime!'))) : t('No peeking!');
  burst(i,taunt,'talk',paint[i],1050);
}
$('#seats').onclick=e=>{ const b=e.target.closest('.fighter'); if (b) scout(+b.dataset.index); };
function art(id) {
  const [pos,edge,base]=cardArt[id];
  if(Packs.index(id)>=0)return '--edge:'+edge+';--base:'+base+';--pos:'+pos+';--element:'+Elements.packOf(id);
  const panel=panels.indexOf(id);
  const spec=Math.max(Circuit.specials.indexOf(id),Evolution.owner(id));
  if(panel>=0)return '--edge:'+edge+';--base:'+base+';--pos:'+(panel%4*100/3)+'% '+(Math.floor(panel/4)*100/3)+'%;--panel:1';
  return '--edge:'+edge+';--base:'+base+';--pos:'+pos+(spec<0?'':';--sig:var(--sheet'+spec+')');
}
function bonusLabel(c){
  const label=t(c.bonus);
  return c.hit&&state.circuit&&(state.event===2||state.city===3)?label.replace('+1','+2'):label;
}
function cardHtml(id,i) {
  const c=Roar.cards[id];
  return `<button class="move" data-move="${id}" data-slot="${i}" style="${art(id)}" aria-label="${t(c.name)}, ${t(c.type)}, ${t(c.text)}. ${t("Combo")} ${bonusLabel(c)}">
   <span class="inner"><span class="tile"><canvas class="foil" width="300" height="225" aria-hidden="true"></canvas></span><span class="cardBase"></span><strong>${t(c.name)}</strong><small>${t(c.text)}</small>
   <em>${t(c.type).toUpperCase()}</em><i>${icon('zap')} ${t("Combo")} ${bonusLabel(c)}</i></span>
  </button>`;
}
function chosen() {
  const result=picks.slice();
  if(replacement!==undefined) result[1]=replacement;
  return result;
}
function shownText(c,bonus) {
  const extra=Number(!!c.hit&&state.city===2);
  if(!bonus&&!extra)return t(c.text);
  const power=c[c.stat]+Number(!!bonus)+extra+Number(!!bonus&&!!c.hit&&(state.event===2||state.city===3));
  const text=t(c.text).replace(/\d+/,String(power));
  const label=L10n.lang==='en'&&c.stat==='stars'?text.replace(/\bstar\b/,'stars'):text;
  return state.city===1&&bonus?label+' · ♥+1':label;
}
function packView(id,order,boost){
  if(!Packs.bonus(id))return null;
  const beat=order<0?(phase==='cut'||chosen()[0]!==undefined&&chosen()[1]===undefined&&armed!==0?1:0):order;
  const known=beat===1&&phase==='cut';
  return Elements.preview(known?afterOpener:state,id,boost,beat,known);
}
function showQueue() {
  const slots=chosen(),ids=slots.map(i=>state.players[0].hand[i]);
  const combo=Roar.combo(...ids);
  slot.forEach((b,n)=>{
    const id=ids[n],c=Roar.cards[id],boost=combo && n===1;
    b.className='slot'+(id?' full':'')+(n===armed?' armed':'')+(phase==='cut' && n===0?' played':'');
    const fixed=session.puzzle?.locked&&n===0;
    b.dataset.move=id||'';
    b.classList.toggle('fixed',!!fixed);
    b.disabled=fixed||phase!=='pick' && !(phase==='cut'&&n===1) || !state.players[0].hp;
    b.style.cssText=c?art(id):'';
    const trait=id&&packView(id,n,boost);
    const effect=c?(trait?.text??shownText(c,boost)):'';
    b.classList.toggle('surging',!!trait?.active);
    b.setAttribute('aria-label',(n?t('Second card'):t('First card'))+(c?', '+t(c.name)+', '+effect:', '+t('empty')));
    b.innerHTML=`<span class="number">${n+1}</span>`+(c?`<span class="icon"></span><span class="tag">${t(c.name)}<small>${trait?.active?'✦ ':''}${effect}</small></span>`:n?t('Closer'):t('Opener'));
  });
  all('#hand .move').forEach((b,i)=>{
    const order=slots.indexOf(i),c=Roar.cards[state.players[0].hand[i]];
    const boost=(order===1&&combo) || (order===-1 && slots[0]!==undefined && c.type!==Roar.cards[ids[0]].type && (phase==='cut'||slots[1]===undefined));
    b.classList.toggle('chosen',order!==-1);
    b.classList.toggle('boost',boost);
    b.classList.toggle('played',phase==='cut'&&order===0);
    b.setAttribute('aria-pressed',order!==-1);
    b.querySelector('.order')?.remove();
    if(order!==-1) b.insertAdjacentHTML('beforeend',`<span class="order">${order+1}</span>`);
    const id=state.players[0].hand[i],trait=packView(id,order,boost);
    if(trait){
      const desc=Elements.label(id);
      b.querySelector('small').textContent=trait.text;
      b.querySelector('i').textContent=(trait.active?'✦ ':trait.maybe?'? ':'')+desc;
      b.classList.toggle('surging',trait.active);
      b.setAttribute('aria-label',[t(c.name),t(c.type),trait.text,desc].join(', '));
    }else{
      b.querySelector('small').textContent=shownText(c,boost&&order===1);
      b.querySelector('i').innerHTML=icon('zap')+(order===1&&boost?' '+t('Boosted!'):' '+t('Combo')+' '+bonusLabel(c));
    }
    b.classList.toggle('fixed',!!session.puzzle?.locked&&order===0);
    b.disabled=(session.puzzle?.locked&&order===0||!['pick','cut'].includes(phase) || phase==='cut' && order===0 || !state.players[0].hp);
  });
  $('#swap').disabled=session.puzzle?.locked||!ids[1] || !ids[0] || phase!=='pick';
  return {combo,ids};
}
function ribbon(board=state) {
  const bar=$('#ribbon'),p=session.puzzle,goal=Circuit.goal(board);
  bar.hidden=!p&&!board.circuit;
  if(bar.hidden)return;
  const btn=(key,title)=>'<button type="button" data-act="'+key+'">'+title+'</button>';
  const tell=i=>{
    const title=Adaptive.tell(state,i);
    if(!title)return '';
    return '<span><b>'+fighter(i)+'</b> '+(Mic.recall(state,i)||title.text)+'</span>';
  };
  let label=t('Objective'),left='',right='';
  if(p){
    label=phase==='done'?t('Objective'):t('Hint');
    if(session.mode==='rewind'&&phase==='done')right=btn('return',t('Rematch'));
    left=[1,2].map(i=>{
      const pair=p.plans[i];
      if(!pair)return '';
      return '<span><b>'+fighter(i)+'</b> '+pair.map(n=>t(Roar.cards[p.board.players[i].hand[n]].name)).join(' → ')+'</span>';
    }).join('');
  }else{
    if(goal){
      label='0'+(board.stop+1)+' · '+(board.stop===2?t('Phase {0}',goal.phase):goal.progress+'/'+goal.target);
      left='<strong>ϟ '+(board.doom?t(Apocalypse.warning(board)||goal.name):t(Circuit.events[board.event].name))+'</strong>';
    }else label=board.pack==null?t('Rival tells'):Elements.title(board.pack);
    if(phase==='done'&&!game.hasAttribute('data-replaying')){
      left+='<span>'+t(goal?.name||'Arcade')+' · '+fighter(0)+' · '+Season.data.wins[session.crew[0]]+' '+t('Wins')+'</span>';
      if(history.length)right=btn('strip','▤ '+t('Match comic'));
      if(session.practice)right+=btn('practice','↺ '+t('Rewind loss'));
    }else{
      if(Mic.active(state)){
        let progress='';
        if(phase==='cut'){
          const beat=history.at(-1)?.b;
          if(beat){
            const stars=board.players[0].stars-state.players[0].stars;
            const off=board.air!==0,show=Roar.cards[beat.cards[0]]?.type==='show';
            progress=' · '+[off&&show?'1/2':'×',Math.min(2,beat.blocked[0])+'/2',
              state.air===0&&beat.damage[1]&&beat.damage[2]?'✓':'0/1',off?'×':'1/2',
              Math.min(3,stars)+'/3',off?Math.min(2,stars)+'/2':'×'][state.mic.id];
          }
        }
        left+='<span class="hot-call">★ '+Mic.info(state.mic.id).short+progress+'</span>';
      }
      else if(Mic.trades(state))left+='<span class="hot-call">✓ '+Mic.info(state.mic.id).name+'</span>';
      else left+=tell(1)+tell(2);
      if(phase==='pick'&&Mic.trades(state))right+=btn('trade','↔ '+t('Free trade'));
      if(phase==='pick'&&scouted<0&&Mic.offers(state).length)right+=btn('mic','◉ '+t('Call Your Shot'));
      if(phase==='pick'&&scouted<0&&Adaptive.canBluff(state))right+=btn('bluff','⚡ '+t('Bluff'));
    }
  }
  bar.innerHTML=btn('info','ⓘ '+label)+'<div>'+left+'</div>'+right;
}
$('#ribbon').onclick=e=>{
  const key=e.target.closest('button')?.dataset.act;
  if(!key||game.hasAttribute('data-replaying')||!['pick','cut','done'].includes(phase))return;
  if(key==='info'||key==='strip'||key==='mic'||key==='trade'){League.open(key);return}
  if(key==='return'&&phase==='done'&&session.mode==='rewind'){
    fresh(false,state.doom?'doom':state.stop==null?'arcade':'tour',{hero:session.crew[0],branch:state.branches?.[0],pack:state.pack});return;
  }
  if(key==='practice'&&phase==='done'&&session.practice){fresh(false,'rewind',session.practice);return}
  if(key==='bluff'&&phase==='pick'&&scouted<0&&Adaptive.bluff(state)){
    planRivals();choice();
    Booth.play('flip');Stage.play(0,'tease');Stage.play(state.air,'guard');
    burst(0,()=>t('Bluff played!'),'talk banter',paint[0]);
    burst(state.air,()=>Adaptive.tell(state,state.air)?.text||t('Block'),'talk banter',paint[state.air]);
  }
};
function onTactic(action,n,slotIndex){
  if(action==='highlight'&&phase==='done'&&history[n])return highlight(n);
  if(phase!=='pick'||!state.mic||session.puzzle)return;
  if(action==='declare'&&scouted<0&&Mic.declare(state,n)){
    planRivals();choice();
    const b=state,opponent=b.air||1;
    const claim=Mic.info(n);
    Voltage.stamp(claim.name,claim.short,'#ffcd43',1070);
    Stage.play(0,'boast');Foley.crowd('take');Booth.play('lock');
    if(slow)Booth.call('hype',false,null,'hype',Mic.call(b,'setup'));
    const token=epoch;
    setTimeout(()=>{
      if(token!==epoch||!League.hidden()||state!==b||phase!=='pick')return;
      Stage.play(opponent,'tease');
      burst(opponent,()=>Mic.retort(b,opponent),'talk banter',paint[opponent],1720);
    },900);
    return;
  }
  if(action==='take'){
    const id=Mic.trades(state)?.cards[n];
    if(!id||!Mic.trade(state,slotIndex,id))return;
    picks=[];armed=-1;render(false,[slotIndex]);Booth.play('flip');
    return;
  }
  if(action==='suggest'&&!picks.length){
    const option=Mic.quick(state)[n];if(!option)return;
    picks=option.pair.slice();armed=-1;choice();Booth.play('flip');
    openingCall();picks.forEach((i,n)=>fly(i,n));
  }
}
function again(advance) {
  const {mode,puzzle:p}=session;
  if(['tour','doom'].includes(mode)&&state.result?.winner===0)return League.open(state.stop===2?'book':mode);
  if(mode==='rehearsal'&&advance&&state.result?.winner===0){
    if(p.index===5)return League.open('episodes');
    return fresh(false,mode,p.index+1);
  }
  if(mode==='episode'&&advance&&state.result?.winner===0){
    if(p.index===11)return League.open('episodes');
    return fresh(false,mode,p.index+1);
  }
  fresh(mode==='double',mode,mode==='rewind'?p:p?p.index:mode==='arcade'?{hero:session.crew[0],branch:state.branches?.[0],pack:state.pack}:session.crew[0]);
}
function callKey(cue) {
  if(!session.crew.some((hero,i)=>i!==hero))return cue;
  if(['air','retake','steal','steal1','steal1b','steal2b','thin'].includes(cue))return 'hypeB';
  return ({down:'ko',comboB:'combo',win:'hype',win1:'hypeB',win2:'hypeB'})[cue]||cue;
}
function choice(relabel=false) {
  clearAim();
  Voltage.ready(false);
  const {ids,combo}=showQueue();
  const glow=combo&&phase!=='done';
  if(glow && !relabel && !game.hasAttribute('data-combo')) Show.charge(true);
  game.toggleAttribute('data-combo',glow);
  go.disabled=false;
  const tip=$('#tip');
  ribbon(phase==='cut'?afterOpener:state);
  $('#cutInfo').innerHTML=session.puzzle?'↺ '+t('Rewind'):icon('zap')+(state.cutAvailable?t(state.cutsLeft===2?'Wild Cut ×2':'Wild Cut ×1'):t('Wild Cut used'));
  $('#cutInfo').classList.toggle('spent',!state.cutAvailable&&!session.puzzle);
  if (phase==='done') {
    const {winner,reason}=state.result;
    reel.querySelector('span').textContent=t('Finishing move');
    reel.dataset.tip=t('Play finish');
    if (!relabel) Voltage.finish(winner);
    if(session.puzzle){
      const p=session.puzzle,win=winner===0;
      go.textContent=t(!win?'Retry':session.mode==='episode'?(p.index===11?'Rewind':'Next puzzle'):session.mode==='rehearsal'?(p.index===5?'Rewind':'Next puzzle'):'Replay puzzle');
      readout(win?t(p.stunt?'Perfect stunt!':'You flipped it!'):t('Try another pair.'),win?session.review?.()||p.answer:p.loss);
    }else if(['tour','doom'].includes(session.mode)){
      const goal=Circuit.goal(state),win=winner===0;
      go.textContent=t(!win?'Retry':state.stop===2?'Monster Book':'Next stop');
      readout(win?(state.stop===2?t(state.doom?'Crater champion!':'Belt won!'):t('{0} cleared',t(goal.name))):t('Try again'),t(goal.text));
    }else if(state.challenge){
      go.textContent=winner===0?t('Replay'):t('Retry');
      readout(winner===0?t('Double K.O.!'):t('Try again'), {
        down:t('Stay alive. Healing happens before the hits.'),
        split:t('One fell early. Save the knockout for a shared hit.'),
        time:t('Out of rounds. Try a boosted hit on air.'),
        double:t('Both dropped on the same beat. Challenge clear!')
      }[reason]);
    }else{
      go.textContent=t(session.mode==='arcade'?'Rematch':'Play again');
      readout(reason==='down'?t('Knocked out!'):winner===null?t('Draw!'):winner===0?t('You win!'):t('{0} wins!',fighter(winner)),
        {down:t('Try again'),knockout:t('Last monster standing.'),ratings:t('First to twelve stars.'),draw:t('Nobody takes the crown.'),finale:t('Final scores after eight rounds.')}[reason]);
    }
    tip.textContent=t('Final scores')+' · '+state.players.map((p,i)=>fighter(i)+' '+p.stars+' ★').join('  /  ');
    if(session.unlocked)tip.textContent='★ '+t('Nova')+' · '+t('Unlocked!');
    else if(session.stamp!=null)tip.textContent='★ '+t(session.newCover?'Cover unlocked!':'New stamp!')+' · '+Mic.info(session.stamp).name;
    else if(session.puzzle)tip.textContent=session.mode==='rewind'?t('Practice leaves your record unchanged.'):winner===0?session.puzzle.answer:session.puzzle.loss;
    const steals=history.filter(({before,b})=>before.air!==0 && b.state.air===0).length;
    const stops=history.reduce((sum,{b})=>sum+b.blocked[0],0);
    const combos=history.filter(({b})=>b.combo[0]).length;
    $('#summary').innerHTML=[[t('Steals'),steals],[t('Blocked'),stops],[t('Combos'),combos]].map(([k,v])=>`<span><b>${v}</b>${k}</span>`).join('')+icon('book');
    if (winner!==null && !relabel) {
      burst(winner,()=>t('Winner!'),'winner','#ffdb33',0);
      Impact.confetti(Stage.point(winner));
    }
  } else if (!state.players[0].hp) {
    readout(t('Knocked out!'),t('Watch the next round or start over in the menu.'));
    go.textContent=t('Watch round');
    tip.textContent=t('Tap a survivor to hear their victory call.');
  } else if(phase==='cut') {
    const next=Roar.cards[ids[1]];
    readout(t('Wild Cut'),replacement===undefined?t('Swap your closer once per match, or keep it.'):t('Use your one swap for {0}?',t(next.name)));
    go.textContent=replacement===undefined?t('Keep card'):t('Use cut!');
    tip.textContent=last();
    const cards=state.players[0].hand;
    CutPreview.show(cards,cards[picks[0]],cards[picks[1]],cards[replacement],afterOpener);
  } else {
    const ready=ids.filter(Boolean).length===2;
    if(!ids.length && state.challenge) readout(t('Double K.O.'),t('Drop both rivals on the same beat by round 3.'));
    else if(!ids.length) readout(t('Your move'),t('Pick two cards. Mix Hit and Show for a combo.'));
    else if(!ready) readout(ids[0]?t('Pick a closer'):t('Pick an opener'),t('Choose a {0} card to boost your second move.',typeName(Roar.cards[ids[0]||ids[1]].type==='hit'?'show':'hit')));
    else readout(combo?t('Combo ready!'):t('Ready to roll'),combo?t('{0} gets {1}.',t(Roar.cards[ids[1]].name),bonusLabel(Roar.cards[ids[1]])):t('Two of a kind. No combo bonus.'));
    if(scouted>=0) tip.innerHTML='<b>'+t('Scouted')+'</b> · '+t('{0} opens with a {1} card.',fighter(scouted),typeName(seen));
    else if(ai==='fast') tip.innerHTML='<b>'+t('Scout')+'</b> · '+t('Tap one rival to read their opener.');
    else if(ai==='roles')tip.textContent=t('AI lineup')+' · '+roleNames();
    else tip.innerHTML='<b>'+t('On device')+'</b> · '+t('Lock in to request rival moves.');
    go.innerHTML=icon('zap')+(!ready?(ids.length?t('Pair up'):t('Quick pick')):ai!=='fast'?t('Play vs AI'):t('Fight!'));
    if(ready&&state.cutAvailable){
      Voltage.ready(true);
      tip.innerHTML='<b>'+t('Hold to charge')+'</b> · '+t('Release in blue');
    }
    if(session.puzzle){
      readout(session.puzzle.title,session.puzzle.loss);
      tip.textContent=t(session.puzzle.locked?'Replace the second card.':'Tap a slot, then a card to replace it.');
    }else if(['tour','doom'].includes(session.mode)&&!ids.length){
      const goal=Circuit.goal(state);
      readout(t(goal.name),t(goal.text));
    }
  }
}
function render(entry=false,refill=[]) {
  $('#signals').replaceChildren();
  drawSeats(state,null,entry);
  if(!state.result && (entry||refill.length)) Show.turn(state);
  hand.innerHTML=state.players[0].hand.map(cardHtml).join('');
  choice();
  for (const [i,b] of [...hand.children].entries()) if (entry||refill.includes(i)) {
    animate(b,[{opacity:0,translate:'65% 59%',rotate:'17deg',scale:.65},
      {opacity:1,translate:'0 -7%',rotate:'-3deg',scale:1.04,offset:.74},
      {translate:'0 0',rotate:'0deg',scale:1}],435,52*i);
    animate(b.querySelector('.inner'),[{transform:'perspective(540px) rotateY(-93deg)'},{transform:'perspective(540px) rotateY(0deg)'}],345,48*i);
  }
}
function next() {
  clearTimeout(extraTimer);heard.clear();idleCount=0;
  delayIdle();
  picks=[]; replacement=undefined; scouted=-1;seen=null;armed=-1;afterOpener=null;
  setPhase(state.result?'done':'pick');
  if(state.result){rivals=null;return}
  if(session.puzzle){
    picks=session.puzzle.picks.slice();
    armed=session.puzzle.locked?1:0;
    rivals=session.puzzle.plans;
    return;
  }
  Adaptive.next(state,history);
  planRivals();
}
function planRivals(){
  const choose=state.adaptive?Adaptive.choose:Roar.choose;
  rivals=[null,choose(state,1),choose(state,2)];
}
function fresh(challenge=false,mode=challenge?'double':'classic',arg) {
  epoch++;
  awaiting?.(); awaiting=null;
  stopDrag();
  perfect=false;
  delete game.dataset.perfect;
  delete game.dataset.replaying;
  Voltage.clear();Show.clear();Demolition.clear();Skyline.clear();Impact.clear();BurstFX.clear();Booth.stop();Foley.mute(true);Foley.mute(false);
  castIds=null;standIns=[];
  session=Season.start(mode,arg);
  if(mode==='daily')session.date=Puzzles.dayKey();
  L10n.crew(session.crew);
  ai=challenge||session.puzzle?'fast':standardAI;
  game.dataset.mode=mode;
  game.toggleAttribute('data-belt',Season.data.wear&&Season.data.belts>0);
  game.toggleAttribute('data-challenge',challenge);
  state=session.board;
  history=[];
  nextExtra=0;idleOrder=[];lastIdle=lastJab=-1;variants=seats.map(()=>Math.random()>.5?1:0);
  openerEnds=0;
  last=null;
  next();
  render(true);
  delayIdle(3750);
}


function fly(i,n,from) {
  if(Stage.reduce()) return;
  const item=hand.children[i], start=from||item.getBoundingClientRect(), end=slot[n].getBoundingClientRect();
  Foil.relay(item,slot[n],cardArt[state.players[0].hand[i]][1],260);
  const chip=item.querySelector('.tile').cloneNode();
  document.body.append(chip);
  chip.style.cssText=art(state.players[0].hand[i])+`;display:block;position:fixed;pointer-events:none;z-index:29;left:${end.x+4}px;top:${end.y+3}px;width:${end.height*1.25}px;height:${end.height-6}px;border:2px solid var(--edge);border-radius:6px;box-shadow:0 0 20px var(--edge)`;
  const dx=start.x+start.width/2-end.x-end.height*.625, dy=start.y+start.height*.35-end.y-end.height/2;
  const anim=animate(chip,[{transform:`translate(${dx}px,${dy}px) rotate(-7deg) scale(1.6)`},{transform:`translate(${dx*.42}px,${dy*.32-23}px) rotate(14deg) scale(1.18)`,offset:.44},{transform:'none',opacity:0}],245);
  anim.finished.finally(()=>chip.remove());
  animate(slot[n],[{scale:.94},{scale:1.07},{scale:1}],250,110);
}
function pick(i,target=-1,from) {
  if(!hand.children[i]||!['pick','cut'].includes(phase)||hand.children[i].disabled||!state.players[0].hp)return;
  if(phase==='cut') {
    replacement=i===replacement||i===picks[1]?undefined:i;
    choice();Booth.play('pick');
    if(replacement!==undefined)extraCall('switch',530);
    fly(chosen()[1],1,from);return;
  }
  const idx=picks.indexOf(i);
  let n=target>=0?target:armed;
  if(session.puzzle){
    if(session.puzzle.locked&&n===0)return;
    if(idx!==-1&&(target<0||idx===n)){armed=idx;choice();Booth.play('pick');return}
    if(idx!==-1)picks[idx]=picks[n];
    picks[n]=i;armed=session.puzzle.locked?1:1-n;
    Booth.play('pick');choice();fly(i,n,from);openingCall();return;
  }
  if(idx!==-1 && (target<0 || idx===target)) {
    if(target>=0)return;
    picks.splice(idx,1);
    if(picks[0]===undefined) picks=[];
    armed=picks.length===1?1:-1;
    Booth.play('undo');choice();return;
  }
  if(n<0) n=picks[0]===undefined?0:1;
  if(idx!==-1) picks[idx]=picks[n];
  picks[n]=i;
  if(picks[1]===undefined)picks.length=1;
  armed=picks[0]===undefined?0:picks[1]===undefined?1:-1;
  Booth.play('pick'); choice(); fly(i,n,from);
  openingCall();
  if(n===0) Stage.play(0,'look');
}
function openingCall() {
  Voltage.focusOn(0);
  const ready=chosen().map(i=>state.players[0].hand[i]);
  if(Roar.combo(...ready))extraCall('pair',650);
  else if(!history.length && narration==='device' && !ready[1])extraCall('start',610);
  if (slow && !openerEnds && !history.length && narration==='arena') {
    openerEnds=performance.now()+Ringside.round.ms;
    Booth.call('round');
    Foley.crowd('take');
  }
}
function swap() {
  if($('#swap').disabled)return;
  picks.reverse();choice();Booth.play('flip');
  slot.forEach((b,i)=>animate(b,[{translate:(i===0?'110%':'-110%')+' 0'},{translate:'0 0'}],250));
}
$('#swap').onclick=swap;
slot.forEach((b,n)=>b.onclick=()=>{
  if(phase==='cut'){replacement=undefined;Booth.play('undo');choice();return;}
  if(session.puzzle){armed=n;choice();Booth.play('pick');return}
  if(picks[n]!==undefined)pick(picks[n]);
  else{armed=armed===n?-1:n;choice();Booth.play('pick');}
});
function assist() {
  const best=Roar.rank(state,0).find(pair=>picks.every((v,i)=>v===undefined||pair[i]===v));
  const old=picks;
  picks=[...best];armed=-1;
  choice();Booth.play('flip');
  openingCall();
  picks.forEach((v,i)=>{if(old[i]!==v)fly(v,i);});
}
// Only a resolved camera position can define an attack's targets.
const aim=$('#aim');
function clearAim() {
  aim.replaceChildren();
  delete aim.dataset.key;
}
function previewAim(i,beat) {
  if(!['pick','cut'].includes(phase)||!state.players[0].hp)return;
  if(phase==='cut')beat=1;
  if(beat<0)beat=picks.indexOf(i);
  if(beat<0)beat=armed>=0?armed:picks[0]===undefined?0:1;
  const key=i+'-'+beat;
  if(aim.dataset.key===key)return;
  clearAim();
  aim.dataset.key=key;
  const handIds=state.players[0].hand;
  const id=handIds[i],card=Roar.cards[id];
  const bonus=beat===1 && Roar.combo(handIds[picks[0]],id);
  const board=afterOpener||state;
  const attack=card.hit>0;
  if(attack && beat===1 && !afterOpener)return;
  const targets=!attack?[0]:board.air===0?[1,2].filter(n=>board.players[n].hp):[board.air];
  const label=attack?t('ATK')+' '+Circuit.effect(board,0,id,bonus,beat).hit:packView(id,beat,bonus)?.text||shownText(card,bonus);
  const color=cardArt[id][1];
  aim.style.setProperty('--aim',color);
  const w=arena.clientWidth,h=arena.clientHeight;
  const x1=w*.234,y1=Stage.point(0)[1]*h;
  let paths='';
  for(const j of targets){
    const x=Stage.point(j)[0]*w;
    if(attack){
      const y=y1-.03*h, end=x-.075*w,mid=(x1+end)/2;
      const d=`M ${x1} ${y1} Q ${mid} ${y-h*(j===2 ? .62 : .23)} ${end} ${y}`;
      paths+=`<path class="rim" d="${d}"/><path class="trail" d="${d}"/>`;
    }
    const tag=document.createElement('span');
    tag.className=attack?'reticle':'self';
    tag.style.left=x+'px';
    tag.style.top=(y1-h*.02)+'px';
    tag.textContent=label;
    aim.append(tag);
  }
  if(paths)aim.insertAdjacentHTML('afterbegin',`<svg class="paths" viewBox="0 0 ${w} ${h}">${paths}</svg>`);
}
let suppressUntil=0;
function stopDrag() {
  if(!drag)return;
  clearAim();
  if(drag.ghost)suppressUntil=performance.now()+280;
  drag.button.classList.remove('dragging');
  slot.forEach(b=>b.classList.remove('drop'));
  drag.ghost?.remove(); drag=null;
}
hand.addEventListener('pointerdown',e=>{
  const b=e.target.closest('.move');
  if(!b||b.disabled||e.button!==0||drag||!e.isPrimary)return;
  suppressUntil=0;
  previewAim(+b.dataset.slot,-1);
  drag={button:b,id:e.pointerId,x:e.clientX,y:e.clientY,slot:+b.dataset.slot};
  b.setPointerCapture(e.pointerId);
});
hand.onpointermove=e=>{
  const b=e.target.closest('.move');
  if(!drag) {
    if(!b || b.disabled || e.pointerType==='touch' || Stage.reduce())return;
    const rect=b.getBoundingClientRect(), x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
    previewAim(+b.dataset.slot,-1);
    b.style.setProperty('--rotY',(x-.5)*17+'deg');b.style.setProperty('--rotX',(.5-y)*13+'deg');
    b.style.setProperty('--mx',100-x*100+'%');b.style.setProperty('--my',100-y*100+'%');
    return;
  }
  if(e.pointerId!==drag.id)return;
  if(!drag.ghost && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
  if(!drag.ghost){
    const sz=drag.button.getBoundingClientRect(), copy=drag.button.cloneNode(true);
    copy.className='move ghost';copy.setAttribute('aria-hidden','true');
    copy.removeAttribute('data-slot');copy.tabIndex=-1;
    copy.style.width=Math.max(80,sz.width*.81)+'px';
    document.body.append(copy);drag.ghost=copy;drag.button.classList.add('dragging');
    Booth.play('pick');
  }
  const g=drag.ghost;
  Foil.trail(e.clientX,e.clientY+20,cardArt[state.players[0].hand[drag.slot]][1]);
  g.style.left=e.clientX-g.offsetWidth/2+'px';
  g.style.top=e.clientY-g.offsetHeight*.6+'px';
  const over=document.elementFromPoint(e.clientX,e.clientY);
  let into=over?.closest('.slot')?.dataset.beat;
  if(over?.closest('#queue') && into===undefined)into=e.clientX<$('#swap').getBoundingClientRect().left?0:1;
  if(over?.closest('#arena')) into=picks[0]===undefined?0:1;
  if(phase==='cut' && into!==undefined)into=1;
  drag.into=into===undefined?-1:Number(into);
  previewAim(drag.slot,drag.into);
  slot.forEach((el,n)=>el.classList.toggle('drop',n===drag.into));
};
hand.onpointerout=e=>{
  const b=e.target.closest('.move');
  if(b&&!b.contains(e.relatedTarget)){b.style.removeProperty('--rotX');b.style.removeProperty('--rotY');if(!drag)clearAim();}
};
hand.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const {ghost,slot:i,into}=drag;
  const from=ghost?.getBoundingClientRect();
  stopDrag();
  if(ghost && into>=0)pick(i,into,from);
};
hand.onlostpointercapture=hand.onpointercancel=stopDrag;
window.addEventListener('blur',()=>{stopDrag();clearAim();});
window.addEventListener('resize',clearAim);
hand.onclick=e=>{
  if(e.detail && performance.now()<suppressUntil)return;
  const b=e.target.closest('.move'); if(b)pick(+b.dataset.slot);
};

function announcement(beat,before) {
  const p=beat.state.players;
  if (p.some((x,i)=>!x.hp&&before.players[i].hp)) return 'ko';
  if (beat.blocked[0] && !beat.damage[0]) return 'block';
  if (beat.combo[0] && beat.cards[0] && Roar.cards[beat.cards[0]].hit) return 'combo';
  if (beat.state.air!==before.air) return beat.state.air===0?'air':'steal';
  if (beat.healed[0]) return 'heal';
  if (beat.cards[0]==='slam' && beat.damage.some(Boolean)) return 'slam';
  return beat.damage.some(Boolean)?'hit':beat.blocked.some(Boolean)?'block':'hype';
}
function stats(b,i,before) {
  const stars=b.state.players[i].stars-before.players[i].stars;
  return [b.damage[i]&&'−'+b.damage[i]+' '+t('HP'),b.healed[i]&&'+'+b.healed[i]+' '+t('HP'),b.blocked[i]&&t('Block')+' '+b.blocked[i],stars&&'+'+stars+' ★'].filter(Boolean).join('  ');
}

function place(el) {
  const r=el.getBoundingClientRect(), bounds=arena.getBoundingClientRect();
  return [(r.x+r.width*.5-bounds.x)/bounds.width,(r.y+r.height*.5-bounds.y)/bounds.height];
}
async function reveal(b,before,n,token,replay=false) {
  const cinematic=replay||slow;
  const travel=replay&&!Stage.reduce()?660:cinematic?248:129;
  const pause=replay?time:wait;
  const result=b.state,old=before.air;
  // The third role only sees this beat. A replay is always an entirely local performance.
  const isFinal=!!result.result||!!(before.circuit&&!result.players[0].hp);
  const payoff=n===1&&session.boast?.round===state.round;
  const writer=!replay && slow && !isFinal && !payoff && !b.eruption && castIds?.[2], language=L10n.lang;
  let collecting=!!writer;
  const valid=()=>collecting && epoch===token && L10n.lang===language && !document.hidden;
  const moves=b.cards.map((id,i)=>id&&Circuit.effect(before,i,id,b.combo[i],n));
  const attack=moves.map(card=>card?.hit||0);
  const lead=seats.filter(i=>attack[i]).sort((a,c)=>attack[c]-attack[a])[0];
  const strike=b.damage.some(Boolean),blocked=b.blocked.some(Boolean);
  const shots=[];
  for(const i of seats)if(attack[i]){
    for(const j of seats)if((i===old)!==(j===old) && before.players[j].hp)shots.push({i,j});
  }
  // Evaluate per-hit guards before crediting either challenger for shared damage.
  const connects=({i,j})=>b.damage[j] &&
    attack[i]>moves[j].block;
  const landed=shots.filter(connects);
  const combo=landed.some(({i})=>b.combo[i]);
  const lit=b.cards.map((id,i)=>!!id&&Packs.active(before,i,id,b.combo[i],n));
  const caster=lit.some(Boolean)?lit.indexOf(true):b.cards.findIndex(id=>Packs.index(id)>=0);
  const element=caster<0?-1:Elements.packOf(b.cards[caster]);
  const ordinary=!!state.mic && !isFinal && !combo && !perfect && !b.eruption && !payoff &&
    before.bossPhase===result.bossPhase && result.players.every((p,i)=>p.hp||!before.players[i].hp);
  const active=chosen()[n];
  const speed=replay?.43:slow?1:1.85;
  if(!replay){
    setPhase('reveal');
    if(!n && perfect)extraCall('charge',0);
  }
  $('#signals').replaceChildren();
  revealLabels=()=>{
    readout(n?t('Closer!'):t('Opener!'),n?t('Second cards revealed together.'):t('All three openers are locked.'));
    $('#tip').textContent=t('On air · {0} hits every challenger.',fighter(old));
  };
  revealLabels();
  go.disabled=true;go.textContent=t('On air…');
  if(!replay)slot[n].classList.add('armed');
  Booth.play('flip');
  if(replay)Voltage.focusOn(lead??old,'perfect');
  if(!replay && slow && n && combo){
    const attacker=landed.find(({i})=>b.combo[i]).i;
    Show.combo(attacker,b.cards[attacker]);
  }
  b.cards.forEach((id,i)=>{
    if(!id)return;
    burst(i,()=>(lit[i]?'✦ ':'')+t(Roar.cards[id].name)+(b.combo[i]?' +':''),'reveal'+(b.combo[i]?' power':''),cardArt[id][1],replay?1390:slow?910:480);
    if(attack[i])Stage.play(i,'look');
  });
  if(!replay&&active!==undefined&&b.cards[0]){
    hand.children[active].classList.add('played');
    if(slow)Foil.fire(active,slot[n],cardArt[b.cards[0]][1]);
    if(slow && (!combo||!n))Show.deal(slot[n],b.cards[0],cardArt[b.cards[0]][0]);
  }
  const reaction=writer?Rival.comment(host,b,before,writer,language,valid):null;
  await pause(ordinary?180:230);
  if(epoch!==token)return;
  b.cards.forEach((id,i)=>{
    if(!id)return;
    const c=Roar.cards[id];
    const action=c.hit?'wind':c.block?'guard':'buff';
    const facing=i===1 && old!==1 ? Math.sign(old-1):0;
    Stage.play(i,action,facing,speed);
    if(Packs.index(id)>=0&&!c.hit)Impact.charm(Stage.point(i),id,lit[i]);
    else{
      if(c.block) Impact.shield(Stage.point(i),b.blocked[i]);
      if(b.healed[i])Impact.heal(Stage.point(i));
    }
  });
  if(lead!==undefined){
    if(element<0)Booth.play(effectName(lead));
    if(cinematic)Foley.crowd('build');
  }
  await pause(replay?610:ordinary?335:400);
  if(epoch!==token)return;
  if(element>=0){
    Foley.spell(element,lit[caster],false);
    if(lit[caster])BurstFX.cast($('#squall'),element,Stage.point(caster),replay?1.42:slow?1:.66);
  }
  if(lead!==undefined){
    if(element<0)Booth.play('whoosh');
    attack.forEach((v,i)=>{if(v)Stage.play(i,'fire',i===1&&old!==1?Math.sign(old-1):0,speed);});
    let featured=false;
    for(const {i,j} of shots){
      const a=Stage.point(i),dest=Stage.point(j);
      a[0]+=Math.sign(j-i)*.07;
      if(cinematic && !featured && i===lead && Packs.index(b.cards[i])<0){
        Impact.signature(L10n.role(i),a,dest,travel);
        featured=true;
      }
      Impact.launch(a,dest,b.cards[i],travel,b.combo[i],lit[i]);
    }
  }
  await pause(replay?travel:248);
  if(epoch!==token)return;
  if(element>=0)Foley.spell(element,lit[caster],true);
  if(strike) Booth.play(combo?'combo':'hit');
  if(blocked) Booth.play('block');
  if(!strike&&!blocked) Booth.play(b.healed.some(Boolean)?'heal':'crowd');
  if(strike) Stage.shake(combo?9:5);
  drawSeats(result,before);
  const line=announcement(b,before);
  const {key:cue,crowd}=PlayByPlay.beat(b,before,history);
  if(b.eruption){
    Stage.shake(b.reflected===2?6:10);
    if(!Stage.reduce()){
      const apex=Stage.point(1);apex[1]=.04;
      Impact.launch(apex,Stage.point(0),'shell',255,true);
      if(b.reflected)Impact.launch(Stage.point(0),Stage.point(1),'bolt',368,true);
    }
  }
  const specialCall=()=>b.eruption?(b.reflected?t('Reflected {0}!',b.reflected):t('Eruption!')):b.reboot?fighter(b.reboot.indexOf(2))+' · '+t('Reboot!'):
    result.bossPhase===2&&before.bossPhase===1?t('The boss is furious!'):
    result.rescues>before.rescues?t('{0} boats saved',result.rescues):
    before.circuit&&before.event===1&&!n?t('No camera star on openers.'):'';
  if(!replay&&before.circuit){
    ribbon(result);
    if(lit[caster]&&!specialCall()&&!result.result&&slow&&!payoff&&!combo){
      Voltage.stamp(Elements.shout(element),t(Roar.cards[b.cards[caster]].name),Elements.colors[element],890);
    }
    if(specialCall()&&!result.result)Voltage.stamp(specialCall(),'',b.reboot?'#ff734a':'#ffe572',slow?1080:540);
  }
  const victim=b.damage.indexOf(Math.max(...b.damage));
  const knockout=result.players.some((p,i)=>!p.hp && before.players[i].hp);
  const hitType=knockout?'ko':perfect?'perfect':combo?'combo':'hit';
  if(cinematic && strike){
    const destruction=cue==='double'?'double':hitType;
    Voltage.punch(victim,hitType);
    if(!replay)Skyline.hit(victim,destruction);
    Demolition.hit(victim,destruction);
    Stage.hitStop(knockout?112:combo||perfect?83:44);
  }
  result.players.forEach((p,i)=>{
    const at=Stage.point(i);
    if(!before.players[i].hp)return;
    if(!p.hp)Impact.ko(at);
    if(b.damage[i]){
      Impact.hit(at,b.damage[i],shots.some(s=>s.j===i && b.combo[s.i]));
      Stage.play(i,'hurt',i===old?(i===2?1:-1):Math.sign(i-old),speed);
    }else if(b.blocked[i]) Impact.shield(at,b.blocked[i]);
    const delta=stats(b,i,before);
    if(!delta)return;
    const color=b.damage[i]?'#ff755c':b.blocked[i]?'#76e8ff':b.healed[i]?'#80fd7c':'#ffe157';
    const tag=burst(i,()=>{
      const extra=stats(b,i,before).split('  ');
      return extra[0]+'<small>'+extra.slice(1).join(' · ')+'</small>';
    },'smash',color,1080);
    if(cinematic && !Stage.reduce()){
      tag.style.animationDelay='105ms';
      tag.style.animationFillMode='both';
      const plate=$('#seats').children[i].querySelector('.plate');
      if(b.damage[i])animate(plate,[{translate:'-50% 0'},{translate:'-50% 9%'},{translate:'-50% -4%'},{translate:'-50% 0'}],255,65);
    }
    const stars=p.stars-before.players[i].stars;
    if(stars)Impact.star(at,place($('#seats').children[i].querySelector('.rating')),stars);
  });
  if(cinematic && strike){
    Impact.smash(Stage.point(victim),hitType,24);
    animate($('#control'),[{filter:'brightness(1)'},{filter:'brightness(1.48)'},{filter:'brightness(1)'}],210);
    for(const [j,card] of [...hand.children].entries()){
      animate(card,[{translate:'0 0'},{translate:'0 -4%',offset:.3},{translate:'0 1.5%',offset:.65},{translate:'0 0'}],240,42*Math.abs(j-victim*2));
    }
  }
  if(replay){
    await time(575);
    if(epoch!==token)return;
    const win=result.result?.winner;
    if(result.air!==old)Impact.transfer(Stage.point(old),Stage.point(result.air));
    const claim=session.boast;
    const decisive=claim?.round===before.round && claim.beat===n;
    Foley.crowd(cue==='double'?'double':result.result?'win':'take');
    const title=decisive?t(claim.won?'Called it!':'Call missed!'):cue==='double'?t('Double K.O.!!'):
      win!=null?t('{0} wins!',fighter(win)):result.result?t('Final scores'):specialCall()||t(n?'Closer!':'Opener!');
    Voltage.stamp(title,decisive?Mic.info(claim.id).name:t('Round {0}',before.round),'#ffe141',1450);
    if(win!=null)Impact.confetti(Stage.point(win));
    await time(1480);
    return;
  }
  last=()=>specialCall()||(result.doom&&result.players[result.air].stars===12?fighter(result.air)+' · 12 ★':null)||(result.players[result.air].hp?t(result.air!==old?'{0} stole the camera. +1 star!':'{0} held the camera. +1 star!',fighter(result.air)):t('Everyone is out!'));
  revealLabels=()=>{
    readout(cue==='double' && L10n.lang==='zh'?t('Double knockout!'):voice(line),last());
    $('#tip').textContent=b.cards.map((id,i)=>id?(innerWidth>760?fighter(i)+' · ':'')+t(Roar.cards[id].name):'').filter(Boolean).join('   /   ');
  };
  revealLabels();
  const record={before,b,n,cue,cut:n===1&&replacement!==undefined,standIns};
  history.push(record);
  slot[n].classList.remove('armed');slot[n].classList.add('played');
  await wait(ordinary?215:330);
  if(epoch!==token)return;
  if(result.air!==old){
    Booth.play('steal');
    Impact.transfer(Stage.point(old),Stage.point(result.air));
  }
  if (narration==='arena' && slow && performance.now()<openerEnds) {
    await wait(openerEnds-performance.now());
    if(epoch!==token)return;
  }
  if(slow && !result.result){
    const winners=landed.map(s=>s.i).filter(i=>result.players[i].hp);
    const bragger=winners.includes(result.air)?result.air:winners.find(i=>i!==lastJab)??winners[0];
    const defender=seats.find(i=>b.blocked[i]&&!b.damage[i]&&result.players[i].hp);
    const boast=bragger!=null && (lastJab!==bragger||!n);
    if(boast||(!strike&&defender!=null)){
      const actor=boast?bragger:defender;
      if(boast)lastJab=actor;
      await wait(ordinary?125:268);
      if(epoch!==token)return;
      const ms=banter(actor,boast?'hit':'guard');
      if(ms)await wait(ms+80);
      if(epoch!==token)return;
    }
  }
  if(crowd)Foley.crowd(crowd);
  if(cue==='double')Voltage.stamp(t('Double K.O.!!'),'','#ffdb28',slow?1600:520,slow?270:0);
  if(slow&&!isFinal){
    const owner=result.players[result.air];
    const adlib=result.air!==old && owner.hp && line!=='ko'?t('{0} takes the spotlight!',fighter(result.air)):
      line==='block' && b.blocked[0] && !b.damage[0]?t('{0} blocked! Not a scratch!',b.blocked[0]):
      line==='hit'?t('{0} damage! What a hit!',Math.max(...b.damage)):'';
    let extra='';
    if(writer){
      $('#tip').textContent=t('Announcer')+' · '+writer+' …';
      extra=await reaction;
      if(epoch!==token)return;
      if(!valid())extra='';
      collecting=false;
      if(dialog.open)await wait(0);
      if(epoch!==token)return;
      if(language!==L10n.lang)extra='';
      record.comment=extra;
      revealLabels();
      if(extra && (narration==='pack'||narration==='arena'))
        $('#tip').textContent=writer+' · '+extra;
    }
    const settlement=payoff?Mic.call(state,session.boast.won?'success':'failure'):'';
    const playByPlay=settlement || extra || specialCall() || (lit[caster]?Elements.line(b.cards[caster]):'') || (ringside && narration==='device' ? Sideline.beat(b,before,cue):'');
    Booth.call(line,false,adlib,callKey(cue),playByPlay,writer);
  }
  const hold=narration==='arena' ? Ringside[callKey(cue)].ms+50 : narration==='device' ? 1880 : 1340;
  // The final call follows immediately after scoring. Do not double-read a verdict.
  const resting=isFinal?675:ordinary&&narration!=='arena'&&narration!=='pack'?Math.round(hold*.61):hold;
  await wait(slow?resting:ordinary?590:880);
  if(epoch===token && slow && narration==='device'){
    // Allow cold local inference and slow speech profiles to finish.
    await Studio.waitForEnd(10000);
    if(epoch===token && dialog.open)await wait(0);
  }
}
function freezeHand() {
  stopDrag();
  for (const b of [...hand.children,...slot,$('#swap')])b.disabled=true;
}
async function battle() {
  if(phase==='done'){ if(game.hasAttribute('data-replaying'))return;again(true);Booth.play('flip');return; }
  if(phase==='cut'){
    freezeHand();go.disabled=true;
    if(replacement!==undefined) Booth.play('lock');
    awaiting?.();awaiting=null;return;
  }
  if(phase==='model'){
    epoch++;delete game.dataset.perfect;setPhase('pick');
    if(ai==='model')host.ai.cancel().catch(()=>{});
    choice();readout(t('Cancelled'),t('Your picks are still here.'));return;
  }
  if(phase!=='pick')return;
  if(state.mic&&!picks.length){League.open('quick');return}
  if(state.players[0].hp && (picks[0]===undefined||picks[1]===undefined)){ assist();return; }
  castIds=ai==='roles'?Lineup.ids(host):null;
  standIns=[];
  if(ai==='roles'&&!castIds){
    openPanel('settings');message(t('Assign two rivals in Cove first.'));return;
  }
  const token=++epoch, before=state;
  perfect=Voltage.consume();
  game.toggleAttribute('data-perfect',perfect);
  if (!openerEnds || history.length || narration!=='arena') Booth.stop();
  Booth.init();Booth.play('lock');freezeHand();
  let plans;
  if(ai==='roles'){
    setPhase('model');
    go.textContent=t('Cancel');
    const response=await Rival.cast(host,before,castIds,()=>token===epoch,i=>{
      readout(t('{0} is thinking…',fighter(i)),castIds[i-1]);
      $('#tip').textContent=t('AI lineup')+' · '+roleNames();
    });
    if(token!==epoch)return;
    plans=response.plans;
    standIns=response.fallback;
    if(standIns.length)message(t('Local AI took over for {0}.',standIns.map(fighter).join(' / ')));
  }else if(ai==='model'){
    setPhase('model');
    go.textContent=t('Cancel');readout(t('Local model'),t('Waiting for rival moves…'));
    try {plans=await Rival.plan(host,before);}
    catch {
      if(token!==epoch)return;
      delete game.dataset.perfect;
      setPhase('pick');choice();readout(t('No move received'),t('Retry or choose fast AI in the menu.'));return;
    }
    if(token!==epoch)return;
  }else plans=rivals.slice();
  plans[0]=before.players[0].hp?[...picks]:null;
  Voltage.launch(perfect);
  const opener=Roar.preview(before,plans);
  await reveal(opener,before,0,token);
  if(epoch!==token)return;
  if(!opener.state.result && opener.state.players[0].hp && opener.state.cutAvailable) {
    afterOpener=opener.state;
    setPhase('cut');
    armed=1;choice();
    if(perfect){
      for(const i of [1,2])if(afterOpener.players[i].hp){
        const type=Roar.cards[before.players[i].hand[plans[i][1]]].type;
        burst(i,()=>t('Closer · {0}',typeName(type)),'intel '+type,paint[i],0);
      }
      Booth.play('flip');
    }
    Stage.play(0,'look');
    Show.cut();
    extraCall('cut',840);
    await new Promise(resolve=>awaiting=resolve);
    if(epoch!==token)return;
    armed=-1;Booth.stop();
  }
  const round=Roar.play(before,plans,{cut:replacement});
  const refill=chosen();
  const finalBeat=round.beats.at(-1);
  // Grade the public final beat, never a hypothetical refill after the puzzle.
  if(session.puzzle||before.circuit&&!round.state.result&&!round.state.players[0].hp){
    const clear=session.puzzle&&(session.mode==='rehearsal'?Rehearsals:Puzzles).won(session.puzzle,round);
    if(clear&&session.mode==='rewind'){
      const p=session.puzzle;
      session.review=()=>Puzzles.review(p,refill);
    }
    const result={winner:clear?0:null,reason:!session.puzzle?'down':clear?'clear':'miss'};
    round.state={...finalBeat.state,result};
    finalBeat.state=round.state;
    if(!round.beats[1])opener.state.result=result;
  }
  const boast=Mic.resolve(before,round);
  if(boast)session.boast={...boast,round:before.round};
  if(round.beats[1])await reveal(round.beats[1],opener.state,1,token);
  if(epoch!==token)return;
  state=round.state;
  if(boast?.won)Season.stamp(session,boast.id);
  if(state.result)Season.finish(session,state,history,before,[refill,plans[1],plans[2]]);
  perfect=false;
  delete game.dataset.perfect;
  next();render(false,state.result?[]:refill);
  if(!state.result){
    if(boast){
      const foe=state.players[1].hp?1:2;
      Voltage.stamp(t(boast.won?'Called it!':'Call missed!'),Mic.info(boast.id).name,boast.won?'#ffe431':'#ff534d',1210);
      burst(foe,()=>Mic.retort(before,foe,boast.won),'talk banter',paint[foe],1850);
      if(boast.won)Impact.confetti(Stage.point(0));
    }else if(state.circuit&&!before.unlocked[0]&&state.unlocked[0]){
      Voltage.stamp(t(state.branches?'Evolution':'Special ready!'),t(Roar.cards[Circuit.special(state,0)].name),'#66ffff',1600);
      Stage.play(0,'boast');Booth.play('combo');
    }
    extraCall('next',1150);
  }
  if(state.result) {
    const won=state.result.winner===0;
    Booth.play(won?'win':'lose');
    if(state.result.winner!==null)Foley.crowd('win');
    const caption=boast?(boast.won?Mic.call(before,won?'win':'loss'):Mic.call(before,'failure')+' '+t(won?'You win!':'Try again')):session.puzzle?(won?session.review?.()||session.puzzle.answer:t('Try another pair.')):
      state.circuit?(won&&state.stop===2?t(state.doom?'Crater champion!':'Belt won!'):state.result.winner!=null?t('{0} wins!',fighter(state.result.winner)):t('Try again')):'';
    const cue=session.puzzle?(won?'hype':'wrap'):callKey(PlayByPlay.verdict(state.result));
    Booth.call(won?(session.crew[0]?'hype':'win'):'wrap',false,null,cue,caption,castIds?.[2]);
  }
}
go.onclick=battle;

// Re-stage one public beat from the comic or finishing reel. Never draw, ask a rival, read aloud or change history.
function restoreFinal(){
  epoch++;
  delete game.dataset.replaying;
  Demolition.clear();Voltage.clear();Impact.clear();BurstFX.clear();Show.clear();
  drawSeats(state);
  $('#signals').replaceChildren();
  choice();
}
reel.onclick=()=>highlight(history.length-1);
async function highlight(index){
  if(phase!=='done'||!history.length)return;
  if(game.hasAttribute('data-replaying')){restoreFinal();return;}
  const token=++epoch,{b,before,n}=history[index];
  Voltage.clear();Impact.clear();BurstFX.clear();Show.clear();Booth.stop();
  game.dataset.replaying='';
  reel.querySelector('span').textContent=t('Live replay');
  reel.dataset.tip=t('Close');
  drawSeats(before);ribbon(before);
  await reveal(b,before,n,token,true);
  if(epoch===token)restoreFinal();
};

function openPanel(name) {
  Voltage.cancel();
  clearAim();
  tab=name;
  const locked=phase==='reveal'||phase==='model';
  const body=$('#body');
  $('#notice').textContent='';
  $('#title').textContent={rules:t('How to play'),settings:t('Game menu'),sound:t('Sound studio'),recap:t('Play by play'),reset:t('New match?'),trial:t('Double K.O.')}[name];
  if(name==='rules') body.innerHTML=`
    ${session.puzzle?'<p>'+session.puzzle.loss+'</p><p>'+t('Tap a slot, then a card to replace it.')+'</p>':
      state.circuit?'<p>'+t(Circuit.goal(state)?.text||'Win at 12 stars or be the last survivor. After eight rounds, stars then HP decide.')+'</p>'+(state.event!=null?'<p>'+t(Circuit.events[state.event].text)+'</p>':'')+'<p>'+t('Signature')+' · '+t('One use from round 4 or a round starting at 6 HP or less.')+'</p>':
      state.challenge?`<p>${t('<b>Double K.O.</b> Stay alive and drop both rivals on the same beat by the end of round three. An early single knockout ends the attempt. Stars still break camera ties. Each retry starts with the same deal.')}</p>`:`<p>${t('You are <b>Riptide</b>. Win with 12 stars or be the last monster standing. After eight rounds, stars win, then HP. Exact ties are draws.')}</p>`}
    ${Elements.notes(state)}
    ${state.mic?'<h3>'+t('Call Your Shot')+'</h3><p>'+t('Announce a goal once. Both rivals hear it. Succeed to earn a cover stamp and a trade next round.')+'</p>':''}
    <h3>${t('1. Pick two in order')}</h3>
    <p>${t('Everyone reveals their first card together, then their second. Choose Hit + Show in either order to boost the second card’s first effect by one. The two used cards are replaced.')}</p>
    <h3>${t('2. Steal the camera')}</h3>
    <p>${t('Both challengers attack the monster On Air. It hits both back. Healing happens first, up to 12 HP. Block reduces each hit for that beat.')}</p>
    <p>${t('The highest surviving hit that gets through takes the camera. Ties favor fewer stars, then lower HP, then rotating seats.')}</p>
    <h3>${t('3. Stay on air')}</h3>
    <p>${t('Whoever holds the camera after each beat earns <b>+1 star</b>. A knockout ends that monster’s turn immediately.')}</p>
    <p>${t('Try <b>Mega Slam → Force Field</b>. Steal the spotlight, then block up to four damage per hit.')}</p>
    <h3>${t('Scout and make a Wild Cut')}</h3>
    <p>${t('Tap a fast AI rival before committing to see the type of its first card. You can scout one rival each round. In model mode, tapping plays a taunt instead.')}</p>
    <p>${t('After the opener, choose a spare card and press Use cut to swap out the closer. You can do this once per match. Keep card saves your swap. Rival moves stay locked.')}</p>
    <p>${t('Quick pick suggests two cards. Pair up fills a missing slot. Tap the arrows to reverse the order before you fight.')}</p>
    <p>${t('Drag an attack to see its targets and power before blocks. A closer targets whoever has the camera after the opener, so its attack preview waits for that reveal.')}</p>
    <p>${t('Hold Fight and release in blue to scout both closers during a Wild Cut.')}</p>
    <button class="hot" data-close>${t('Got it')}</button>`;
  if(name==='rules'&&state.circuit&&!session.puzzle&&state.event===1){
    const paragraphs=body.querySelectorAll('h3+p');
    paragraphs[2].textContent=t('No camera star on openers.')+' '+t('The biggest unblocked hit takes the camera. The holder earns a star and hits both rivals next.');
  }
  if(name==='rules'&&session.puzzle){
    const scoutSection=body.querySelectorAll('h3')[3];
    while(scoutSection?.nextElementSibling&&!scoutSection.nextElementSibling.matches('button'))scoutSection.nextElementSibling.remove();
    scoutSection?.remove();
  }
  if (name==='settings') {
    body.innerHTML=`<h3>${t('Rivals')}</h3>
    <select aria-label="${t('Opponent mode')}" id="brain" ${session.puzzle||state.challenge||locked||phase==='cut'||scouted>=0||phase==='done'?'disabled':''}><option value="fast">${t('Fast local AI')}</option>${canModel?`<option value="model">${t('Cove on-device model')}</option>`:''}${host?.ui?.getContext?`<option value="roles">${t('Cove · 2–3 roles')}</option>`:''}</select>
    <div id="lineup"></div>
    <p>${scouted>=0?t('Switch opponents next round after scouting.')+' ':''}${session.puzzle?t('Moves are locked. No new model calls.'):state.circuit?t('Two rival slots and an optional announcer. Neither rival sees your cards.'):t('King Kelvin plays for knockouts. Octoflux plays for stars. Neither sees your picks.')}</p>
    <p id="legacyMode">${state.challenge?t('The challenge uses the same deal and fast local AI every time. Choose New match for a regular eight-round game.'):canModel?t('The model option asks your on-device model to choose from four legal sequences for each rival when you lock in.'):t('Fast AI scores 20 possible moves per rival. For local language models, open this game in Cove with on-device generation.')}</p>
    <div class="line"><span id="speedLabel">${t('Quick reveals without live calls')}</span><button id="speed" type="button" role="switch" aria-labelledby="speedLabel" aria-checked="${!slow}" ${locked?'disabled':''}><i></i></button></div>
    <p>${session.puzzle?t('Tap a slot, then a card to replace it.'):state.circuit?t('Use 1–6 to pick cards. Enter confirms.'):t('Use 1–5 to pick cards and Enter to lock in. Drag to either slot or tap to select. Tap again to undo.')}</p>
    <button class="hot" id="reset" ${phase==='model'?'disabled':''}>${t('New match')}</button>
    <button class="minor" id="trial" ${phase==='model'?'disabled':''}>${state.challenge?t('Restart challenge'):t('Double K.O. challenge')}</button>`;
    const brain=$('#brain'), area=$('#lineup');
    brain.value=ai;
    function roster(){
      area.hidden=!!session.puzzle||state.challenge || (!!host?.ui?.getContext && ai!=='roles');
      $('#legacyMode').hidden=ai==='roles'||!!session.puzzle||!!state.circuit;
      if(!area.hidden)Lineup.mount(area,host,brain.disabled,()=>{
        if(phase==='pick' && ai==='roles' && !brain.disabled)choice(true);
      });
    }
    roster();
    brain.onchange=e=>{standardAI=ai=e.target.value; roster();render();};
    $('#speed').onclick=e=>{
      slow=!slow;
      e.currentTarget.setAttribute('aria-checked',String(!slow));
      Booth.play('pick');
    };
    $('#reset').onclick=()=>openPanel('reset');
    $('#trial').onclick=()=>openPanel('trial');
  }
  if(name==='reset'||name==='trial') {
    const trial=name==='trial';
    body.innerHTML=(trial?`<p>${t('Survive and knock out both rivals on the same beat within three rounds. Retry the same deal against fast AI. Try to steal the camera first.')}</p>`:'')+
      `<p>${t('This ends the current match and clears its history.')}</p><div class="line"><button class="minor" data-close>${t('Keep playing')}</button><button class="minor" id="confirm">`+(trial?t('Start challenge'):t('Deal again'))+'</button></div>';
    $('#confirm').onclick=()=>{ dialog.close(); if(trial||state.challenge)fresh(trial);else again(false); };
  }
  if(name==='recap') {
    const beats=[...history].reverse();
    body.innerHTML=history.length ? beats.map(({before,b,n})=>`<h3>${t('Round {0} · Beat {1}',before.round,n+1)}${b.state.cutAvailable===false&&before.cutAvailable?' · '+t('Wild Cut'):''}</h3>${b.cards.map((id,i)=>id?`<p>${fighter(i)} · <b>${t(Roar.cards[id].name)}${b.combo[i]?' +':''}</b> · ${stats(b,i,before)||t('No change')}</p>`:'').join('')}<p>${t('On air after this beat')} · ${b.state.players[b.state.air].hp ? fighter(b.state.air):t('Nobody')}</p>`).join(''):`<p>${t('Lock in two cards to see the first reveal here.')}</p>`;
    body.querySelectorAll('h3').forEach((heading,index)=>{
      const {comment,standIns}=beats[index];
      for(const line of [comment,standIns?.length?t('Local AI took over for {0}.',standIns.map(fighter).join(' / ')):'']){
        if(!line)continue;
        const p=document.createElement('p');
        p.className='ringside';p.textContent=line;
        heading.after(p);
      }
    });
  }
  if(name==='sound') soundPanel(body,locked);
  if (!dialog.open) dialog.showModal();
  Score.panel(true);
  dialog.scrollTop=0;
}
function soundPanel(body,locked) {
  const mode=Studio.voiceMode();
  const managed=Studio.engine()==='managed';
  const processed=narration==='arena'||narration==='pack'||(narration==='device'&&Studio.canCrush());
  const note=mode==='off' ? t('Enable live commentary for this copy.') : managed?t('Use the installed Cove speech model for live calls.'):t('Use a local English voice.');
  body.innerHTML=`
   <div class="line" id="musicControl"><label for="music">${t('Music')}<small>Neon Rumble</small></label>
    <button id="muteMusic" class="minor">${icon('audio')}</button>
    <input id="music" type="range" min="0" max="100" value="${Math.round(Score.level*100)}"></div>
   <label class="line">${t('Effects')} <input type="range" id="mix" min="0" max="100" value="${Math.round(fx*100)}"></label>
   <label class="line">${t('Announcer')} <select id="voice">${L10n.lang==='zh'?`<option value="arena">${t('Cove arena mix')}</option>`:''}${mode!=='none'?`<option value="device">${t(managed?'Local TTS model':'Device TTS')}</option>`:''}<option value="pack">${t('Recorded calls')}</option><option value="off">${t('Captions only')}</option></select></label>
   <p>${narration==='arena'?t('Voiced on this Mac with Cove MeloTTS. Mixed with crowd reactions and a short stadium echo.'):narration==='device'?note:narration==='pack'?t('Twelve original calls are stored with the game.'):t('Captions only')}</p>
   ${processed?`<div id="crusher">
     <label for="grit">${t('Voice grit')} <output id="gritLabel" for="grit"></output></label>
     <div class="gritstrip" aria-hidden="true">${'<i></i>'.repeat(9)}</div>
     <input id="grit" type="range" min="0" max="100" step="1" value="${Math.round(Booth.grit*100)}">
     <button id="tryGrit" type="button" ${locked?'disabled':''}>▶ ${t('Preview')}</button>
     </div>`:narration==='device'&&L10n.lang==='zh'?`<button id="arenaMix" class="minor">${t('Use arena mix for bitcrushing')}</button>`:''}
   ${host && (mode==='auto'||mode==='off')?`<button class="minor" id="permit">${t(mode==='off'?'Allow automatic device speech':'Turn off automatic device speech')}</button>`:''}
   ${['arena','device'].includes(narration)?`<div class="line" id="pace"><span id="paceLabel">${t('Commentary pace')}</span><div role="group" aria-labelledby="paceLabel"><button type="button" aria-pressed="${ringside}">${t('Ringside')}</button><button type="button" aria-pressed="${!ringside}">${t('Highlights')}</button></div></div>`:''}
   <h3>${t('Sound check')}</h3>
   <div class="testpad">${[t('Shark combo'),t('Lion guard'),t('Octopus steal'),t('Crowd'),t('Card flip'),t('Announcer')].map((label,i)=>`<button class="minor" data-demo="${i}" ${locked?'disabled':''}>${label}</button>`).join('')}</div>
   <p>${locked?t('Sound checks are available between rounds.'):mode==='manual'&&narration==='device'?t('This host reviews each device call. Use Announcer to try it.'):t('Tap a monster to hear its move.')}</p>
   <button class="hot" data-close>${t('Back to arena')}</button>`;
  const pace=all('#pace button');
  pace.forEach((button,n)=>button.onclick=()=>{
    ringside=!n;
    clearTimeout(extraTimer);
    pace.forEach((item,i)=>item.setAttribute('aria-pressed',String(n===i)));
    try{localStorage.setItem('roarcast.broadcast',n?'highlights':'ringside');}catch{}
    Booth.play('pick');
  });
  if(processed){
    const slider=$('#grit');
    const update=()=>{
      $('#gritLabel').textContent=+slider.value?slider.value+'%':t('Clean');
      slider.setAttribute('aria-valuetext',$('#gritLabel').textContent);
      $('#crusher').style.setProperty('--amount',slider.value+'%');
    };
    update();
    slider.oninput=()=>{Booth.setGrit(+slider.value/100);update();};
    $('#tryGrit').onclick=()=>{demo(5);};
  }
  if($('#arenaMix'))$('#arenaMix').onclick=()=>{chooseVoice('arena',true);soundPanel(body,locked);};
  const updateMusic=()=>{
    const b=$('#muteMusic');
    b.dataset.tip=t(Score.muted?'Play music':'Mute music');
    b.setAttribute('aria-label',b.dataset.tip);
    b.setAttribute('aria-pressed',Score.muted);
    $('#music').value=Math.round(Score.level*100);
  };
  updateMusic();
  $('#muteMusic').onclick=()=>{Booth.init();Score.toggle();updateMusic();};
  $('#music').oninput=e=>{Booth.init();Score.volume(+e.target.value/100);updateMusic();};
  if(narration==='device' && !host && Studio.hasVoice()){
    const row=document.createElement('label');
    row.className='line';
    row.textContent=t('Local voice');
    const choices=document.createElement('select');
    choices.id='timbre';
    Studio.candidates().forEach((name,index)=>choices.add(new Option(name,String(index))));
    choices.value=String(Studio.selection());
    choices.onchange=()=>Studio.select(+choices.value);
    row.append(choices);
    $('#voice').closest('label').after(row);
  }
  $('#mix').oninput=e=>{ fx=+e.target.value/100; Foley.volume(fx); };
  $('#voice').value=narration;
  $('#voice').onchange=async e=>{
    const next=e.target.value;
    if(next==='device' && Studio.voiceMode()==='off') await Studio.toggleVoice();
    if(next==='device' && Studio.voiceMode()==='off') {
      e.target.value=narration;
      message(t('Enable local voice playback to use device TTS.'));
      return;
    }
    chooseVoice(next,true);
    soundPanel(body,locked);
  };
  if ($('#permit')) $('#permit').onclick=async()=>{
    await Studio.toggleVoice();
    if(Studio.voiceMode()==='auto')chooseVoice('device',true);
    if(Studio.voiceMode()==='off'&&narration==='device') Booth.stop();
    voiceBadge();
    soundPanel(body,locked);
  };
  all('[data-demo]').forEach(b=>b.onclick=()=>demo(+b.dataset.demo));
}
function demo(id) {
  const stamp=++sample;
  Booth.init(); Booth.stop();
  Foley.mute(true); Foley.mute(false);
  const later=(t,fn)=>setTimeout(()=>{if(stamp===sample && dialog.open) fn();},t);
  if (id>=3) {
    if(id===5) {
      Booth.call('round',true);
      if(narration==='arena')Foley.crowd('take');
    } else if(id===3) Foley.crowd('double');
    else Booth.play('flip');
    return;
  }
  Booth.play(['shark','lion','octopus'][id]);
  later(410,()=>Booth.play('whoosh'));
  later(610,()=>Booth.play(['combo','block','steal'][id]));
  later(965,()=>{
    Foley.crowd(id===0?'double':'take');
    const featured=id===0 && L10n.lang==='zh';
    Booth.call(['slam','block','steal'][id],true,null,featured?'double':undefined);
  });
}
dialog.onclick=e=>{
  if(e.target.closest('[data-close],.close')) dialog.close();
};
dialog.onclose=()=>{
  Score.panel(false);
  dialogResume?.(); dialogResume=null;
  if(tab==='sound' && phase!=='reveal') {
    sample++;
    Booth.stop(); Foley.mute(true); Foley.mute(false);
  }
  tab='';
};
all('[data-open]').forEach(b=>b.onclick=()=>{
  if(b.dataset.open==='sound' && Studio.busy)Booth.stop();
  openPanel(b.dataset.open);
});
document.addEventListener('keydown',e=>{
  if(!League.hidden()||dialog.open||e.ctrlKey||e.metaKey||e.altKey||e.repeat) return;
  if(/^[1-6]$/.test(e.key)&&Number(e.key)<=hand.children.length) {
    e.preventDefault();
    if(['pick','cut'].includes(phase) && !drag) {
      pick(Number(e.key)-1);
      go.focus({preventScroll:true});
    }
  }
  if (e.key==='Escape') {
    if(Studio.busy)Booth.stop();
    if(game.hasAttribute('data-replaying'))restoreFinal();
    Voltage.cancel();stopDrag();return;
  }
  if(e.key==='Enter' && (document.activeElement===document.body || document.activeElement.closest('.move,#swap,.slot,.fighter') && !document.activeElement.matches(':focus-visible')) && !go.disabled) {
    e.preventDefault(); go.click();
  }
});
const staticLabels=all('nav [data-open],#swap,#summary,#hand,#arena,dialog .close').map(node=>
  [node,node.getAttribute('aria-label'),node.getAttribute('data-tip')]);
function localizeStatic() {
  $('#home span').textContent=t('Modes')+' ❯';
  for(const [node,label,title] of staticLabels){
    if(label)node.setAttribute('aria-label',t(label));
    if(title)node.dataset.tip=t(title);
  }
  if($('#airText'))$('#airText').textContent=t('On Air');
  else $('#air').lastChild.textContent=' '+t('On Air');
}
localizeStatic();
function voiceBadge(){
  const button=$('[data-open="sound"]');
  const pending=narration==='device' && Studio.voiceMode()==='off';
  button.classList.toggle('permission',pending);
  button.classList.toggle('silent',narration==='off');
  const enable=$('#enable');
  enable.hidden=!pending;
  enable.textContent=t('Enable commentary');
}
$('#enable').onclick=async()=>{
  await Studio.toggleVoice();
  voiceBadge();
  if(Studio.voiceMode()==='auto' && state?.round===1 && !history.length)Booth.call('round',true);
};
window.addEventListener('roarlanguage',()=>{
  localizeStatic();
  if(!state)return;
  if (narration==='off') Booth.stop();
  else chooseVoice(voiceChoices.get(L10n.lang)??defaultVoice());
  stopDrag();
  clearAim();
  drawSeats(visibleBoard,null,false,true);
  for(const node of all('#signals .comic')){
    const label=burstLabels.get(node);
    if(label)node.innerHTML=label();
  }
  const played=all('#hand .played').map(b=>+b.dataset.slot);
  const classes=slot.map(b=>b.className);
  hand.innerHTML=state.players[0].hand.map(cardHtml).join('');
  if(phase==='reveal'||phase==='model'){
    showQueue();
    slot.forEach((b,i)=>{b.className=classes[i];});
    for(const i of played)hand.children[i]?.classList.add('played');
    $('#cutInfo').innerHTML=session.puzzle?'↺ '+t('Rewind'):icon('zap')+t(state.cutAvailable?state.cutsLeft===2?'Wild Cut ×2':'Wild Cut ×1':'Wild Cut used');
    if(phase==='reveal'){
      go.textContent=t('On air…');
      revealLabels();
    }else{
      go.textContent=t('Cancel');
      readout(t('Local model'),t('Waiting for rival moves…'));
    }
  }else if(game.hasAttribute('data-replaying')){
    reel.querySelector('span').textContent=t('Live replay');
    reel.dataset.tip=t('Close');
    revealLabels();
  }else choice(true);
  if(phase==='reveal'||phase==='model')ribbon(visibleBoard);
  if(dialog.open&&tab)openPanel(tab);
});
async function start() {
  let connected=null;
  if(host) {
    try {
      await host.ready;
      connected=host;
      canModel=host.supports?.('ai.generateLocal')===true;
    } catch { connected={}; message(t('Reopen in Cove to enable host features.')); }
  }
  await Season.init(connected);
  League.init((mode,arg)=>fresh(mode==='double',mode,arg),()=>({session,state,phase,history,afterOpener}),onTactic);
  Impact.init($('#fx'));
  Studio.init(connected,message,playing=>{
    Booth.duck(playing?6:0);
    game.toggleAttribute('data-speaking',playing);
  },Booth.meter,talking);
  chooseVoice(defaultVoice());
  connected?.ui?.onContextChange?.(voiceBadge);
  Foley.volume(fx);
  fresh(game.hasAttribute('data-challenge'));
  if(game.hasAttribute('data-lobby'))League.open();
  else League.close();
}
start();
})();
