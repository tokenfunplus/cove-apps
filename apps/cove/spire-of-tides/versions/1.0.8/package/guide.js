import {localizeTree} from './language-ui.js';
import {mountPicker,syncPicker} from './picker.js';
import {activeFormation,formationHint,elitePositions} from './tactics.js';
import {drawItem} from './equipment-art.js';
import {campaignFloor,approachNote,chapterNote,sealLead,floorGuards,hasSalvageRoutes} from './campaign.js';
import {floorName,chapter,floorHint,foe,enemyTiles,regions,keeperLevelRanges} from './world.js';
import {geography,roster,beastGlyph} from './bestiary.js';
import {regionalSize,drawRegionalKeeper} from './regional-keepers.js';
import {drawColossus} from './bell-colossus.js';
import {plotFloor} from './map-art.js';
import {locals,residentSpots,personById} from './people.js';
import {availableParts,branchReward} from './salvage.js';
import {blades,shields,equipmentPrice} from './market.js';
import {weaponAffixText} from './equipment.js';

function floorBestiary(grid,floor,zone,state){
 const entries=[],board=grid.join(''),salvage=hasSalvageRoutes(state,floor);
 for(const i of [4,0,1,2,3]){
  const token=enemyTiles[i],on=i===4?10*(zone+1):floor,byName=new Map();
  for(let p=board.indexOf(token);p!==-1;p=board.indexOf(token,p+1)){
   const enemy=foe(token,on,p,salvage);byName.set(enemy.name,enemy);
  }
  const enemies=byName.size?[...byName.values()]:[foe(token,on)];
  for(const f of enemies)entries.push({i,on,f});
 }
 return entries;
}

export function showGuide(root,floor,state,preview){
 const z=chapter(floor);
 const previousPicker=root.querySelector('.guide-select .picker-trigger:focus')?.id;
 root.closest('dialog').classList.add('atlas');
 root.innerHTML='<div class="dialog-head"><h2 id="dialog-title">航塔图鉴</h2></div><div class="guide-select"><div class="picker-field"><span>海域</span><select id="guide-region" aria-label="海域"></select></div><div class="picker-field"><span>楼层</span><select id="guide-floor" aria-label="楼层"></select></div></div><section class="atlas-columns"><div class="atlas-map"><canvas id="chart" width="312" height="264" aria-label="所选楼层全图"></canvas><h3 id="ground"></h3><p id="chart-note" class="muted"></p><p id="neighbors" class="hint"></p><p id="floor-clue" class="hint"></p></div><div class="atlas-roster"><h3>本区生物志</h3><div id="beasts"></div></div></section><h3>兵装与补给</h3><div id="armory"></div><div id="supply-note"></div>';
 const el=id=>root.querySelector('#'+id);
 const zones=el('guide-region'), floors=el('guide-floor');
 regions.forEach((r,i)=>zones.add(new Option(r.name,i,false,i===z)));
 for(let n=z*10+1;n<=z*10+10;n++)floors.add(new Option(n+'F · '+floorName(n),n,false,n===floor));
 zones.onchange=()=>showGuide(root,Number(zones.value)*10+1,state,preview);
 floors.onchange=()=>showGuide(root,Number(floors.value),state,preview);
 mountPicker(zones,'海域');mountPicker(floors,'楼层');
 const grid=campaignFloor(state,floor), spots=residentSpots(floor,grid).map(s=>({...s,...personById(s.id)}));
 const formation=activeFormation(state,floor);
 plotFloor(el('chart'),{grid,formation,elites:elitePositions(state,floor),gone:new Set(state.cleared[floor]),pos:grid.join('').indexOf('<'),residents:spots,zone:z});
 el('ground').textContent=floorName(floor)+' · '+geography[z][0]+' · '+floorGuards(grid).total+' 名守卫';
 el('chart-note').textContent=floor===1?'西闸和工具房共用一把铜钥匙。沿东堤可以直接面对石卫。':geography[z][floor%10===0?2:1];
 el('floor-clue').textContent=[formation&&formationHint(formation),approachNote(state,floor)||chapterNote(state,floor)||floorHint(floor),branchReward(state,floor)].filter(Boolean).join(' ');
 el('neighbors').textContent='本层人物 · '+(locals(floor).map(p=>p.name+'（'+p.role+'）').join('、')||'无人驻留');
 for(const {i,on,f} of floorBestiary(grid,floor,z,state)){
  const box=document.createElement('div');box.className=i===4?'beast boss':'beast';
  box.innerHTML='<canvas width="26" height="22" aria-hidden="true"></canvas><div><b></b><small></small><p></p></div>';
  const c=box.querySelector('canvas').getContext('2d');
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  if(z===4&&i===4){
   c.canvas.width=84;c.canvas.height=58;box.classList.add('colossus-entry');
   drawColossus(rect,2,2);
  }else if(i===4){
   const {width,height}=regionalSize(z);
   c.canvas.width=56;c.canvas.height=48;
   drawRegionalKeeper(rect,z,Math.floor((56-width)/2),Math.floor((48-height)/2));
  }else beastGlyph(rect,5,8,z,i,1,f.elite);
  box.querySelector('b').textContent=(i===4?on+'F 守钟者 · ':f.elite?'精英 · ':'')+f.name;
  box.querySelector('small').textContent=on+'F 数值 · 生命 '+f.hp+' / 攻 '+f.atk+' / 防 '+f.def+' / '+f.gold+' 金 / '+f.xp+' 经验';
  box.querySelector('p').textContent=(f.note??roster[z][i][1])+(i===4?' 挑战参考 '+keeperLevelRanges[z].join('–')+' 级，可提前交战。':'');
  if(i===4){const btn=document.createElement('button');btn.textContent='预演守钟招式';btn.onclick=()=>preview(on);box.lastElementChild.append(btn);}
  el('beasts').append(box);
 }
 for(const [id,name,bonus] of [['blade',blades[z],'攻击 +'+(4*(z+1))],['shield',shields[z],'防御 +'+(2*(z+1))]]){
  const item=document.createElement('div'),icon=document.createElement('canvas'),info=document.createElement('span');
  const label=document.createElement('b'),detail=document.createElement('small');label.textContent=name;detail.textContent=bonus+' · '+equipmentPrice(id==='blade'?'weapon':'shield',z)+' 金';
  drawItem(icon,id,z);info.append(label,detail);
  if(id==='blade'){
   const effect=document.createElement('small');effect.textContent=weaponAffixText({name});info.append(effect);
  }
  item.append(icon,info);el('armory').append(item);
 }
 const parts=availableParts(state);
 const rows=[
  ['旅人等级','击败守卫获得经验，每次升级永久增加 1 攻击、1 防御。武器决定刀路，等级提升也会改变出招和收势。'],
  ['换装','买过的武器可以在角色菜单中免费换装。换装后，攻击随武器的加成与特性变化。每区第 8 层的行商会备两种兵装。29F 的阿满沿用 28F 货单，31F 的小铆也可换装。'],
  ['旧金币','打倒守卫或拾取钱袋取得。货摊售护具、药和磨石，铸匠售兵装，药柜另有浓潮露和靛钥匙。同区同商贩共用库存。30、40、50F 的阿满另备 4 瓶浓潮露，常备药用完后每瓶加 6 金。'],
  ...(parts.length?[['船具打捞箱','码头工人把船具封存在 '+parts.map(p=>p.floor+'F').join('、')+' 的支路深处。点木箱查看材料和价格，修复的船具可在角色行装查看，并会随末班船归港。']]:[]),
  ['钥匙与刻印','铜、靛、绯门各耗一把同色钥匙。 '+(z===3?sealLead(state,floor):chapterNote(state,floor)||sealLead(state,floor))],
  ['巡守整备台','10、20、27、35、44F 各可免费整备一次。前三处分别补到 470、360、480 生命，等级不足时分别补到 7、13、17 级。35F 最多回复 270，44F 最多回复 300，两处最多补到 500 生命。点台面可预览生命和基础攻防的变化，装备加成另计。'],
  ['护灯油','药柜限量出售。买下后随身携带，在行装里点灯可抵消下一次会扣血的敌击。先手怪和高攻守钟者尤其值得用。'],
  ['潮露、晶石与兵装匣','潮露立即回复生命。地图上金色瓶身、白色十字的浓潮露与同区药柜效力相同，每处只能领取一次。刃晶与甲晶永久增加攻防，兵装匣各加 2 点攻防。门后的物资需要权衡钥匙成本。']
 ];
 for(const [name,note] of rows){const p=document.createElement('p'),b=document.createElement('b');b.textContent=name+'　';p.append(b,note);el('supply-note').append(p);}
 localizeTree(root);
 syncPicker(zones);syncPicker(floors);
 if(previousPicker)el(previousPicker).focus({preventScroll:true});
}
