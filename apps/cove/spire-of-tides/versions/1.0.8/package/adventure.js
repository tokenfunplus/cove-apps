import {campaignFloor,floorGuards,hasOriginalQuest,hasSalvageRoutes,landmarkDone,sealLead,stationNames} from './campaign.js';
import {floorName,chapter,stage,amberHealing,enemyTiles,doors,treasure,regions,foe,harborSignals,homeportArrival,homeportEpilogue} from './world.js';
import {activeFormation,formationHint,formationRecord,opponentAt} from './tactics.js';
import {resolveMelee,survivalHint} from './combat.js';
import {personById,residentSpots} from './people.js';
import {buy} from './market.js';
import {awardExperience,experienceForLevel,levelProgress} from './growth.js';

import {shipParts,branchReward,canRestore,paymentLabel,availableParts,restoredParts,voyageLine,runningLights} from './salvage.js';

export function newRun(){
  return {version:6,xp:0,floor:1,highest:1,pos:campaignFloor({},1).join('').indexOf('<'),hp:80,atk:16,def:7,gold:8,oil:0,ward:false,
    keys:{y:0,b:0,r:0},gear:{weapon:{name:'缆刀',value:0},shield:{name:'帆布护腕',value:0}},
    cleared:{},sales:{},met:[],claimed:[],etched:[],seals:[],bosses:[],finished:false,
    message:harborSignals[0]};
}
export function tiles(state){return campaignFloor(state);}
export function tileAt(state,pos){
  return state.cleared[state.floor]?.includes(pos)?'.':tiles(state).join('')[pos];
}
export function safePath(state,target){
  const link=activeFormation(state);
  const blocked=link?.kind==='rail'?link.cells:[];
  const queue=[state.pos],parent=new Map([[state.pos,-1]]);
  for(const at of queue){
    if(at===target){
      const path=[];for(let p=at;p!==state.pos;p=parent.get(p))path.unshift(p);
      return path;
    }
    for(const d of [-13,1,13,-1]){
      const p=at+d,t=tileAt(state,p);
      if(!t||t==='#'||parent.has(p)||blocked.includes(p))continue;
      if(p!==target && !'.S<>*'.includes(t))continue;
      parent.set(p,at);queue.push(p);
    }
  }
  return null;
}
export function residentsHere(s){return residentSpots(s.floor,tiles(s));}
export function contact(s,id){
  const spot=residentsHere(s).find(x=>x.id===id);
  if(!spot || !safePath(s,spot.pos))throw Error('通往这里的路被挡住了。先从地图打通道路。');
  return spot;
}
function checkAtCounter(s,id) {
  if(contact(s,id).pos!==s.pos)throw Error('请先走到人物身边。');
}
export function visit(s,id){
  s.pos=contact(s,id).pos;s.lastDoor=null;
  if(!s.met.includes(id))s.met.push(id);
  s.message='你遇见了'+personById(id).name+'。';
}
export function claim(s,id){
  checkAtCounter(s,id);const person=personById(id),favor=person.favor;
  if(!favor||!s.bosses.includes(favor.after)||s.claimed.includes(id))throw Error('这笔酬金目前无法领取。');
  s.lastDoor=null;s.gold+=favor.gold;s.claimed.push(id);s.message=person.name+'交给你 '+favor.gold+' 枚旧金币。';
}
export function purchase(s,id,product){checkAtCounter(s,id);s.message=buy(s,id,product);s.lastDoor=null;}
export function commissionLights(s){
  if(!runningLights.floors.includes(s.floor))throw Error('请到 46F 或 50F 找白芥装灯。');
  checkAtCounter(s,'bai');
  if(s.ferryLights)throw Error('渡船已装上双舷灯。');
  if(s.gold<runningLights.price)throw Error('还差 '+(runningLights.price-s.gold)+' 枚旧金币');
  s.gold-=runningLights.price;s.ferryLights=true;s.lastDoor=null;
  s.message='渡船已装上双舷灯。';
}
export function lightLamp(s){
  if(s.ward)throw Error('护灯已点亮。');
  if(!s.oil)throw Error('药柜里可以买到护灯油。');
  s.lastDoor=null;s.oil--;s.ward=true;s.message='护灯已亮，将抵消下一次会扣血的敌击。';
}
function enter(s,floor,landing){
  const firstArrival=floor>s.highest;
  s.lastDoor=null;s.floor=floor;s.highest=Math.max(floor,s.highest);s.pos=tiles(s).join('').indexOf(landing);
  s.message='抵达第 '+floor+' 层 · '+floorName(floor);
  if(floor===2&&s.atk===16)s.message+='。入口向南有刃晶，向东有甲晶。若战损太高，可从楼层簿回 1F 找阿满。';
  if(firstArrival&&floor===50)s.message+='。七夜来，钟室里一直有只手按住钟舌。脚下传来三短一长。船在等你。';
}
export function revisit(s,floor){
  if(!Number.isInteger(floor)||floor<1||floor>s.highest)throw Error('只能回到已经到访的楼层。');
  enter(s,floor,'<');
}
function missingSeal(s){
  const zone=chapter(s.floor);
  return stage(s.floor)===10&&!s.seals.includes(zone)?'缺少'+regions[zone].seal+'。'+sealLead(s):'';
}
export function encounter(s,pos){
  const tile=tileAt(s,pos),enemy=opponentAt(s,pos);
  if(!enemy)throw Error('这里已经没有守卫。');
  const result=resolveMelee(s,enemy),reasons=[];
  const seal=tile==='Q'&&missingSeal(s);
  if(seal)reasons.push(seal);
  if(!safePath(s,pos))reasons.push('道路受阻，先处理沿途的门或守卫。');
  if(result.outcome==='blocked')reasons.push('攻击尚未穿透敌方护甲。');
  const canAttempt=reasons.length===0;
  if(result.outcome==='lost')reasons.push('生命不足。'+survivalHint(s,enemy));
  return {enemy,result,reason:reasons.join(''),loss:s.hp-result.heroHp,canAttempt};
}

export function canQuickFight(s,pos,preview=encounter(s,pos)){
  const {enemy,result,loss,reason}=preview;
  if(reason||result.outcome!=='won'||loss!==0||enemy.elite||tileAt(s,pos)==='Q')return false;
  if(result.hits.some(hit=>hit.warded))return false;

  // Cleared map cells are the durable victory history, including on older map editions.
  const first=chapter(s.floor)*10+1;
  for(let floor=first;floor<first+10;floor++){
    const cleared=s.cleared[floor];
    if(!cleared?.length)continue;
    const board=campaignFloor(s,floor).join('');
    if(cleared.some(cell=>foe(board[cell],floor,cell,hasSalvageRoutes(s,floor))?.name===enemy.name))return true;
  }
  return false;
}

export function quickFight(s,pos){
  if(!canQuickFight(s,pos))throw Error('这场交锋需要完整交战。');
  actOnTile(s,pos);
}

export function undoDoor(s){
  const last=s.lastDoor;
  if(!last||last.floor!==s.floor||last.pos!==s.pos||!s.cleared[s.floor]?.includes(last.pos))throw Error('只能撤销刚才打开的那扇门。');
  const tile=tiles(s).join('')[last.pos],key=doors[tile];
  s.cleared[s.floor]=s.cleared[s.floor].filter(pos=>pos!==last.pos);
  s.keys[key]++;s.pos=last.from;s.lastDoor=null;
  s.message='已关回'+treasure[tile]+'，拿回一把'+treasure[key]+'。';
}
export function canBindSeal(s,id){
  if(hasOriginalQuest(s,s.floor)||s.seals.includes(chapter(s.floor)))return false;
  return (chapter(s.floor)===1&&id==='misha'&&landmarkDone(s,13)&&landmarkDone(s,15))||
    (chapter(s.floor)===2&&id==='cen'&&landmarkDone(s,23));
}
export function bindSeal(s,id){
  checkAtCounter(s,id);
  if(!canBindSeal(s,id))throw Error(sealLead(s));
  const z=chapter(s.floor);s.seals.push(z);s.lastDoor=null;
  s.message=personById(id).name+'交给你'+regions[z].seal+'。';
}
function useStation(s,bearing){
  if(s.floor===36){
    if(!landmarkDone(s,32))throw Error(sealLead(s));
    if(bearing!=='西弦')throw Error('镜面没有映出船灯。观星尺记录的是西弦。');
    s.seals.push(3);return '镜中船灯与西弦重合，获得星砂印。各层偏星哨的光束都转向了塔外。';
  }
  if(s.floor===32)return '记录星位：西弦。把读数带到 36F 的偏光镜。';
  if(s.floor>=41){
    const complete=[42,46,49].every(f=>f===s.floor||landmarkDone(s,f));
    if(complete){s.seals.push(4);return '三盏海灯同时照亮航道，获得白潮印。';}
    return stationNames[s.floor]+'已点亮。船上回了一声短笛。';
  }
  return '取得'+stationNames[s.floor]+(s.floor===23?'。可交给岑墨校印。':'。两份材料集齐后找弥砂铸印。');
}
function growth(s,pos){
  if(s.floor<=10)return 2;
  const map=tiles(s).join(''),adjacent=[pos-13,pos+1,pos+13,pos-1].map(p=>map[p]);
  return adjacent.filter(t=>t!=='#').length===1&&adjacent.some(t=>'YBR1234'.includes(t))?2:1;
}
// A traveller earns the same stats whether they buy new gear before or after training.
const outpostSupplies={
  10:{baseAttack:59,baseDefense:50,hpLimit:470,trainingLevel:7},
  20:{baseAttack:90,baseDefense:87,hpLimit:360,trainingLevel:13},
  27:{baseAttack:114,baseDefense:110,hpLimit:480,trainingLevel:17},
  35:{baseAttack:146,baseDefense:127,hpLimit:500,maxHeal:270},
  44:{baseAttack:180,baseDefense:166,hpLimit:500,maxHeal:300}
};
export function outpostResult(s){
  const kit=outpostSupplies[s.floor];
  const trained={atk:s.atk,def:s.def,xp:s.xp};
  if(kit.trainingLevel){
    const gain=experienceForLevel(kit.trainingLevel)-s.xp;
    if(gain>0)awardExperience(trained,gain);
  }
  return {
    hp:s.hp+Math.min(kit.maxHeal??kit.hpLimit,Math.max(0,kit.hpLimit-s.hp)),
    atk:Math.max(trained.atk,kit.baseAttack+s.gear.weapon.value),
    def:Math.max(trained.def,kit.baseDefense+s.gear.shield.value),
    ...(trained.xp>s.xp?{xp:trained.xp}:{})
  };
}
export function actOnTile(s,pos,bearing){
  const tile=tileAt(s,pos),last={floor:s.floor,pos,from:s.pos};
  if((bearing==='b'||bearing==='y')&&tile!=='C')throw Error('这里没有待修复的船具。');
  performTile(s,pos,tile,bearing);
  s.lastDoor=doors[tile]?last:null;
}
function performTile(s,pos,t,bearing){
  const link=activeFormation(s);
  if(link?.kind==='rail'&&link.cells.includes(pos))throw Error(formationHint(link));
  if(!enemyTiles.includes(t)&&!safePath(s,pos))throw Error('没有直达道路。请先处理拦路的门或守卫。');
  const zone=chapter(s.floor);
  if(t==='<'){if(s.floor===1){s.pos=pos;s.message='潮风从入口吹来。';return;}enter(s,s.floor-1,'>');return;}
  if(t==='>'||t==='*'){
    if(stage(s.floor)===10&&!s.bosses.includes(s.floor))throw Error('要先击败本区的守钟者。');
    if(t==='*'){s.finished=true;s.pos=pos;s.message=homeportArrival;return;}
    enter(s,s.floor+1,'<');return;
  }
  if(t==='.'||t==='S'){s.pos=pos;s.message='站在'+floorName(s.floor)+'。';return;}
  if(doors[t]){
    const key=doors[t];if(!s.keys[key])throw Error('缺少'+treasure[key]+'。');
    s.keys[key]--;s.message='打开'+treasure[t]+'。';
  }else if(enemyTiles.includes(t)){
    const {enemy,result:fight,reason}=encounter(s,pos);
    if(reason)throw Error(reason);
    if(fight.hits.some(hit=>hit.warded))s.ward=false;
    const loss=s.hp-fight.heroHp;s.hp=fight.heroHp;s.gold+=enemy.gold;
    if(t==='Q')s.bosses.push(s.floor);
    const promotion=awardExperience(s,enemy.xp);
    s.message='击败'+enemy.name+'，损失 '+loss+' 生命，获得 '+enemy.gold+' 枚旧金币、'+enemy.xp+' 经验。'+promotion;
    if(link?.source===pos)s.message+=link.kind==='rail'?'本层星轨已开放。':'孢光消散，受援守卫失去抢攻。';
    else if(enemy.supported)s.message+='孢光连线消散。';
  }else if(t==='C'){
    const part=shipParts.find(item=>item.floor===s.floor&&item.pos===pos);
    if(!part||!['y','b'].includes(bearing))throw Error('请选择用铜钥或靛钥打捞船具。');
    if(!canRestore(s,part,bearing))throw Error('打捞需要 '+paymentLabel(part,bearing)+'。');
    s.gold-=part.gold;s.keys[bearing]-=part.keys[bearing];
    s.message='修复'+part.name+'，已装回末班船。';
  }else if(t==='K'){
    const next=outpostResult(s);
    s.message='巡守整备完成。生命 +'+(next.hp-s.hp)+'，攻击 +'+(next.atk-s.atk)+'，防御 +'+(next.def-s.def)+'。';
    if(next.xp)s.message+='训练获得 '+(next.xp-s.xp)+' 经验，升至 '+levelProgress(next.xp).level+' 级。';
    Object.assign(s,next);
  }else if(t==='u'){
    s.message=useStation(s,bearing);
  }else if(t==='v'){
    if(!s.etched.includes(zone))throw Error('需要本区的刻印钥。');s.message='刻印钥打开了印室。';
  }else{
    let effect='';
    if(t in s.keys)s.keys[t]++;
    if(t==='a'||t==='d'){
      const gain=s.floor===1&&t==='a'?4:growth(s,pos);
      s[t==='a'?'atk':'def']+=gain;effect=(t==='a'?'攻击':'防御')+' +'+gain;
    }
    if(t==='h'||t==='H'){const gain=t==='H'?amberHealing(zone):[35,19,22,25,28][zone];s.hp+=gain;effect='生命 +'+gain;}
    if(t==='g'){s.gold+=6+zone;effect='旧金币 +'+(6+zone);}
    if(t==='t')s.etched.push(zone);
    if(t==='i'&&!s.seals.includes(zone))s.seals.push(zone);
    if(t==='s'){s.atk+=2;s.def+=2;effect='攻防各 +2';}
    s.message='取得'+treasure[t]+(effect?'，'+effect:'')+'。';
    if(t==='t'&&s.floor===5&&!s.seals.includes(0))s.message+='现在可以回 3F 开印室。';
  }
  (s.cleared[s.floor]??=[]).push(pos);s.pos=pos;
}
export function describe(s,focusPos=null){
  const locals=residentsHere(s), at=new Map(locals.map(spot=>[spot.pos,personById(spot.id)]));
  const rows=tiles(s).map((row,y)=>[...row].map((_,x)=>{
    const p=y*13+x,person=at.get(p);
    return p===s.pos?'@':person?(person.shop?'S':'N'):tileAt(s,p);
  }).join(''));
  const progress=levelProgress(s.xp),foes=[],focus=[];
  const grid=tiles(s),board=grid.join(''),guards=floorGuards(grid,s.cleared[s.floor]);
  for(let pos=0;pos<board.length;pos++){
    const t=tileAt(s,pos);
    if(!enemyTiles.includes(t))continue;
    const {enemy,result,reason,loss}=encounter(s,pos);
    const cost=result.outcome==='won'?'损血 '+loss:'无法取胜';
    if(pos===focusPos){
      focus.push('关注守卫　'+(enemy.elite?'精英 · ':'')+enemy.name+' · 第 '+(Math.floor(pos/13)+1)+' 行 '+(pos%13+1)+' 列',
        '出战兵装　'+s.gear.weapon.name,
        '交锋预测　'+(result.outcome==='won'?cost+' · 战后生命 '+result.heroHp:
          result.outcome==='blocked'?'攻击尚未穿透敌方护甲。':'战败 · 战后生命 0'));
      if(reason&&reason!=='攻击尚未穿透敌方护甲。')focus.push('挑战条件　'+reason);
    }
    foes.push(t+' '+(enemy.elite?'精英 · ':'')+enemy.name+(enemy.supported?'（孢光抢攻）':'')+' · '+(reason?reason+'（交锋推演：'+cost+'）':cost)+' · '+enemy.xp+' 经验 · 第 '+(Math.floor(pos/13)+1)+' 行 '+(pos%13+1)+' 列');
  }
  const link=activeFormation(s),parts=restoredParts(s),reward=branchReward(s,s.floor);
  const notes=[
    '第 '+s.floor+' 层 · '+floorName(s.floor),
    '生命 '+s.hp+'　攻击 '+s.atk+'　防御 '+s.def+'　旧金币 '+s.gold,
    '旅人 '+progress.level+' 级 · 经验 '+progress.into+' / '+progress.needed+' · 剩余守卫 '+guards.remaining+' / '+guards.total,
    '装备 '+s.gear.weapon.name+' / '+s.gear.shield.name+' · 护灯'+(s.ward?'已亮':'未点亮'),
    '钥匙 铜 '+s.keys.y+' · 靛 '+s.keys.b+' · 绯 '+s.keys.r,
    '守钟线索　'+(missingSeal(s)||sealLead(s)),...focus
  ];
  if(parts.length)notes.push('归航船具 '+parts.length+'/'+availableParts(s).length+' · '+parts.map(p=>p.name).join('、'));
  if(s.ferryLights)notes.push('渡船已装上双舷灯。');
  if(reward)notes.push('支路回报　'+reward);
  if(s.finished)notes.push('五钟齐鸣 · '+voyageLine(parts),homeportEpilogue);
  if(s.finished&&s.ferryLights)notes.push(runningLights.ending);
  if(link)notes.push(formationRecord(link),formationHint(link));
  const legend=['@ 旅人','# 墙','N 居民','S 商贩','> 上行阶梯'];
  if(rows.some(r=>r.includes('K')))legend.push('K 巡守整备台（本层可用一次）');
  if(rows.some(r=>r.includes('H')))legend.push('H 浓潮露（生命 +'+amberHealing(chapter(s.floor))+'）');
  if(rows.some(r=>r.includes('C')))legend.push('C 船具打捞箱');
  if(board.includes('u'))legend.push('u '+stationNames[s.floor]);
  return [...notes,...rows,legend.join(' · '),...foes,
    ...locals.map(spot=>{const p=personById(spot.id);return p.name+' · '+p.role;})].join('\n');
}
