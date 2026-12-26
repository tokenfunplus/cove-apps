// A single switchboard for the arena, tour checkpoints, practice and the field guide.
globalThis.League=(()=>{
 'use strict';
 const $=s=>document.querySelector(s),ui=$('#league'),game=$('#game'),{t}=L10n;
 const screens={packs:'Card packs',doom:'Doom Tour',mic:'Call Your Shot',quick:'Quick pick',trade:'Free trade',gallery:'Cover gallery',strip:'Match comic',home:'The League',arcade:'Arcade',tour:'World Tour',book:'Monster Book',episodes:'Rewind',daily:'Daily',info:'Objective'};
 const art=['#40efff','#ffb339','#ef6cff','#ff4f95','#fb5433','#4affce','#ff6134'];
 const about=['Fast fists. Bite back to recover while attacking.','Read the opener and turn a shield into a star.','Play to the crowd and steal a close finish.','This lightning fox turns a combo into a burst of stars.','The armored broadcaster enters overdrive at 6 HP.','A lightning bat who can heal while punching.','At half health the volcano erupts on every closer.'];
 let pack=null,inspect=0,origin='home';
 let react,branch=null,give=-1;
 let play,get,started=false,page='home',hero=0,chapter=0,details=0,previous=null,infoHint=false,restarting=false;
 const entries=['World Tour','Arcade','Rewind','Daily','Classic','Double K.O.'];
 const badge=(n,label)=>'<span class="chip">'+(n===null?'':n+' ')+label+'</span>';
 const name=id=>t(Circuit.names[id]);
 const card=id=>Roar.cards[Circuit.specials[id]];
 const avatar=(i,pose=0)=>'<i aria-hidden="true" class="portrait" style="--unit:var(--sheet'+i+');--x:'+(pose%4*100/3)+'%;--y:'+Math.floor(pose/4)*50+'%"></i>';
 const unlocked=i=>i<3||i===5||i===3&&Season.nova();
 const hidden=i=>i===3?!Season.nova():(i===4||i===6)&&!Season.data.seen[i];
 const click=(act,label,cls='primary',extra='')=>'<button class="'+cls+'" data-act="'+act+'" '+extra+'>'+label+'</button>';
 const go=(mode,label)=>click('start-'+mode,t(label));
 const track=()=>Season.data.clears.filter(Boolean).length;
 const belt=()=>'<span class="belt-shape" aria-hidden="true"><i>★</i></span>';
 const resume=()=>{
  if(!started)return;
  Elements.leave();
  ui.hidden=true;game.inert=false;Score.panel(false);
  const focus=previous?.isConnected&&game.contains(previous)&&!previous.disabled?previous:$('#home');
  focus.focus({preventScroll:true});
 };
 function close(){
  Elements.leave();ui.hidden=true;game.inert=false;started=true;Score.panel(false);
 }
 function launch(mode,arg){close();play(mode,arg)}
 function switcher(){
  return '<div class="lang-row" role="group" aria-label="'+t('Language')+'">'+['zh','ja','ko','en'].map((lang,i)=>click('lang-'+lang,['&#20013;','&#26085;','&#54620;','EN'][i],'tiny','lang="'+lang+'" aria-pressed="'+(lang===L10n.lang)+'"')).join('')+'</div>';
 }
 function header(){
  return '<div class="league-top">'+(page==='home'?'<div class="brand" aria-label="Roarcast"></div>':click('back','❮ '+t('Back'),'return'))+
   '<div class="league-id">'+(page==='home'?badge('★',track()+'/12')+badge('◆',Season.data.belts+' '+t('Belt')):'<h2>'+t(screens[page])+'</h2>')+'</div>'+
   switcher()+(started?click('resume','✕','leave','aria-label="'+t('Resume')+'"'):'')+'</div>';
 }
 function home(){
  const d=Season.data;
  return '<div class="programs"><button class="headliner tempest" data-act="doom">'+avatar(6,7)+'<div class="poster">'+
   badge('★ '+d.crowns,t('Crater City'))+'<h2>'+t('Doom Tour')+'</h2><p>'+t('Pick your path through five cities. Bring down Caldera before the sixth bell.')+'</p><strong>'+t(d.doom?'Continue tour':'Choose a monster')+' ❯</strong></div></button>'+
   [['arcade',1,5,10,t('Call Your Shot')],['episodes',2,2,3,track()+' / 12'],['daily',3,0,5,d.day===Puzzles.dayKey()?t('Cleared'):t('One new finish every day.')],['book',-1,3,11,t('Signature')]].map(([route,n,i,frame,subtitle])=>
    '<button class="program '+route+'" data-act="'+route+'" style="--tone:'+art[i]+'">'+avatar(i,frame)+'<strong>'+t(n===-1?'Monster Book':entries[n])+'</strong><small>'+subtitle+'</small></button>').join('')+
   '</div><div class="classics">'+click('packs','ϟ '+t('Card packs'),'legacy new-packs')+click('tour','◆ '+t('World Tour'),'legacy')+click('gallery','✦ '+t('Cover gallery'),'legacy')+click('start-classic','✦ '+t('Classic'),'legacy')+click('start-double','⚡ '+t('Double K.O.'),'legacy')+
   (started?click('resume','▶ '+t('Resume'),'legacy resume'):'')+'</div>';
 }
 function roster(book){
  return '<div class="roster">'+(book?[0,1,2,3,5,4,6]:page==='tour'?[0,1,2,3]:[0,1,2,3,5]).map(i=>click((book?'view-':'hero-')+i,avatar(i,0)+'<strong>'+(hidden(i)?'???':name(i))+'</strong>', 'minihero'+(hidden(i)?' unknown':''),'style="--tone:'+art[i]+'" aria-pressed="'+((book?details:hero)===i)+'"')).join('')+'</div>';
 }
 function profile(book){
  const d=Season.data,id=book?details:hero,secret=hidden(id),c=card(id);
  const desc=secret?t(id===3?'Clear all three stunts or win a belt to unlock Nova.':id===6?'Reach Crater City to discover Caldera.':'Reach the final tour stop to discover the boss.'):t(about[id]);
  return '<div class="dossier" style="--tone:'+art[id]+'"><div class="portrait-box'+(secret?' unknown':'')+'">'+avatar(id,book?11:5)+(d.belts&&d.wear&&id!==4&&id!==6&&!secret?belt():'')+'</div>'+
   '<div class="bio"><h2>'+(secret?t('Locked'):name(id))+'</h2><p>'+desc+'</p>'+
   (secret?'':(id!==4&&id!==6&&page!=='tour'?paths(id,book):'<p class="power"><b>ϟ '+t(c.name)+'</b> · '+t(c.text)+'</p>')+'<small>'+t('One use from round 4 or a round starting at 6 HP or less.')+'</small>')+
   (book?(!secret?'<div class="numbers">'+(id===4||id===6?'':badge(d.plays[id],t('Matches'))+badge(d.wins[id],t('Wins'))+badge(d.specials[id],t('Specials played')))+badge(d.grudges[id],t('Grudge'))+'</div>':'')+
    (d.belts?click('belt',t(d.wear?'Remove belt':'Wear belt'),'outline'):''):
    !secret?'<div class="rowbtn">'+(page==='tour'?'':Elements.entry(pack))+go(page,t(page==='tour'||page==='doom'?'Start tour':'Start fight'))+'</div>':'')+'</div></div>';
 }
 function paths(id,book){
  if(!Evolution.branches[id]||page==='tour')return '';
  const options=Evolution.branches[id];
  const personal=Evolution.basics[id].map(k=>Roar.cards[k]);
  const form=branch==null?null:options[branch];
  const offered=page==='arcade'||book?[card(id),...options]:options;
  const branchId=c=>options.indexOf(c)<0?2:options.indexOf(c);
  return '<div class="evolution"><h3>'+t('Evolution')+'</h3><div class="paths">'+offered.map(c=>
    click('path-'+branchId(c),'<b>'+t(c.name)+'</b><small>'+t(c.text)+'</small>','path','aria-pressed="'+(branchId(c)===(branch??2))+'"')).join('')+
    '</div><small class="kit">'+(form?'<b>'+t('Personal cards')+'</b> · '+personal.map(c=>t(c.name)+' ('+t(c.text)+')').join(' / '):t('Standard deck'))+'</small></div>';
 }
 function route(){
  const d=Season.data.doom;
  if(!d)return roster(false)+profile(false);
  if(restarting)return '<div class="notes"><h2>'+t('Restart tour')+'</h2><p>'+t('Replace the Doom Tour checkpoint? Your other tour and collection are safe.')+'</p><div class="rowbtn">'+click('stay',t('Continue tour'))+click('reset-doom',t('Restart tour'),'outline')+'</div></div>';
  const opts=Apocalypse.options(d.seed,d.stop),city=d.choice==null?null:opts[d.choice];
  const start=d.stop===0||d.perk!==null,kit=Evolution.branches[d.hero][d.branch];
  const preview=city==null?null:Apocalypse.create(d.hero,d.seed,d);
  const versus=preview?'<div class="versus">'+preview.crew.slice(1).map((id,i)=>{
   const move=Roar.cards[Circuit.special(preview,i+1)];
   return '<div class="opponent" style="--tone:'+art[id]+'">'+avatar(id,0)+
     '<span><b>'+name(id)+'</b><small>ϟ '+t(move.name)+(preview.pack==null?'':'<br>'+Elements.title(preview.packs[i+1]))+'</small></span></div>';
  }).join('')+'</div>':'';
  const grid=[0,1,2].map(i=>{
   const id=i===2?4:d.path[i]??(i===d.stop?city:null);
   return '<div class="leg'+(i===d.stop?' here':'')+'"><b>'+(d.stop>i?'✓':'0'+(i+1))+' · '+(id!=null?t(Apocalypse.cities[id].name):t('Choose a city'))+'</b></div>';
  }).join('');
  const poster=(n,index)=>{
   const c=Apocalypse.cities[n],side=d.stop===2?6:d.hero;
   const desc='<i class="pan city-'+n+'"></i>'+avatar(side,n===4?10:5+n%3)+'<span class="city-notes"><b>'+t(c.name)+'</b><small>'+t(c.text)+'</small></span>';
   return city===null?click('city-'+index,desc,'venue'):'<div class="venue">'+desc+'</div>';
  };
  return '<div class="itinerary">'+grid+'</div><div class="route-title"><strong>'+name(d.hero)+' / '+t(kit.name)+(d.pack==null?'':' / '+Elements.title(d.pack))+'</strong><span>'+t(city==null?'Choose a city':start?'Ready':'Pick an upgrade')+'</span></div>'+
    (city==null?'<div class="destinations">'+opts.map(poster).join('')+'</div>':'<div class="destinations locked">'+poster(city,d.choice)+'<div class="pit">'+
    (start?'<h3>'+t('Rivals')+'</h3>'+versus+(d.perk!=null?'<small>'+t(Circuit.perks[d.perk].text)+'</small>':'')+click('fight-doom',t('Start fight')+' ❯'):
     '<h3>'+t('Pick an upgrade')+'</h3>'+Circuit.perks.map((p,i)=>click('doomperk-'+i,'<b>'+t(p.name)+'</b><small>'+t(p.text)+'</small>','upgrade')).join(''))+'</div></div>')+
     click('restart',t('Restart tour'),'tour-restart');
 }
 function rehearsalList(){
  return '<div class="drills">'+Array.from({length:Rehearsals.count},(_,i)=>{
   const p=Rehearsals.deal(i);
   return click('rehearsal-'+i,avatar(p.crew[0],[7,5,10][i%3])+'<span><b>'+(Season.data.drills&(1<<i)?'✓ ':'')+'0'+(i+1)+' · '+p.title+'</b><small>'+p.loss+'</small></span>','drill','style="--tone:'+art[p.crew[0]]+'"');
  }).join('')+'</div>';
 }
 function gallery(){
  return '<div class="tabs covers">'+Issues.heroes.map(i=>click('cover-'+i,(hidden(i)?'???':name(i))+' · '+(Season.data.covers[i].toString(2).split('1').length-1)+'/6','outline','aria-pressed="'+(details===i)+'"')).join('')+'</div>'+Issues.gallery(details,Season.data.covers[details]);
 }
 function tactic(){
  const {session:s,state:b}=get(),hand=b.players[0].hand;
  const move=id=>'<b>'+t(Roar.cards[id].name)+'</b><small>'+t(Roar.cards[id].text)+'</small>'+(Packs.bonus(id)?'<small class="trait">'+Elements.label(id)+'</small>':'');
  const take=Mic.trades(b);
  if(page==='trade'&&take)return '<div class="notes trade"><h3>'+t('Give up one card')+'</h3><div class="trade-row">'+take.slots.map(i=>click('give-'+i,move(hand[i]),'path','aria-pressed="'+(give===i)+'"')).join('')+'</div><h3>'+t('Take one card')+'</h3><div class="trade-row">'+take.cards.map((id,i)=>click('take-'+i,move(id),'path',give<0?'disabled':'')).join('')+'</div><p>'+t('Free until you lock in. Keeps your Wild Cut.')+'</p></div>';
  const mic=page==='mic';
  const choices=mic?Mic.offers(b).map((id,i)=>{
   const c=Mic.info(id);
   return click('declare-'+id,avatar(s.crew[0],i?10:5)+'<span><em>0'+(i+1)+'</em><b>'+c.name+'</b><small>'+c.goal+'</small></span>','pick-tile');
  }):Mic.quick(b).map(({pair,reason,type},i)=>click('suggest-'+i,avatar(s.crew[0],type==='hit'?7:4)+'<span><em>'+t(type)+'</em><b>'+pair.map(j=>t(Roar.cards[hand[j]].name)).join(' → ')+'</b><small>'+reason+'</small></span>','pick-tile'));
  return '<p class="guide">'+t(mic?'Announce a goal once. Both rivals hear it. Succeed to earn a cover stamp and a trade next round.':'Pick a pair to preview. You can still edit both cards.')+'</p><div class="tactic" style="--tone:'+art[s.crew[0]]+'">'+choices.join('')+'</div>'+click('resume',t('Back to arena'),'outline');
 }
 function tour(){
  const a=Season.data.tour;
  const steps='<div class="itinerary">'+Circuit.goals.map((x,i)=>'<div class="leg '+(i===(a?.stop??0)?'here':'')+'"><b>'+(i<(a?.stop??0)?'✓':'0'+(i+1))+' · '+t(x.name)+'</b><p>'+t(x.text)+'</p></div>').join('')+'</div>';
  if(!a)return steps+roster(false)+profile(false);
  if(restarting)return '<div class="notes"><h2>'+t('Restart tour')+'</h2><p>'+t('Start over at the harbor? Your tour checkpoint will be lost. Your belt, book and puzzles are safe.')+'</p><div class="rowbtn">'+click('stay',t('Continue tour'))+click('reset-tour',t('Restart tour'),'outline')+'</div></div>';
  const event=Circuit.events[a.event],choice=a.stop>0&&a.perk===null;
  return steps+'<div class="dossier tourintro" style="--tone:'+art[a.stop===2?4:a.hero]+'"><div class="portrait-box">'+avatar(a.stop===2?4:a.hero,6)+'</div><div class="bio">'+badge(null,name(a.hero))+'<h2>'+t(Circuit.goals[a.stop].name)+'</h2>'+
   '<p><b>'+t('City event')+' · '+t(event.name)+'</b> '+t(event.text)+'</p>'+
   (a.stop===2?'<p>'+t('Overdrive adds 1 to each attack.')+' '+t(about[4])+'</p>':'')+
   (choice?'<h3>'+t('Pick an upgrade')+'</h3><small>'+t('This upgrade lasts for the next match.')+'</small><div class="rowbtn">'+Circuit.perks.map((p,i)=>click('perk-'+i,'<b>'+t(p.name)+'</b><small>'+t(p.text)+'</small>','upgrade')).join('')+'</div>':
    (a.perk!==null?'<p>ϟ '+t(Circuit.perks[a.perk].name)+'</p>':'')+go('tour','Start fight'))+'<div>'+click('restart',t('Restart tour'),'tour-restart')+'</div></div></div>';
 }
 function episodes(){
  const labels=[0,1,2].map(name).concat(t('Stunts'),t('Call Your Shot'));
  return '<p class="guide">'+t('Rival cards are face up. Change your pair and win this round.')+'</p><div class="tabs">'+labels.map((n,i)=>click('chapter-'+i,n,'outline','aria-pressed="'+(i===chapter)+'"')).join('')+'</div>'+
  (chapter===4?rehearsalList():'<div class="reels">'+[0,1,2].map(i=>{
   const n=chapter*3+i,deal=Puzzles.episode(n),id=deal.crew[0];
   return click('case-'+n,avatar(id,[4,6,11][i])+'<b>'+(Season.data.clears[n]?'✓ ':'')+String(n+1).padStart(2,'0')+' · '+deal.title+'</b><small>'+deal.loss+'</small>','case','style="--tone:'+art[id]+'"');
  }).join('')+'</div>');
 }
 function daily(){
  const deal=Puzzles.daily(),id=deal.crew[0];
  return '<div class="dossier" style="--tone:'+art[id]+'"><div class="portrait-box">'+avatar(id,7)+'</div><div class="bio">'+badge(null,new Date().toLocaleDateString(L10n.lang,{month:'long',day:'numeric'}))+
    '<h2>'+name(id)+'</h2><p>'+deal.loss+'</p><p>'+t('Moves are locked. No new model calls.')+'</p><div class="numbers">'+badge('★',t('{0} day streak',Season.data.day>=Puzzles.dayKey()-1?Season.data.streak:0))+'</div>'+go('daily',Season.data.day===Puzzles.dayKey()?'Replay puzzle':'Start fight')+'</div></div>';
 }
 function info(){
  const {session:s,state,phase,afterOpener}=get(),b=phase==='cut'?afterOpener:state,p=s.puzzle,goal=Circuit.goal(b);
  const rivals=[1,2].map(i=>{const tell=Adaptive.tell(b,i);return tell?'<p><b>'+L10n.name(i)+' · '+tell.text+'</b> '+tell.hint+'</p>':''}).join('');
  const e=Circuit.events[b.event],c=b.circuit?Roar.cards[Circuit.special(b,0)]:card(s.crew[0]);
  return '<div class="notes"><h2>'+(p?p.title:t(goal?.name||'Arcade'))+'</h2>'+
   (p?'<p>'+p.loss+'</p><p>'+t('Moves are locked. No new model calls.')+'</p><p>'+t('Tap a slot, then a card to replace it.')+'</p>'+
    (b.result?.winner===0?'<b>'+(s.review?.()||p.answer)+'</b>':infoHint?'<p class="gold">'+p.hint+'</p>':click('hint',t('Hint'),'outline')):
   (goal?'<p>'+t(goal.text)+'</p>'+(b.doom?'<p class="gold">'+t(Apocalypse.warning(b))+'</p>':'<p><b>'+t(e.name)+'</b> '+t(e.text)+'</p>')+(!b.doom&&b.stop===2?'<p>'+t(about[4])+' '+t('Overdrive adds 1 to each attack.')+'</p>':'')+(b.perk!=null?'<p>'+t(Circuit.perks[b.perk].text)+'</p>':''):'<p>'+t('Win at 12 stars or be the last survivor. After eight rounds, stars then HP decide.')+'</p>')+
    Elements.notes(b)+(Mic.active(b)?'<p class="gold">'+Mic.info(b.mic.id).goal+'</p>':'')+'<p><b>'+t(c.name)+' · '+t(c.text)+'</b> '+t('One use from round 4 or a round starting at 6 HP or less.')+'</p><h3>'+t('Rival tells')+'</h3>'+rivals+'<p>'+t('Signal an attack before scouting. The camera holder will try to block. Once per match.')+'</p><p>'+t('Only public moves shape rival habits. Win to build grudges. Lose to cool them.')+'</p>')+
   '<p>'+t('The biggest unblocked hit takes the camera. The holder earns a star and hits both rivals next.')+'</p>'+click('resume',t('Back to arena'))+'</div>';
 }
 function draw(){
  const {session,state,history}=get();
  Elements.leave();
  const view=page==='packs'?Elements.view(inspect,origin==='home',pack):page==='doom'?route():page==='gallery'?gallery():page==='strip'?Issues.strip(session,state,history):['mic','quick','trade'].includes(page)?tactic():page==='home'?home():page==='tour'?tour():page==='arcade'?roster(false)+profile(false):page==='book'?roster(true)+profile(true):page==='episodes'?episodes():page==='daily'?daily():info();
  ui.dataset.screen=page;
  ui.innerHTML='<div class="league-wrap">'+header()+view+(Season.writable?'':'<p class="nosave">'+t('No save available')+'</p>')+'</div>';
 }
 function open(next='home'){
  if(ui.hidden){previous=document.activeElement;Booth.stop();Score.panel(true);game.inert=true;ui.hidden=false}
  hero=Season.pickHero(Season.data.hero);
  pack=Season.data.pack;
  if(next==='tour'&&hero===5)hero=0;
  details=hero;page=next;give=-1;branch=page==='doom'?0:Season.data.forms[hero];infoHint=false;restarting=false;
  draw();ui.scrollTop=0;ui.focus({preventScroll:true});
 }
 function restorePicks(target){
  page=target;draw();ui.scrollTop=0;
  (ui.querySelector('[data-act="packs"]')||ui).focus({preventScroll:true});
 }
 function back(){if(page==='packs')return restorePicks(origin);if(restarting)return open(page);if(['info','mic','quick','trade','strip'].includes(page)||page==='home'&&started)resume();else open('home')}
 ui.onclick=e=>{
  const key=e.target.closest('button')?.dataset.act;if(!key)return;
  Booth.init();Booth.play('pick');
  const [action,str]=key.split('-'),n=+str;
  if(action==='packs'){
   origin=page;inspect=pack??0;page='packs';draw();ui.scrollTop=0;
   ui.querySelector('[data-act="suit-'+inspect+'"]').focus({preventScroll:true});return;
  }
  if(action==='demo')return Elements.demo(inspect,n);
  if(action==='suit'){inspect=n;draw();ui.querySelector('[data-act="'+key+'"]').focus({preventScroll:true});return}
  if(action==='equip'||action==='unpack'){
   pack=action==='equip'?inspect:null;
   Season.data.pack=pack;Season.save();
   if(origin==='home')return open(action==='equip'?'arcade':'home');
   return restorePicks(origin);
  }
  if(action==='resume')return resume();
  if(action==='back')return back();
  if(action==='lang'){
   if(L10n.lang!==str){
    $('#language').value=str;
    $('#language').dispatchEvent(new Event('change'));
    ui.querySelector('[data-act="'+key+'"]')?.focus({preventScroll:true});
   }
   return;
  }
  if(action==='restart'||action==='stay'){restarting=action==='restart';draw();ui.scrollTop=0;return}
  if(key==='reset-doom'&&restarting){
   const {session,state}=get();
   if(session.mode==='doom'||session.mode==='rewind'&&state.doom)started=false;
   Season.data.doom=null;Season.save();open('doom');return;
  }
  if(key==='reset-tour'&&restarting){
    const {session,state}=get();
    if(session.mode==='tour'||session.mode==='rewind'&&!state.doom&&state.stop!=null)started=false;
    Season.data.tour=null;Season.save();open('tour');return;
  }
  if(['declare','suggest','take','highlight'].includes(action)){resume();react(action,n,give);return}
  if(action==='hero'){hero=n;branch=page==='doom'?0:Season.data.forms[n];if(unlocked(n))Booth.play(['shark','lion','octopus','flip','hit','combo'][n])}
  else if(action==='view'||action==='cover'){details=n;branch=Season.data.forms[n]??0}
  else if(action==='give')give=n;
  else if(action==='path')branch=n===2?null:n;
  else if(action==='rehearsal')return launch('rehearsal',n);
  else if(action==='city'){Season.chooseCity(n);ui.scrollTop=0}
  else if(action==='doomperk')return launch('doom',{perk:n});
  else if(key==='fight-doom')return launch('doom');
  else if(action==='chapter')chapter=n;
  else if(action==='case')return launch('episode',n);
  else if(action==='belt'){Season.data.wear=!Season.data.wear;Season.save();game.toggleAttribute('data-belt',Season.data.wear&&Season.data.belts>0)}
  else if(action==='hint')infoHint=true;
  else if(action==='start'){
   if(str==='doom'){Season.beginDoom(hero,branch,pack);return open('doom')}
   if(str==='arcade')return launch(str,{hero,branch,pack});
   if(str==='tour'&&!Season.data.tour){Season.checkpoint(hero,0);return open('tour')}
   return launch(str,hero);
  }
  else if(action==='perk')return launch('tour',{perk:n});
  else return open(action);
  draw();ui.querySelector('[data-act="'+key+'"]')?.focus({preventScroll:true});
 };
 ui.tabIndex=-1;
 window.addEventListener('roarlanguage',()=>{if(!ui.hidden)draw()});
 document.addEventListener('keydown',e=>{
  if(ui.hidden)return;
  if(e.key==='Escape'){e.preventDefault();back()}
  if(e.key==='Tab'){
   const items=ui.querySelectorAll('button:not(:disabled)');
   if(!items.length)return;
   if(e.shiftKey&&(document.activeElement===items[0]||document.activeElement===ui)){e.preventDefault();items[items.length-1].focus()}
   else if(!e.shiftKey&&document.activeElement===items[items.length-1]){e.preventDefault();items[0].focus()}
  }
 });
 function init(start,read,actions){
  react=actions;
  play=start;get=read;
  document.querySelectorAll('#sheets img').forEach((img,i)=>document.documentElement.style.setProperty('--sheet'+i,'url("'+img.src+'")'));
  document.documentElement.style.setProperty('--brand','url("'+$('#home img').src+'")');
  $('#home').onclick=()=>{if(!['pick','done','cut'].includes(get().phase)||game.hasAttribute('data-replaying'))return;open()};
 }
 return {init,open,close,hidden:()=>ui.hidden};
})();
