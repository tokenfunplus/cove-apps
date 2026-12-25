import {levels} from './levels.js';
import {chapter,enemyTiles,regions} from './world.js';
import {awardExperience,experienceReward} from './growth.js';

// Each landmark replaces an existing object on walkable ground. The original surveys
// remain available for chapters already entered in saves made before the refit.
const landmarks = new Map([
  [13, {105:'4',118:'u'}], [15,{76:'u'}], [17,{76:'g'}], [19,{71:'3'}],
  [23, {69:'.',68:'u'}], [25,{42:'h'}], [26,{122:'i'}],
  [32, {68:'u'}], [33,{31:'4',18:'s'}], [35,{20:'g'}], [36,{18:'u'}],
  [37, {22:'h'}], [39,{96:'2'}],
  [42, {23:'u'}], [43,{127:'3',128:'s'}], [45,{102:'g'}], [46,{50:'u'}],
  [47, {98:'g'}], [49,{120:'.',99:'u'}]
]);
// Fixed changes to patrol positions on the surveyed floor plans (row * 13 + column).
// Upper floors keep side fights optional even as more guards occupy the approaches.
const patrolChanges = new Map([
  [2, {96:'.',101:'1'}],
  [3, {59:'.'}],
  [4, {18:'.'}],
  [7, {48:'.',127:'2'}],
  [9, {31:'1',109:'.'}],
  [11, {43:'1',81:'.'}],
  [13, {16:'H',29:'4',76:'.',121:'2',122:'H',126:'.'}],
  [14, {29:'4',63:'H'}],
  [15, {49:'1',102:'.',123:'2'}],
  [16, {42:'1'}],
  [17, {23:'1',87:'.',96:'3'}],
  [18, {74:'2'}],
  [19, {15:'4',45:'2',71:'.',74:'.'}],
  [20, {23:'2',58:'h'}],
  [21, {27:'2'}],
  [22, {100:'1'}],
  [23, {53:'2',79:'a',96:'3'}],
  [24, {81:'2',105:'4'}],
  [25, {33:'4',63:'.',118:'2'}],
  [26, {20:'2',107:'1'}],
  [27, {79:'1',127:'2'}],
  [28, {53:'1',119:'3'}],
  [29, {20:'H',33:'3',66:'2',107:'2'}],
  [30, {14:'1',97:'3'}],
  [31, {20:'1',93:'H',96:'4'}],
  [32, {74:'1',83:'2'}],
  [33, {67:'1',94:'4'}],
  [34, {69:'3',99:'1'}],
  [35, {15:'4',19:'3',113:'g',126:'2'}],
  [36, {76:'2',80:'.',98:'4'}],
  [37, {21:'4',60:'1',95:'2'}],
  [38, {53:'1',68:'1',128:'2'}],
  [39, {17:'1',33:'3'}],
  [40, {18:'>',19:'h',23:'1',24:'.',45:'s',58:'h',71:'h',84:'h',97:'1',119:'H',123:'h'}],
  [41, {21:'4',74:'3',123:'2'}],
  [42, {59:'4',94:'2',118:'1'}],
  [43, {15:'.',20:'4',57:'2',101:'1'}],
  [44, {27:'1',112:'2',126:'1'}],
  [45, {22:'3',66:'2',76:'1'}],
  [46, {18:'4',53:'1',68:'2',102:'4',126:'3'}],
  [47, {17:'2',40:'4',121:'3'}],
  [48, {20:'2',27:'2',76:'1',92:'4'}],
  [49, {31:'1',47:'1',70:'2',100:'4'}],
  [50, {23:'1',71:'3',97:'2'}],
]);
function applyChanges(grid,edits){
  if(!edits)return grid;
  return grid.map((row,y)=>Array.from(row,(tile,x)=>edits[y*13+x]??tile).join(''));
}
// Supply changes are shared by every map edition. The 41F bottle keeps its
// original position so a previously collected potion stays spent on reload.
const supplyChanges=new Map([
  [5,{27:'H',59:'H'}], [8,{47:'H',76:'.',119:'S'}], [10,{124:'K'}],
  [20,{119:'K'}], [21,{115:'H'}], [27,{120:'K'}], [34,{21:'H'}],
  [35,{93:'H',106:'K'}], [41,{22:'H'}], [43,{66:'H'}], [44,{19:'.',105:'K',119:'S'}], [50,{14:'H'}]
]);
const surveyed=levels.map((grid,i)=>applyChanges(grid,supplyChanges.get(i+1)));
const charts=surveyed.map((grid,i)=>applyChanges(grid,landmarks.get(i+1)));
const patrolled=charts.map((grid,i)=>applyChanges(grid,patrolChanges.get(i+1)));
// Keep earlier surveys intact for rooms already visited in a pre-salvage save.
const salvageRooms=new Map([
  [24,{128:'C'}],[28,{126:'3'}],[35,{14:'C',15:'2'}],
  [39,{74:'s'}],[49,{68:'C'}]
]);
const salvageCharts=patrolled.map((grid,i)=>applyChanges(grid,salvageRooms.get(i+1)));
// The north niche is a dead end behind the stone guard. The same blade crystal
// occupied the east landing on older surveys; those charts stay intact in saves.
const sluiceCache=applyChanges(salvageCharts[8],{18:'a',22:'.',31:'3'});
export function hasSalvageRoutes(s,floor){
  return floor>Math.max(s.preSalvageThrough||0,s.originalPatrolsThrough||0,s.legacyThrough||0);
}
export function upgradeRun(s){
  if(s.version===1){
    s.legacyThrough=Math.ceil(s.highest/10)*10;
    s.version=2;
  }
  if(s.version===2){
    // An earlier visit must keep the exact guards, residents and cleared coordinates.
    s.originalPatrolsThrough=Math.max(s.highest,s.legacyThrough||0);
    s.xp=0;
    let earned=0;
    for(const [floor,positions] of Object.entries(s.cleared)){
      const map=campaignFloor(s,Number(floor)).join('');
      for(const pos of new Set(positions))earned+=experienceReward(map[pos],Number(floor));
    }
    awardExperience(s,earned);
    s.version=3;
  }
  if(s.version===3){
    if(s.cleared[40]&&40>(s.originalPatrolsThrough||0)&&40>(s.legacyThrough||0)){
      // Keep the two potions and the equipment chest spent at their new positions.
      const moved={24:84,93:45,124:123};
      s.cleared[40]=s.cleared[40].map(pos=>moved[pos]??pos);
    }
    s.version=4;
  }
  if(s.version===4){
    s.preSalvageThrough=s.highest;
    s.version=5;
  }
  if(s.version===5){
    if(s.highest>=9)s.originalTidegate=true;
    s.version=6;
  }
  return s;
}
export function hasOriginalQuest(s,floor){
  return floor<=10 || floor<=(s.legacyThrough||0);
}
export function campaignFloor(s,floor=s.floor){
  if(floor===9&&!s.originalTidegate&&floor>Math.max(s.originalPatrolsThrough||0,s.legacyThrough||0))return sluiceCache;
  if(hasSalvageRoutes(s,floor))return salvageCharts[floor-1];
  if(floor<=(s.legacyThrough||0))return surveyed[floor-1];
  return (floor<=(s.originalPatrolsThrough||0)?charts:patrolled)[floor-1];
}
export function floorGuards(grid,cleared=[]){
  const board=grid.join('');
  const total=Array.from(board).filter(tile=>enemyTiles.includes(tile)).length;
  const defeated=Array.from(new Set(cleared)).filter(pos=>enemyTiles.includes(board[pos])).length;
  return {total,remaining:total-defeated};
}
export function landmarkDone(s,floor){
  const pos=campaignFloor(s,floor).join('').indexOf('u');
  return (s.cleared[floor]||[]).includes(pos);
}
export const stationNames={13:'红釉片',15:'炉心砂',23:'旧船拓页',32:'观星尺',36:'偏光镜',42:'桥灯',46:'柱灯',49:'门灯'};
export function sealLead(s,floor=s.floor){
  const z=chapter(floor),seal=regions[z].seal;
  if(s.seals.includes(z))return seal+'已入手。';
  if(floor===3&&s.etched.includes(0))return '用刻印钥解开西侧印室的封条，再往南一步取'+seal+'。';
  if(hasOriginalQuest(s,floor)){
    const keyFloor=z*10+5,vault=z*10+3;
    return s.etched.includes(z)?'带刻印钥回第 '+vault+' 层取'+seal+'。':'第 '+keyFloor+' 层取刻印钥，再回第 '+vault+' 层取'+seal+'。';
  }
  if(z===1){
    const missing=[13,15].filter(f=>!landmarkDone(s,f));
    return missing.length?'集齐'+missing.map(f=>f+'F 的'+stationNames[f]).join('和')+'，请弥砂铸印。':'材料已齐，在 11、16 或 20F 找弥砂铸印。';
  }
  if(z===2)return landmarkDone(s,23)?'去 21、26 或 30F 找岑墨校印，或开 26F 侧室取印。':'去 23F 拓旧页交给岑墨，或直接开 26F 侧室取印。';
  if(z===3)return landmarkDone(s,32)?'观星尺记下了「西弦」。带着读数去 36F 校准偏光镜。':'先读 32F 观星尺，再去 36F 校准偏光镜。';
  return '点亮'+[42,46,49].filter(f=>!landmarkDone(s,f)).map(f=>f+'F '+stationNames[f]).join('、')+'，三灯合鸣即可取印。';
}
export function chapterNote(s,floor){
  if(hasOriginalQuest(s,floor))return null;
  return [
    '', '在 13F 和 15F 分头取材，交给铸钟匠弥砂。炉火已经烧穿旧绯闸。',
    '书库有两条取印路。23F 拓页可找岑墨校印，26F 侧室也藏有原印。27F 的绯钥可开 29F 主闸。',
    '32F 记录星位，36F 调镜。旧绯闸已被失轨的巡哨占据。',
    '42F、46F、49F 各有一盏海灯，点亮全部即可召回白潮印。'
  ][chapter(floor)];
}

const approachNotes={
  13:'红釉片在西南的守柜釉衣蜥身后。铜门通往南廊的浓潮露和甲晶。北边藏药釉衣蜥护着另一瓶浓潮露，可留待换装再取。',
  14:'入口旁的熔砂釉衣蜥守着近路。沿西廊北上可绕行，收集晶石、经过商摊，再从东廊的浓潮露走向两名陶卫。',
  5:'沿入口西廊向南找铜钥，打开南廊铜门。过门往东两格，再向北穿过浓潮露，就到刻印钥。带钥匙回 3F 开印室。',
  8:'入口东边是阿满的货摊。北廊的巡灯和石卫之间有浓潮露，可以分两段过岗。',
  10:'入口东侧有铜钥。沿走廊经过阿满的摊位，再往东两格是巡守整备台。战前可先查看补训效果。',
  20:'入口东边的巡守整备台可以补药和训练。到阿满摊上比较换装后的战损，留意陶俑碎釉后的第一击。',
  21:'从入口向北一步就能取浓潮露，再沿书廊接近荧孢巡者。',
  26:'岑墨能校印，素芦也在这一层开药柜。进侧室前，先比较两条路上的战损。',
  27:'从入口向东两格就是巡守整备台，在第一只镜叶螳之前。绯钥匙在东南角。素芦的药与上一层共用库存，整备台可以免费用一次。',
  29:'绯闸前有阿满的摊位，货物与 28F 共用库存。先整备，再选通往楼梯的路。',
  30:'无页典守会先攻。阿满的货单能算出你挡住整场交锋需要多少生命。',
  31:'入口往南一步就是禾婆的药柜。小铆也到了测距坪，可以补药、换装后再过镜廊。',
  32:'小铆能换兵装。若生命见底，可从楼层簿回 31F 找禾婆补药。',
  33:'通往楼梯有轻守卫可选。若要深入取兵装匣，先看碎晶鸮的双爪战损。素芦在这层歇脚。',
  35:'入口往东一步，再向北就是巡守整备台。先看补给和训练效果，再决定何时迎战偏星哨。',
  36:'调好偏光镜后，去雁轨桥前可以找素芦补药。',
  37:'桥上没有药柜。若连过两岗会见底，上一层的素芦离得最近。',
  40:'入口向东一步有浓潮露。沿中轴走，过雾翼蛾可取潮露和兵装匣。阿满的货单能算出星仪偶数轮追击的战损，敲钟后楼梯旁还有一瓶潮露。',
  41:'东北角的浓潮露可以从东侧通道取用。先补好生命，再决定要不要清掉支路上的溯潮鳐。',
  43:'西廊的溯潮鳐身后有一瓶浓潮露。往北去上层楼梯之前，可以在这里补给。',
  44:'从楼梯向北能到巡守整备台，向东能到阿满的摊位。可以在过铜门前补药、比较护具。',
  46:'点亮柱灯前可以先看两边守卫的战损。三道岗通向楼梯，支路的溯潮鳐可以稍后再打。',
  50:'钟铠裂开两次，反击会变重。西北龛里留着一瓶浓潮露；在阿满的摊位可核对整场需要的生命。'
};
const salvageApproaches={
  24:'东南底舱的打捞箱里有船名铜牌。封函镜叶螳每次反击都出两刀，差一击就能收手时，先去找刃晶再回来。上层楼梯在北廊。',
  28:'从南廊穿过装帧石卫的岗哨，可以绕到西北角的兵装匣。先看石卫的护甲和自己的攻击，兵装匣也可以留到登上新楼层后再取。',
  33:'往西走轻守卫的路可到楼梯。北侧护匣碎晶鸮守着兵装匣，每多打一轮就要多接两爪。素芦在这一层歇脚。',
  35:'入口往东一步、再向北就是巡守整备台。西北角的月蚀偏星哨总会先攻，先点护灯或换装再取它身后的返航星盘。',
  39:'向西可直达楼梯。东侧双弦碎晶鸮守着回廊，走进去还需一把靛钥才能打开兵装匣前的门。进回廊前可先看双爪战损。',
  49:'南廊的门灯通往白潮印。要修西侧岔路里的雾港引钟，还得先过断缆冠冕哨。点亮护灯，可以挡下它的先手。'
};
export function approachNote(state,floor){
  if(floor===5&&state.seals.includes(0))return '海盐印已入手。东南角的楼梯通往 6F 干船坞。';
  if(floor===5&&state.etched.includes(0))return sealLead(state,floor);
  if(hasSalvageRoutes(state,floor)&&salvageApproaches[floor])return salvageApproaches[floor];
  if(!supplyChanges.has(floor)&&floor<=(state.legacyThrough||0))return '';
  if(floor===40&&floor<=state.originalPatrolsThrough)return '星仪在偶数轮追击，可用阿满的货单先算战损。';
  if(floor<=(state.originalPatrolsThrough||0)&&[13,14,33,46].includes(floor))return '';
  return approachNotes[floor]||'';
}
