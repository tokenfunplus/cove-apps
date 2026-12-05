import {initLanguage, language, localizeTree, setText} from './language-ui.js';
import {translate} from './translate.js';
import {passageLog} from './ferry-log.js';
import {mountVoyageMenu, renderFerryLog} from './voyage-menu.js';
import {mountBellPassage} from './bell-passage.js';
import {formatRecord} from './record-format.js';
import {activeFormation,formationHint,elitePositions} from './tactics.js';
import {levelProgress,experienceForLevel} from './growth.js';
import {drawItem} from './equipment-art.js';
import {openSave,readMusic,writeMusic} from './save.js';
import {mountMusic} from './music.js';
import {newRun,tiles,tileAt,residentsHere,safePath,visit,claim,purchase,commissionLights,actOnTile,revisit,describe,lightLamp,encounter,canQuickFight,quickFight,undoDoor,canBindSeal,bindSeal,outpostResult} from './adventure.js';
import {floorName,floorHint,chapter,regions,foe,enemyTiles,doors,treasure,keeperLevelRanges,harborSignals} from './world.js';
import {people,personById} from './people.js';
import {blades,shields,wares,offerEffect,forecast,stallName,ownedWeapons,equipWeapon,spareWeaponForecasts} from './market.js';
import {mapReading} from './map-reading.js';
import {weaponAffixText} from './equipment.js';
import {bellPhase,resolveMelee,salvageAttackHint,survivalHint} from './combat.js';
import {lighthouse,plotFloor,keeperHit} from './map-art.js';
import {paintStall} from './folk-art.js';
import {drawDuel} from './duel-art.js';
import {roster} from './bestiary.js';
import {heroCombatStyle,drawFieldClash,drawHeroTechnique,drawWeaponImpact} from './combat-art.js';
import {floorGuards,approachNote,chapterNote,hasOriginalQuest,sealLead,stationNames,landmarkDone} from './campaign.js';
import {drawKeeper} from './keeper-art.js';
import {drawColossus} from './bell-colossus.js';
import {drawRegionalKeeper,regionalSize} from './regional-keepers.js';
import {showGuide} from './guide.js';
import {shipParts,branchReward,canRestore,paymentLabel,availableParts,restoredParts,drawFerry,runningLights} from './salvage.js';

const $=id=>document.getElementById(id), modal=$('encounter'), contents=$('contents');
const menu=$('game-menu'),menuButtons=[...document.querySelectorAll('[data-menu]')];
const menuTitles={floor:'关卡',hero:'角色',people:'人物'};
let store,state,revision,busy=false,menuPage=null,peopleTab='local',activePerson=null,animation=0;
let selected=null,finishFight=null;
let nextBell=null, victoryTimer;
let music;
const passage=mountBellPassage($('bell-passage'),bell=>music?.ringBell(bell));
const voyage=mountVoyageMenu({change,render,paused:value=>music?.setPaused(value),blocked:()=>busy||menu.open||modal.open});
function mapMusic(){
 if(state)music?.scene(state.floor,$('homecoming').hidden?'explore':'victory');
}
const text=(id,value)=>setText($(id),value);
const node=(tag,value,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;n.textContent=value;return n;};
function button(label,fn,cls){const b=node('button',label,cls);b.type='button';b.onclick=fn;return b;}
function showStatus(message){
 text('status',message);
 $('status').scrollTop=0;
}
function feedback(msg){
 showStatus(msg);
 if(voyage.active){text('voyage-error',msg);return;}
 const container=modal.open?contents:menu.open?$('menu-body'):null;
 if(!container)return;
 const id=modal.open?'notice':'menu-notice';
 let notice=$(id);
 if(!notice){notice=node('p','','message');notice.id=id;notice.setAttribute('role','status');container.append(notice);}
 setText(notice,msg);
}
function resetEncounter(){
 clearTimeout(victoryTimer);nextBell=null;
 mapMusic();
 finishFight=null;activePerson=null;animation++;
 $('combat-result').hidden=true;modal.setAttribute('aria-labelledby','dialog-title');
}
function close(){
 if(modal.open)modal.close();
 if(finishFight)render();
 resetEncounter();
}
function dismissEncounter(){
 if(finishFight){finishFight();return;}
 if(nextBell){nextBell();return;}
 if(!$('combat-result').hidden){close();$('map').focus({preventScroll:true});return;}
 close();
}
$('close').onclick=dismissEncounter;
modal.addEventListener('cancel',e=>{e.preventDefault();dismissEncounter();});
$('result-continue').onclick=dismissEncounter;
function openDialog(portrait=false){
 if(menu.open)closeMenu();
 modal.classList.remove('atlas');$('portrait').hidden=!portrait;if(!modal.open){modal.scrollTop=0;modal.showModal();}
}
function heading(title,subtitle=''){
 const h=node('div','','dialog-head'),name=node('h2',title);name.id='dialog-title';h.append(name,node('small',subtitle));return h;
}
function showMenu(page){
 if(!state||busy||modal.open)return;
 menuPage=page;
 const trigger=menuButtons.find(b=>b.dataset.menu===page);
 text('menu-title',menuTitles[page]);
 for(const section of menu.querySelectorAll('[data-menu-page]'))section.hidden=section.dataset.menuPage!==page;
 for(const b of menuButtons)b.setAttribute('aria-expanded',String(b===trigger));
 $('menu-notice')?.remove();
 renderMenu();
 trigger.focus({preventScroll:true});
 menu.showModal();
 menu.scrollTop=0;
 $('menu-close').focus({preventScroll:true});
}
function closeMenu(focus){
 if(!menu.open)return;
 const trigger=menuButtons.find(b=>b.dataset.menu===menuPage);
 menu.close();menuPage=null;
 trigger.setAttribute('aria-expanded','false');
 (focus||trigger).focus({preventScroll:true});
}
async function travel(floor){
 if(await change(s=>revisit(s,floor)))closeMenu($('map'));
}
function renderFloorMenu(){
 const f=state.floor,z=chapter(f),summary=$('floor-summary'),book=$('floor-book');
 summary.replaceChildren(node('h3',floorName(f)+' · '+regions[z].name),node('p',regions[z].lore,'muted'));
 summary.append(node('h3','渡船的消息'),node('p',state.finished?passageLog(5):harborSignals[state.bosses.length]));
 renderFerryLog(summary,state,(bell,trigger)=>passage.show(bell,'返回航迹',trigger));
 const approach=approachNote(state,f),quest=sealLead(state),formation=activeFormation(state);
 const hints=[approach,formation&&formationHint(formation)];
 if(f!==5)hints.push(quest);
 hints.push(branchReward(state,f));
 if(runningLights.floors.includes(f)&&!state.ferryLights)hints.push('白芥在本层为末班船安装双舷灯。');
 if(f!==3&&!chapterNote(state,f)&&!approach)hints.push(floorHint(f));
 for(const hint of new Set(hints.filter(Boolean)))summary.append(node('p',hint,'hint'));
 if(f===5&&state.etched.includes(0)&&!state.seals.includes(0))summary.append(button('前往 3F 印室',()=>travel(3)));
 if(f===3&&state.highest===5&&state.seals.includes(0))summary.append(button('带印返回 5F',()=>travel(5)));
 const list=node('div','','floor-list');
 for(let i=1;i<=state.highest;i++){
  const b=button(i+'F',()=>travel(i));b.title=floorName(i);
  if(i===f)b.setAttribute('aria-current','location');
  list.append(b);
 }
 book.replaceChildren(list);
 if(globalThis.cove?.supports('chat.addToDraft'))book.prepend(button(selected!==null&&enemyTiles.includes(tileAt(state,selected))?'把这场交锋附到聊天草稿':'把当前楼层附到聊天草稿',async()=>{
  try{await cove.chat.addToDraft(formatRecord(describe(state,selected),language()));feedback('已附到聊天草稿。');}catch(e){feedback(e.message);}
 }));
}
const keyCounts=()=> '铜钥 '+state.keys.y+' · 靛钥 '+state.keys.b+' · 绯钥 '+state.keys.r;
function renderHeroMenu(){
 const gear=$('gear');gear.replaceChildren();
 for(const [slot,label,id,stat,tiers] of [['weapon','武器','blade','攻击',blades],['shield','护具','shield','防御',shields]]){
  const item=state.gear[slot],row=node('div','','equipment-slot'),icon=node('canvas',''),copy=node('div','','equipment-copy');
  icon.setAttribute('aria-hidden','true');drawItem(icon,id,Math.max(0,tiers.indexOf(item.name)));
  copy.append(node('small',slot==='weapon'?label+' · '+heroCombatStyle(state).label:label),node('b',item.name));
  row.append(icon,copy,node('span',stat+' +'+item.value));gear.append(row);
 }
 const equipped=state.gear.weapon,trait=weaponAffixText(equipped);
 if(trait)gear.append(node('p',trait,'equipped-trait'));
 const alternatives=ownedWeapons(state).filter(weapon=>weapon.name!==equipped.name).sort((a,b)=>b.value-a.value);
 if(alternatives.length){
  const bag=node('details','','weapon-bag');
  bag.append(node('summary','更换武器'));
  for(const weapon of alternatives){
   const row=node('div','','weapon-choice'),info=node('div','');
   info.append(node('b',weapon.name),node('small','攻击 '+state.atk+' → '+(state.atk-equipped.value+weapon.value)));
   const effect=weaponAffixText(weapon);
   if(effect)info.append(node('small',effect));
   const equip=button('换上',async()=>{
    if(await change(s=>equipWeapon(s,weapon.name))){
     gear.querySelector('summary')?.focus({preventScroll:true});feedback(state.message);
    }
   });
   equip.setAttribute('aria-label','换上'+weapon.name);
   row.append(info,equip);bag.append(row);
  }
  gear.append(bag);
 }
 const extra=$('hero-extra'),names=state.seals.map(z=>regions[z].seal);
 extra.replaceChildren(node('p',keyCounts()),
  node('p','护灯油 '+state.oil+' 瓶'+(state.ward?' · 护灯已点亮':'')),
  node('p','印章 '+names.length+' / '+regions.length+(names.length?' · '+names.join('、'):'')));
 const parts=restoredParts(state);
 if(parts.length||state.ferryLights){
  const boat=node('canvas','','ferry-art');boat.setAttribute('aria-hidden','true');drawFerry(boat,parts,state.ferryLights);
  extra.append(node('h3','归航船具 '+parts.length+' / '+availableParts(state).length),boat);
  for(const part of parts)extra.append(node('p',part.name+' · '+part.detail));
  if(state.ferryLights)extra.append(node('p','渡船已装上双舷灯。'));
 }
}
function renderPeopleMenu(){
 const side=$('side');side.replaceChildren();
 for(const b of menu.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(b.dataset.tab===peopleTab));
 if(peopleTab==='journal'){
  side.append(node('small','已结识 '+state.met.length+' / '+people.length+' 人'));
  for(const id of state.met){const p=personById(id),entry=node('div','','journal-entry');entry.append(node('b',p.name+' · '+p.role),node('p',p.reply));side.append(entry);}
  if(!state.met.length)side.append(node('p','找本层人物说说话，记下他们的口信。','hint'));
  return;
 }
 const near=residentsHere(state);
 for(const spot of near){
  const p=personById(spot.id),b=button('',()=>meet(p.id),'person'),words=node('span','');
  words.append(node('b',p.name),node('small',p.role));b.disabled=!safePath(state,spot.pos);
  b.append(words,node('i',b.disabled?'道路受阻':p.shop?'去逛店 ›':'去交谈 ›'));side.append(b);
 }
 if(!near.length)side.append(node('p','这一层无人驻留。','muted'));
}
function renderMenu(){
 if(menuPage==='floor')renderFloorMenu();
 if(menuPage==='hero')renderHeroMenu();
 if(menuPage==='people')renderPeopleMenu();
 localizeTree(menu);
}
function render(){
 const z=chapter(state.floor);
 text('floor-name',floorName(state.floor));text('region',regions[z].name+' · 第 '+state.floor+' 层');
 text('floor-count',String(state.floor).padStart(2,'0')+' / 50');
 for(const key of ['hp','atk','def','gold'])text(key,state[key]);
 text('hero-hp',state.hp);
 const progress=levelProgress(state.xp),guards=floorGuards(tiles(state),state.cleared[state.floor]);
 text('hero-level','旅人 '+progress.level+' 级');text('hero-xp','经验 '+progress.into+' / '+progress.needed);
 $('xp-bar').max=progress.needed;$('xp-bar').value=progress.into;
 text('guard-count','剩余守卫 '+guards.remaining+' / '+guards.total);
 const lamp=$('lamp');lamp.hidden=!state.ward&&!state.oil;lamp.disabled=!!state.ward;setText(lamp,state.ward?'护灯已亮':'点亮护灯');
 text('keys',keyCounts());
 text('seal-count','区域印章 '+state.seals.length+' / '+regions.length);
 $('undo').hidden=!state.lastDoor;
 const firstKey=tiles(state).join('').indexOf('y');
 $('first-key').hidden=state.highest!==1||state.pos!==tiles(state).join('').indexOf('<')||firstKey<0||tileAt(state,firstKey)!=='y';
 const atHomecoming=state.finished&&state.floor===50&&tileAt(state,state.pos)==='*';
 const enteringHomecoming=atHomecoming&&$('homecoming').hidden;
 $('homecoming').hidden=!atHomecoming;
 if(atHomecoming){
  const parts=restoredParts(state);
  drawFerry($('homecoming-boat'),parts,state.ferryLights,true);
  const fittings=parts.map(part=>part.name);
  if(state.ferryLights)fittings.push('双舷灯');
  const equipment=$('homecoming-story');equipment.replaceChildren();equipment.hidden=!fittings.length;
  if(fittings.length){
   equipment.append(node('strong','今早随船出发'),document.createTextNode(' · '));
   fittings.forEach((name,i)=>{if(i)equipment.append(' / ');equipment.append(node('span',name));});
   localizeTree(equipment);
  }
  const total=availableParts(state).length;
  text('voyage-result','五口沉钟已响 · 结识 '+state.met.length+' 位塔里人'+(total?' · 船具 '+parts.length+' / '+total:''));
  if(enteringHomecoming&&!menu.open&&!modal.open){
   $('homecoming').scrollTop=0;
   $('homecoming-title').focus({preventScroll:true});
  }
 }
 drawBoard();
 updateMapReading();
 if(!modal.open||!contents.querySelector('.stock'))mapMusic();
 showStatus(state.message);
 if(menu.open)renderMenu();
 voyage.update(state,revision);
}
async function change(fn,{deferRender=false,fresh=false}={}){
 if(busy||!store)return false;busy=true;
 try{
  const next=fresh?newRun():structuredClone(state);fn(next);await store.write(next,revision);
  state=next;revision++;clearInspection();
  if(!deferRender)render();
  return true;
 }catch(e){
  try{const latest=await store.read();if(revision!==latest.revision){close();clearInspection();state=latest.state;revision=latest.revision;render();}}catch{}
  feedback(e.message);return false;
 }finally{busy=false;}
}
async function meet(id,market=false){
 if(!await change(s=>visit(s,id)))return;
 activePerson=id;talk(personById(id),{market});
}
function talk(p,{market=false,selected=null,reply=false,receipt='',focusPurchase=false}={}){
 const previousScroll=modal.scrollTop;
 music?.scene(state.floor,market&&p.shop?'market':'explore');
 const area=chapter(state.floor), stall=p.shop&&stallName(p,state.floor);
 paintStall($('portrait'),p,area);openDialog(true);contents.replaceChildren();
 contents.append(heading(p.name,p.role+(stall?' · '+stall:'')));
 const speech=(state.finished&&p.afterRescue)||p.atFloor?.[state.floor]||p;
 const after=p.favor?.after??(Math.floor((p.floors[0]-1)/10)+1)*10;
 contents.append(node('p',reply?speech.reply:state.bosses.includes(after)&&speech.later?speech.later:speech.line,'quote'));
 const actions=node('div','','chat-actions');
 const ask=button(reply?'再听近况':speech.topic,()=>talk(p,{market,selected,reply:!reply}));actions.append(ask);
 if(p.shop)actions.append(button(market?'收起货单':'看看货品',()=>talk(p,{market:!market,reply})));
 if(canBindSeal(state,p.id))actions.append(button(p.id==='misha'?'铸造琥珀印':'校合藻纹印',async()=>{if(await change(s=>bindSeal(s,p.id)))talk(p,{receipt:state.message});},'primary'));
 if(p.favor&&state.bosses.includes(p.favor.after)&&!state.claimed.includes(p.id))actions.append(button(p.favor.label,async()=>{if(await change(s=>claim(s,p.id)))talk(p,{reply:true,receipt:state.message});}));
 contents.append(actions);
 if(p.id==='bai'&&runningLights.floors.includes(state.floor)){
  const project=node('section','','ferry-commission'),boat=node('canvas','','ferry-art');
  boat.setAttribute('aria-hidden','true');drawFerry(boat,restoredParts(state),true);
  project.append(node('h3','渡船双舷灯'),boat);
  if(state.ferryLights)project.append(node('p','渡船已装上双舷灯。'));
  else{
   project.append(node('p','给渡船的两舷装上红绿灯。归航时，西闸的守夜人会循着灯色接船。'),
     node('p','钱袋 '+state.gold+' 金','hint'));
   const pay=button('出资装灯 · '+runningLights.price+' 金',async()=>{
    if(await change(commissionLights))talk(p,{receipt:state.message});
   });
   pay.disabled=state.gold<runningLights.price;
   project.append(pay);
  }
  contents.append(project);
 }
 if(!hasOriginalQuest(state,state.floor)&&!state.seals.includes(area)&&['misha','cen','ling','bai'].includes(p.id))contents.append(node('p',sealLead(state),'hint'));
 if(market&&p.shop){
  const stock=node('div','','stock'),head=node('div','','row');head.append(node('b','今日货架'),node('span','钱袋 '+state.gold+' 金','price'));stock.append(head);
  const offers=wares(state,p.id),list=node('div','','wares');
  for(const item of offers){
   const b=button('',()=>talk(p,{market:true,selected:item.id,reply,focusPurchase:true}),'item');b.setAttribute('aria-pressed',String(selected===item.id));
   const words=node('span','');words.append(node('b',item.name),node('small',(item.reserve?'守钟备用药':item.kind)+' · '+(item.remaining?'余 '+item.remaining+' 件':'售罄')));
   const icon=node('canvas','');icon.setAttribute('aria-hidden','true');drawItem(icon,item.id,area);
   b.append(icon,words,node('strong',item.price+' 金','price'));list.append(b);
  }
  stock.append(list);const offer=offers.find(x=>x.id===selected);
  if(offer){
   const box=node('div','','quote-panel'),f=forecast(state,offer);
   box.append(node('p',offerEffect(state,offer)));
   if(offer.slot==='weapon')box.append(node('p',weaponAffixText(offer),'shop-affix'));
   if(offer.stat==='hp')box.append(node('p','买下即饮，立即恢复生命。'));
   if(offer.stat)box.append(node('p','对阵'+f.name+' · 预计损血 '+f.before+' → '+f.after));
   if(f.requirement&&offer.stat)box.append(node('p','按购入后的面板，'+f.requirement));
   if(offer.reserve)box.append(node('p','本区常备药已用完，钟室备用药每瓶加 6 金。'));
   if(offer.reason)box.append(node('p',offer.reason));
   if(receipt){
    const notice=node('p','','message');notice.id='notice';notice.setAttribute('role','status');box.append(notice);
   }
   const purchaseRow=node('div','','shop-actions'),pay=button('买下'+offer.name+' · '+offer.price+' 金',async()=>{
    if(offer.reason||activePerson!==p.id)return;
    if(await change(s=>purchase(s,p.id,offer.id)))talk(p,{market:true,selected:offer.id,reply,receipt:state.message,focusPurchase:true});
   },'primary');
   pay.setAttribute('aria-disabled',String(!!offer.reason));
   pay.onkeydown=e=>{if(e.repeat&&e.key==='Enter')e.preventDefault();};
   purchaseRow.append(pay);stock.append(box,purchaseRow);
  }
  contents.append(stock);
 }
 if(receipt)feedback(receipt);
 localizeTree(contents);
 if(focusPurchase){
  if(receipt)modal.scrollTop=previousScroll;
  const pay=contents.querySelector('.shop-actions button');
  pay.focus({preventScroll:true});pay.scrollIntoView({block:'nearest'});
 }else if(receipt)$('notice')?.scrollIntoView({block:'nearest'});
 else if(selected)contents.querySelector('.quote-panel')?.scrollIntoView({block:'nearest'});
}
function drawBoard(){
 const trail=selected===null?[]:safePath(state,selected);
 plotFloor($('map'),{grid:tiles(state),pos:state.pos,gone:new Set(state.cleared[state.floor]),
   formation:activeFormation(state),elites:elitePositions(state),zone:chapter(state.floor),target:selected,trail:trail?[state.pos,...trail]:[],
   residents:residentsHere(state).map(s=>({...s,...personById(s.id)}))});
}
function updateMapReading(){
 if(!state)return;
 const position=$('map-position'),spoken=mapReading(state,language());
 if(position.textContent!==spoken)position.textContent=spoken;
}
function clearInspection(){
 if($('inspection').contains(document.activeElement)||document.activeElement===$('undo'))$('map').focus({preventScroll:true});
 selected=null;$('inspection').hidden=true;$('inspection').replaceChildren();
}
function markMapAction(action,id){
 action.id=id;action.setAttribute('aria-keyshortcuts','Enter');
 if(action.disabled)return;
 const hint=node('kbd','Enter');hint.setAttribute('aria-hidden','true');action.after(hint);
}
function weaponComparison(pos,enemy,result,previousWeapon){
 const spares=spareWeaponForecasts(state,enemy);
 if(!spares.length)return null;
 const spare=spares.find(entry=>entry.weapon.name===previousWeapon)||spares[0];
 const improvement=spare.result.outcome==='won'&&(result.outcome!=='won'||spare.result.heroHp>result.heroHp);
 const details=node('details','','weapon-compare');
 details.open=!!previousWeapon||improvement;
 const saving=spare.result.heroHp-result.heroHp;
 const label=improvement&&result.outcome==='won'?'换装可少损 '+saving+' 生命':'比较武器';
 details.append(node('summary',label));
 const rows=node('div','','weapon-forecasts');
 for(const [weapon,fight,equipped] of [[state.gear.weapon,result,true],[spare.weapon,spare.result,false]]){
  const row=node('div','','weapon-forecast');
  const cost=fight.outcome==='won'?'损失 '+(state.hp-fight.heroHp)+' 生命':fight.outcome==='blocked'?'未能破甲':'将会战败';
  row.append(node('small',equipped?'当前武器':'备用武器'),node('b',weapon.name),node('span',cost));
  rows.append(row);
 }
 const floor=state.floor,old=state.gear.weapon.name;
 const equip=button('换上'+spare.weapon.name,async()=>{
  if(selected!==pos||floor!==state.floor||busy||menu.open||modal.open)return;
  if(await change(s=>equipWeapon(s,spare.weapon.name))){
   inspect(pos,old);
   const target=$('engage');
   (target&&!target.disabled?target:$('inspection').querySelector('.weapon-compare summary'))?.focus({preventScroll:true});
  }
 });
 equip.dataset.equipAlternative=spare.weapon.name;
 details.append(rows,equip);
 return details;
}
function inspect(pos,previousWeapon=null){
 selected=pos;drawBoard();
 const box=$('inspection'),floor=state.floor,t=tileAt(state,pos),z=chapter(floor);
 const dismiss=button('×',()=>{clearInspection();drawBoard();$('map').focus({preventScroll:true});},'dismiss');
 dismiss.setAttribute('aria-label','收起地图详情');
 const title=node('h3',''),info=node('p','','muted'),summary=node('p','','inspection-result'),actions=node('div','','inspect-actions');
 box.replaceChildren(dismiss,title,info,summary,actions);box.hidden=false;
 const stillHere=()=>selected===pos&&state.floor===floor&&tileAt(state,pos)===t;
 const add=(label,run,disabled=false,style='primary')=>{
  const b=button(label,()=>{if(stillHere())run();},style);b.disabled=disabled;actions.append(b);return b;
 };
 const reach=safePath(state,pos)!==null,link=activeFormation(state);
 if(link?.kind==='rail'&&link.cells.includes(pos)){
   title.textContent='封锁星轨'+(treasure[t]?' · '+treasure[t]:'');
   info.textContent=formationHint(link);
   add('查看偏星哨',()=>inspect(link.source));
 }else if(enemyTiles.includes(t)){
   const preview=encounter(state,pos);
   const {enemy,result,reason,loss,canAttempt}=preview;
   title.textContent=(enemy.elite?'精英 · ':'')+enemy.name+' · '+(enemy.move==='glaze'&&t!=='Q'?'釉甲 · ':'')+(floor===50&&t==='Q'?'沉钟巨像':enemy.trait);
   info.textContent='生命 '+enemy.hp+'　攻 '+enemy.atk+'　防 '+enemy.def+'　'+enemy.gold+' 金 · '+enemy.xp+' 经验';
   const skill=node('p',enemy.note??roster[z][enemyTiles.indexOf(t)][1],'muted');info.after(skill);
   summary.textContent=[reason,result.outcome==='won'?'预计损血 '+loss+' · 战后生命 '+result.heroHp:'',salvageAttackHint(state,enemy,result)].filter(Boolean).join('　');
   const special=result.hits.find(hit=>hit.weaponEffect);
   if(special){
     const label=special.weaponEffect==='critical'?'暴击':'破甲';
     summary.after(node('p','第 '+special.round+' 击'+label+'，造成 '+special.damage+' 点伤害。','hint'));
   }
   if(enemy.salvagePost)skill.after(node('p',approachNote(state,floor)+' '+branchReward(state,floor),'hint'));
   if(link?.source===pos){
     info.after(node('p',formationHint(link),'hint'));
     const target=link.cells[0];
     add(link.kind==='spore'?'查看受援守卫':'查看封锁星轨',()=>inspect(target),false,'');
   }else if(enemy.supported){
     const alone=resolveMelee(state,{...enemy,supported:false});
     skill.textContent+=' 孢光赋予它一次开场抢攻。';
     if(alone.outcome==='won')skill.textContent+=' 按当前攻防，切断支援后预计损血 '+(state.hp-alone.heroHp)+'。';
     add('查看支援巡者',()=>inspect(link.source),false,'');
   }
   if(t==='Q'||enemy.supported){
     if(state.ward)skill.textContent+=' 护灯已点亮。';
     else if(state.oil){
       const lit=resolveMelee({...state,ward:true},enemy);
       if(lit.outcome==='won')skill.textContent+=' 点灯后预计损血 '+(state.hp-lit.heroHp)+'。';
       add('点灯并重看战损',async()=>{if(await change(lightLamp))inspect(pos);},false,'');
     }
   }
   if(t==='Q'&&floor===10&&state.etched.includes(0)&&!state.seals.includes(0)){
     add('前往 3F 印室',()=>change(s=>revisit(s,3)),false,'');
   }
   const next=levelProgress(state.xp+enemy.xp);
   if(result.outcome==='won'&&next.level>levelProgress(state.xp).level)summary.textContent+='　胜利后升至 '+next.level+' 级';
   const risky=canAttempt&&result.outcome==='lost';
   if(risky)summary.textContent+=' 战败会回到交战前的位置，保留生命和行装。';
   const fullFight=async()=>{
     if(busy||modal.open)return;
     const before=state;
     if(risky){clearInspection();drawBoard();}
     // Commit once, but keep the map and HUD at their pre-fight values during the duel.
     else if(!await change(s=>actOnTile(s,pos),{deferRender:true}))return;
     openDialog();playFight(enemy,result,t,z,{before});
   };
   const quick=canQuickFight(state,pos,preview);
   const engage=quick?add('快速结算',async()=>{
     if(await change(s=>quickFight(s,pos)))feedback('快速结算 · '+state.message);
   }):add(risky?'仍要挑战':'交战',fullFight,!canAttempt,risky?'risk-action':'primary');
   markMapAction(engage,'engage');
   if(quick)add('完整交战',fullFight,false,'');
   const comparison=weaponComparison(pos,enemy,result,previousWeapon);
   if(comparison)box.append(comparison);
 }else if(t==='C'){
   const part=shipParts.find(item=>item.floor===floor);
   title.textContent='打捞箱 · '+part.name;info.textContent=part.detail;
   summary.textContent=(reach?'':'道路受阻。')+'修复后装回末班船，改变归港一幕。持有 '+state.gold+' 金、'+state.keys.y+' 把铜钥、'+state.keys.b+' 把靛钥。';
   for(const key of ['y','b']){
     const action=add('用 '+paymentLabel(part,key)+' 修复',()=>change(s=>actOnTile(s,pos,key)),!reach||!canRestore(state,part,key),'');
     action.dataset.salvageKey=key;
   }
 }else if(t==='K'){
   const next=outpostResult(state);
   title.textContent=treasure.K;info.textContent='免费整备一次，补足基础攻防并治疗伤势。可以留到稍后再用。';
   summary.textContent='生命 '+state.hp+' → '+next.hp+'　攻击 '+state.atk+' → '+next.atk+'　防御 '+state.def+' → '+next.def;
   if(next.xp)summary.textContent+='　训练经验 +'+(next.xp-state.xp)+'，升至 '+levelProgress(next.xp).level+' 级';
   if(!reach)summary.textContent+='　道路受阻。';
   add('领取配给并训练',()=>change(s=>actOnTile(s,pos)),!reach);
 }else if(t==='u'){
   title.textContent=stationNames[floor];info.textContent=sealLead(state);
   const needsReading=floor===36&&!landmarkDone(state,32);
   summary.textContent=reach?'':'先打通通往航标的道路。';
   if(floor===36){
     if(!needsReading)for(const bearing of ['东弦','西弦'])add('调至'+bearing,()=>change(s=>actOnTile(s,pos,bearing)),!reach);
   }else add(floor>=41?'点亮海灯':floor===32?'记录星位':'收取'+stationNames[floor],()=>change(s=>actOnTile(s,pos)),!reach);
 }else{
   const key=doors[t],have=key?state.keys[key]:state.etched.includes(z);
   title.textContent=treasure[t];info.textContent=key?'花费 1 把'+treasure[key]+' · 持有 '+have+' 把':'用本区刻印钥解封。';
   summary.textContent=!reach?'道路受阻，先处理沿途障碍。':!have?(key?'还缺一把'+treasure[key]+'。':sealLead(state)):'';
   const open=add(key?'开启'+treasure[t]:'解开封条',()=>change(s=>actOnTile(s,pos)),!reach||!have);
   markMapAction(open,'open-door');
 }
 localizeTree(box);
 box.scrollTop=0;
}
function openGuide(floor){
 mapMusic();
 showGuide(contents,floor,state,bossFloor=>{
   const z=chapter(bossFloor),enemy=foe('Q',(z+1)*10);
   const hero={hp:240,atk:enemy.def+Math.ceil(enemy.hp/4),def:enemy.atk-9,
     xp:experienceForLevel(keeperLevelRanges[z][0]),gear:{weapon:{name:blades[z]},shield:{name:shields[z]}}};
   playFight(enemy,resolveMelee(hero,enemy),'Q',z,{before:hero,returnToGuide:()=>{animation++;openGuide(bossFloor);}});
 });
}
function showFightResult(enemy,result,token,before){
 render();
 const won=result.outcome==='won',panel=$('combat-result');
 const rounds=result.hits.at(-1).round;
 const relief=$('result-keeper'),keeper=token==='Q',finalKeeper=keeper&&before.floor===50;
 panel.classList.toggle('keeper-verdict',keeper);panel.classList.toggle('final-verdict',finalKeeper);relief.hidden=!keeper;
 if(keeper){
   const z=chapter(before.floor),size=finalKeeper?{width:90,height:58}:regionalSize(z);
   relief.width=size.width+8;relief.height=size.height+4;
   const c=relief.getContext('2d'),rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
   if(finalKeeper)drawColossus(rect,9,4,1,bellPhase(result.enemyHp,enemy.hp),won?1:0);
   else drawRegionalKeeper(rect,z,4,2,1);
 }
 const facts=won?[['生命损失',String(before.hp-result.heroHp)],['旧金币','+'+enemy.gold],['经验','+'+enemy.xp]]:
   [['恢复后生命',String(before.hp)],['敌方战中余血',String(result.enemyHp)],['交锋回合',String(rounds)]];
 text('result-enemy','第 '+before.floor+' 层 · '+enemy.name);
 text('result-title',won?'战斗胜利':'战斗失败');
 text('result-summary',won?'第 '+rounds+' 轮击败'+enemy.name+'，剩余 '+result.heroHp+' 生命。':
   '旅人倒下了。双方已恢复到交战前的状态。');
 const details=$('result-details');details.replaceChildren();
 for(const [label,value] of facts){
   const row=node('div','');row.append(node('dt',label),node('dd',value));details.append(row);
 }
 const notes=[];
 if(won){
   const previousLevel=levelProgress(before.xp).level,level=levelProgress(state.xp).level;
   if(level>previousLevel)notes.push('升至 '+level+' 级，攻击和防御各 +'+(level-previousLevel)+'。');
   if(token==='Q'){
     if(before.floor<50)notes.push('通往下一层的阶梯已解锁。');
     if(before.floor===50)notes.push(harborSignals[5]);
   }
 }else notes.push(survivalHint(before,enemy));
 const leadsToBell=won&&keeper&&!finalKeeper&&!before.bosses.includes(before.floor)&&state.bosses.includes(before.floor);
 text('result-extra',notes.join(' '));
 text('result-continue',leadsToBell?'听钟':won?'继续探索':'返回地图整备');
 contents.replaceChildren();panel.dataset.outcome=won?'win':'loss';panel.hidden=false;
 localizeTree(panel);modal.setAttribute('aria-labelledby','result-title');modal.scrollTop=0;
 $('result-title').focus({preventScroll:true});
 if(leadsToBell){
   nextBell=()=>{
     close();
     passage.show(before.floor/10,'继续探索',$('map'),facts);
   };
   victoryTimer=setTimeout(()=>nextBell?.(),1800);
 }
}
function playFight(enemy,result,token,z,{before,returnToGuide=null}){
 music?.scene(returnToGuide?(z+1)*10:before.floor,token==='Q'?'keeper':'fight');
 const sequence=++animation,arena=node('canvas','','arena');arena.width=256;arena.height=120;
 const finalKeeper=token==='Q'&&z===4;
 const tide=finalKeeper?node('p','','bell-phase'):null;
 const heroStyle=heroCombatStyle(before);
 const settle=()=>{
   if(sequence!==animation||!modal.open)return;
   animation++;finishFight=null;
   showFightResult(enemy,result,token,before);
 };
 finishFight=returnToGuide?null:settle;
 const log=node('p','','move-note'),end=button(returnToGuide?'返回图鉴':'跳过动画',returnToGuide||settle);
 const vitals=node('div','','duel-vitals');
 function fighter(name,hp){
  const box=node('div','','duel-vital'),label=node('div','','duel-vital-label'),value=node('b',String(hp)),bar=node('progress','');
  label.append(node('span',name),value);bar.max=hp;bar.value=hp;bar.setAttribute('aria-label',name+'本场生命');
  box.append(label,bar);vitals.append(box);return {value,bar};
 }
 const traveller=fighter('旅人',before.hp),guard=fighter(enemy.name,enemy.hp);
 modal.classList.remove('atlas');modal.scrollTop=0;
 const title=heading(enemy.name,returnToGuide?'招式预演 · 示范数值':heroStyle.weapon+' · '+heroStyle.label);
 if(finalKeeper) {
   const plaque=node('p','第五钟室 · 最终交锋','bell-plaque');
   contents.replaceChildren(plaque,title,arena,vitals,tide,log,end);
 }else if(token==='Q'){
   const bell=['第一口沉钟','第二口沉钟','第三口沉钟','第四口沉钟'][z];
   const plaque=node('p',bell+' · '+floorName((z+1)*10),'keeper-plaque');
   plaque.style.setProperty('--keeper-hue',regions[z].color);
   contents.replaceChildren(plaque,title,arena,vitals,log,end);
 }else contents.replaceChildren(title,arena,vitals,log,end);
 localizeTree(contents);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const spans=result.hits.map((hit,index)=>{
   if(hit.weaponEffect)return reduced?660:760;
   if(reduced)return 245;
   const previous=result.hits[index-1];
   if(previous?.round===hit.round&&previous.side===hit.side)return 350;
   if(token==='Q'&&hit.technique)return 820;
   if(hit.side==='guard'&&hit.technique)return 590;
   return 510;
 });
 let index=0,beatStart=performance.now(),lastCue=-1;
 function frame(now){
  if(sequence!==animation||!modal.open)return;
  while(index<spans.length-1&&now>=beatStart+spans[index]){
   beatStart+=spans[index];index++;
  }
  const i=index,phase=Math.min(1,Math.max(0,now-beatStart)/spans[i]),hit=result.hits[i];
  const struck=phase>=.48,shown=struck?hit:result.hits[i-1];
  const view={language:language(),enemy,token,zone:z,heroStyle,hit,previousHit:result.hits[i-1],phase,struck,reduced,defeated:struck&&hit.enemyHp===0};
  if(token==='Q'){drawKeeper(arena,z,hit,phase,{...view,drawHeroBody:false});drawHeroTechnique(arena,view);}
  else if(z===0&&token==='3'){
   drawDuel(arena,{language:language(),actor:hit.side,progress:phase,damage:hit.damage,warded:hit.warded,struck,reduced,defeated:view.defeated,customWeapon:true});
   drawHeroTechnique(arena,view);
  }else drawFieldClash(arena,{...view,defeated:struck&&(hit.enemyHp===0||hit.heroHp===0)});
  const weaponCue=drawWeaponImpact(arena,view);
  const cue=i*2+Number(struck);
  if(cue!==lastCue){
   lastCue=cue;
   traveller.bar.value=shown?shown.heroHp:before.hp;traveller.value.textContent=traveller.bar.value;
   guard.bar.value=shown?shown.enemyHp:enemy.hp;guard.value.textContent=guard.bar.value;
   if(tide) {
     const stage=bellPhase(guard.bar.value,enemy.hp);
     tide.dataset.phase=stage;
     setText(tide,['Ⅰ · 锚链紧锁','Ⅱ · 钟铠迸裂','Ⅲ · 终潮将至'][stage]);
   }
   const action=hit.technique||(hit.side==='hero'?heroStyle.label:'反击');
   setText(log,'第 '+hit.round+' 轮 · '+(hit.side==='hero'?'旅人':enemy.name)+' · '+action+
    (weaponCue?' · '+weaponCue:'')+
    (struck&&hit.warded?' · 护灯抵挡':struck&&hit.side==='guard'&&hit.damage===0?' · 旅人格挡':''));
  }
  if(i<result.hits.length-1||now<beatStart+spans[i]+(reduced?75:200))requestAnimationFrame(frame);
  else if(returnToGuide){mapMusic();const end=node('span',' · 预演结束');log.append(end);localizeTree(end);}
  else settle();
 }
 requestAnimationFrame(frame);
}
async function pick(pos){
 if(busy||!state||modal.open||menu.open||passage.active)return;
 const link=activeFormation(state);
 if(link?.kind==='rail'&&link.cells.includes(pos)){inspect(pos);return;}
 const person=residentsHere(state).find(p=>p.pos===pos);if(person){meet(person.id);return;}
 const t=tileAt(state,pos);
 if(!t||t==='#')return;
 if(enemyTiles.includes(t)||doors[t]||t==='v'||t==='u'||t==='K'||t==='C'){inspect(pos);return;}
 if(!safePath(state,pos)){feedback('道路受阻，先处理沿途的门或守卫。'+(link?.kind==='rail'?formationHint(link):''));return;}
 const ringingLastBell=t==='*'&&!state.finished;
 if(await change(s=>actOnTile(s,pos)) && ringingLastBell && state.finished){
   passage.show(5,'看看第二天',$('homecoming-title'));
 }
}
$('undo').onclick=()=>change(undoDoor);
$('first-key').onclick=async()=>{
 const pos=tiles(state).join('').indexOf('y');
 if(state.highest===1&&tileAt(state,pos)==='y'&&await change(s=>actOnTile(s,pos)))$('map').focus({preventScroll:true});
};
$('homecoming-return').onclick=()=>{
 $('homecoming').hidden=true;
 mapMusic();
 $('map').focus({preventScroll:true});
};
$('lamp').onclick=()=>change(lightLamp);
$('map').onclick=e=>{
 const map=e.currentTarget,b=map.getBoundingClientRect();
 const px=(e.clientX-b.left-map.clientLeft)*map.width/map.clientWidth,py=(e.clientY-b.top-map.clientTop)*map.height/map.clientHeight;
 const x=Math.floor(px/24),y=Math.floor(py/24);
 if(x>=0&&x<13&&y>=0&&y<11){
   const cell=y*13+x;
   const boss=state&&state.floor%10===0&&cell!==state.pos
     ?keeperHit(tiles(state),state.cleared[state.floor],px,py,chapter(state.floor),residentsHere(state)):null;
   pick(boss??cell);
 }
};
document.addEventListener('keydown',e=>{
 if(!state||e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||menu.open||passage.active)return;
 if(voyage.active){if(e.key==='Escape'){e.preventDefault();voyage.escape();}return;}
 if(modal.open){
  if(e.key==='Enter'&&(finishFight||!$('combat-result').hidden)){
   e.preventDefault();if(!e.repeat)dismissEncounter();
  }
  return;
 }
 const map=$('map');
 if(e.key==='Escape'&&selected!==null){
  e.preventDefault();clearInspection();drawBoard();map.focus({preventScroll:true});return;
 }
 if(![map,document.body,document.documentElement].includes(e.target))return;
 const delta={ArrowUp:-13,ArrowDown:13,ArrowLeft:-1,ArrowRight:1}[e.key];
 if(delta){
  e.preventDefault();if(busy)return;
  map.focus({preventScroll:true});const pos=state.pos+delta;
  if(selected!==null&&selected!==pos){clearInspection();drawBoard();}
  if(tileAt(state,pos)==='#'){
   const wall={ArrowUp:'北面是墙。',ArrowDown:'南面是墙。',ArrowLeft:'西面是墙。',ArrowRight:'东面是墙。'};
   feedback(wall[e.key]);return;
  }
  pick(pos);
 }else if(e.key==='Enter'){
  e.preventDefault();if(busy||e.repeat)return;
  map.focus({preventScroll:true});
  const chooseTarget=selected===null;
  if(chooseTarget){
   const nearby=[-13,13,-1,1].map(d=>state.pos+d).filter(pos=>{
    const t=tileAt(state,pos);return enemyTiles.includes(t)||doors[t]||t==='v'||t==='C';
   });
   if(nearby.length!==1){
    if(nearby.length>1)feedback('用方向键选定守卫或门，再按 Enter。');
    return;
   }
   inspect(nearby[0]);
  }
  if(selected!==null&&tileAt(state,selected)==='C'){
   $('inspection').querySelector('button[data-salvage-key]:enabled')?.focus();
   return;
  }
  const action=$('inspection').querySelector('button[aria-keyshortcuts="Enter"]:enabled');
  if(action&&(!chooseTarget||action.classList.contains('primary')))action.click();
 }
});
for(const b of menuButtons){b.setAttribute('aria-expanded','false');b.onclick=()=>showMenu(b.dataset.menu);}
for(const b of menu.querySelectorAll('[data-tab]'))b.onclick=()=>{peopleTab=b.dataset.tab;renderMenu();};
$('menu-close').onclick=()=>closeMenu();
menu.addEventListener('cancel',e=>{e.preventDefault();closeMenu();});
$('guide').onclick=()=>{if(state){$('guide').focus({preventScroll:true});openDialog();openGuide(state.floor);}};
async function refresh(){
 if(!store||busy)return;const latest=await store.read();if(!busy&&latest.revision>revision){passage.close();close();clearInspection();state=latest.state;revision=latest.revision;render();}
}
async function routePreview(){
 if(voyage.active||passage.active)return;
 if(!location.hash.startsWith('#atlas')&&location.hash!=='#market')return;
 close();
 if(location.hash==='#market'&&residentsHere(state).some(p=>p.id==='aman'))await meet('aman',true);
 const atlas=/^#atlas(?:\/(\d{1,2}))?$/.exec(location.hash);
 if(atlas){openDialog();openGuide(Math.max(1,Math.min(50,Number(atlas[1])||state.floor)));}
}
async function start(){
 const repaintLanguage=()=>{
  localizeTree(document.body);
  updateMapReading();
  music?.localize();
  document.title=translate('潮痕之塔',language());
 };
 repaintLanguage();
 lighthouse($('sky'));store=await openSave();
 music=mountMusic($('music-controls'),{language,read:readMusic,write:writeMusic});
 await initLanguage($('language'),repaintLanguage);
 ({state,revision}=await store.read());render();
 if(globalThis.cove)cove.actions.register('tower.position',async()=>{
   const {state:s,revision:savedRevision}=await store.read();
   const target=savedRevision===revision&&s.floor===state.floor?selected:null;
   return {items:[{label:s.floor+'F · '+translate(floorName(s.floor),language()),content:formatRecord(describe(s,target),language())}]};
 });
 await routePreview();
 window.addEventListener('hashchange',()=>routePreview().catch(e=>feedback(e.message)));
 window.addEventListener('focus',()=>refresh().catch(e=>feedback(e.message)));
 window.addEventListener('storage',()=>refresh().catch(e=>feedback(e.message)));
}
start().catch(e=>{document.documentElement.removeAttribute('data-localizing');feedback('存档无法打开。'+e.message);});
