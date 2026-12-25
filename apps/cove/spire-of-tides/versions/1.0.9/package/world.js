import {experienceReward} from './growth.js';
import {roster} from './bestiary.js';
export const WIDTH = 13;
export const HEIGHT = 11;
export {harborSignals, homeportArrival} from './ferry-log.js';
export const homeportEpilogue = '天亮时，青穗把最后一份早饭递给了灯儿。票亭外，又挂出了早班船的木牌。';
export const regions = [
  {name:'盐风门庭',tag:'SALTWARD',color:'#63cbb9',stone:'#385458',base:'#172d32',mist:'#305f64',seal:'海盐印',boss:'搁浅的铜鲸',enemies:['盐壳螺','滩涂巡灯','堤岸石卫','珊瑚寄居蟹'],lore:'海从镇上退去，留下了一座倒映在沙里的塔。铜鲸看守着第一口沉钟。'},
  {name:'琥珀窑庭',tag:'EMBER KILN',color:'#eeab67',stone:'#634b46',base:'#32292c',mist:'#754f42',seal:'琥珀印',boss:'熔金陶俑',enemies:['烬尾蛾','炭芯走灯','炉壁陶卫','釉衣蜥'],lore:'第二口钟在一座仍然温热的窑里。火夫曾用熔掉的船锚铸造它。'},
  {name:'藻镜书库',tag:'KELP ARCHIVE',color:'#a4c778',stone:'#435c50',base:'#202e2c',mist:'#466551',seal:'藻纹印',boss:'无页典守',enemies:['苔墨螺','荧孢巡者','书脊石卫','镜叶螳'],lore:'馆藏目录刻在海藻的背面。潮水褪下一层，名字才露出一行。'},
  {name:'紫雾星台',tag:'VIOLET WATCH',color:'#b3a6e6',stone:'#544d69',base:'#282b3d',mist:'#545577',seal:'星砂印',boss:'失轨星仪',enemies:['雾翼蛾','偏星哨','月相石卫','碎晶鸮'],lore:'守夜人拆下望远镜，把它对准塔底。第四次钟响以前，没有星光能从这里逃走。'},
  {name:'白潮王冠',tag:'PALE CROWN',color:'#e5cf8c',stone:'#5f5f5c',base:'#2b3438',mist:'#606e70',seal:'白潮印',boss:'白潮执钟者',enemies:['银沫螺','冠冕哨','盐柱石卫','溯潮鳐'],lore:'五座钟共用一道裂纹。抵达塔冠的人，可以把它们敲成同一个声音。'}
];
const floorNames = [
 '引潮门 盐秤房 沉锚廊 听浪井 拾贝台 干船坞 断桥岗 蚌壳市 旧堤闸 铜鲸泊位',
 '煤灯梯 釉墙巷 琥珀柜 熔砂池 倒炉井 风箱道 铆钉台 赤砖市 冷却渠 铸面王座',
 '拓印厅 苔色书脊 镜叶匣 藻墨池 晒纸间 错字廊 绢册梯 鱼骨索引 沉卷门 无页中庭',
 '测距坪 偏光室 辰砂柜 云标尺 月蚀盘 回声笼 雁轨桥 星屑集 天顶闸 倾斜子午线',
 '落冠阶 银砂桥 白潮圣龛 盐花台 折光井 雪纹柱 逆流庭 归港台 长鸣门 第五钟室'
].flatMap(row=>row.split(' '));
export const floorName = floor => floorNames[floor-1];
export const chapter = floor => Math.floor((floor-1)/10);
export const stage = floor => (floor-1)%10+1;
export const treasure = {
 y:'铜钥匙',b:'靛钥匙',r:'绯钥匙',Y:'铜门',B:'靛门',R:'绯门',a:'刃晶',d:'甲晶',h:'潮露瓶',H:'浓潮露',
 g:'旧金币',C:'打捞箱',u:'航标',s:'兵装匣',K:'巡守整备台',v:'印室封条',t:'刻印钥',i:'区域印章',S:'巡塔商人', '<':'下行阶梯','>':'上行阶梯','*':'终潮钟'
};
export const amberHealing=tier=>60+10*tier;
export const enemyTiles = '1234Q';
export const doors = {Y:'y',B:'b',R:'r'};
export function floorHint(floor) {
 const z=regions[chapter(floor)], n=floor-stage(floor);
 return [
 '点选地面移动。点守卫可先看战损，再决定是否交战。',
 '去楼梯要经过守卫。先捡入口附近的刃晶和甲晶，再点守卫比较战损。',
 '封条后是'+z.seal+'。刻印钥在第 '+(n+5)+' 层。',
 '巡塔商人收旧金币。甲晶能减少敌人的每一次反击。',
 '找到刻印钥，回第 '+(n+3)+' 层开印室。楼层簿能返回已到访的楼层。',
 '侧室的兵装匣值得留一把钥匙。精英守卫的战损会随成长下降。',
 '这里有通往第 '+(n+9)+' 层闸门的绯钥匙，离开前留心岔路。',
 '下一层的绯门会耗一把绯钥匙。商人也收本区域积下的金币。',
 '绯门后的楼梯通往守钟台。可以先回头补给，再迎战首领。',
 '击败'+z.boss+'需要'+z.seal+'。印室在第 '+(n+3)+' 层。'
 ][stage(floor)-1];
}
// Fixed keeper statistics at each chapter summit. Players can outgrow a floor
// by taking side paths or returning with better equipment.
const keeperStats=[
 {hp:94,atk:67,def:39}, {hp:142,atk:108,def:63}, {hp:185,atk:152,def:86},
 {hp:238,atk:212,def:110}, {hp:410,atk:258,def:133}
];
export const keeperLevelRanges=[[7,8],[13,14],[18,21],[22,27],[27,34]];
const cabinetLantern = {name:'巡窑炭芯走灯', hp:58, atk:74, def:38};
const sandLizard = {name:'熔砂釉衣蜥', hp:64, atk:84, def:41};
const sandGuard = {name:'熔砂炉壁陶卫', atk:80};
// HP, ATK and DEF for the four Saltward species in map-token order.
// Lanterns strike first but fall to a short blade. The heavier guards survive
// that opening hit; the common snail remains an inexpensive fight on the stairs.
const saltwardStats = [
 // Salt Snail      Mudflat Lantern    Dike Golem       Coral Hermit Crab
 [[20,11,6],       [10,13,7],         [16,15,12],      [22,17,7]],
 [[22,14,8],       [12,16,8],         [28,18,11],      [24,20,9]],
 [[24,17,11],      [14,19,9],         [30,21,14],      [26,23,12]],
 [[26,20,14],      [16,22,10],        [32,24,17],      [28,26,13]],
 [[29,24,15],      [18,33,11],        [35,28,19],      [31,30,14]],
 [[31,27,16],      [20,39,12],        [37,35,20],      [33,37,15]],
 [[33,31,17],      [22,45,13],        [39,42,21],      [39,45,16]],
 [[35,34,18],      [24,51,14],        [41,49,22],      [46,53,17]],
 [[37,37,19],      [26,57,15],        [43,56,23],      [53,59,18]],
 [[40,41,20],      [28,63,16],        [46,63,24],      [54,65,19]]
];
// Match position and species so a previously surveyed floor keeps its own occupants.
const guardPosts = {
 6: {'4': {47: {name:'船坞钳卫', hp:58, atk:57, def:22}}},
 8: {'4': {101: {name:'蚌市钳卫', hp:70, atk:61, def:25}}},
 9: {
  '1': {31: {name:'闸池盐壳螺', hp:56, atk:59, def:23, note:'厚盐裹住了螺壳。若第一刀没能破壳，它就会反击。'}},
  '3': {31: {name:'截潮石卫', hp:83, atk:74, def:31, note:'北龛的刃晶藏在它身后。它挥臂很慢，先看换刀或点灯能省下几次反击。'}}
 },
 13: {
  '2': {73:cabinetLantern, 101:cabinetLantern, 121:cabinetLantern},
  '4': {29:{name:'藏药釉衣蜥', hp:54, atk:99, def:34}, 105:{name:'守柜釉衣蜥', hp:54, atk:91, def:34}}
 },
 14: {'3':{89:sandGuard, 102:sandGuard}, '4':{29:sandLizard, 119:sandLizard}}
};
// Optional salvage rooms have their own guards. Match the saved floor edition as
// well as the tile so a returning traveller can finish the room they started.
const salvagePosts = {
 24: {'4': {115: {name:'封函镜叶螳', hp:100, atk:147, def:90}}},
 28: {'3': {126: {name:'装帧石卫', hp:99, atk:169, def:115}}},
 33: {'4': {31: {name:'护匣碎晶鸮', hp:114, atk:187, def:121}}},
 35: {'2': {15: {name:'月蚀偏星哨', hp:100, atk:203, def:144}}},
 39: {'4': {102: {name:'双弦碎晶鸮', hp:129, atk:215, def:139}}},
 49: {'2': {81: {name:'断缆冠冕哨', hp:132, atk:268, def:178}}}
};
export function foe(tile,floor,pos,salvageRoutes=true){
 const z=chapter(floor),r=regions[z],i=enemyTiles.indexOf(tile);
 if(!tile||tile.length!==1||i<0)return null;
 const xp=experienceReward(tile,floor);
 if(tile==='Q')return {...keeperStats[z],name:r.boss,gold:(z===0?24:20+z*2),xp,move:roster[z][i][2],trait:'守钟'};
 const glazed=z===1&&tile==='4';
 const ascent=Math.max(0,floor-2);
 const pressure=Math.min(10,Math.max(0,floor-10)*2);
 const enemy = {
  name:r.enemies[i],hp:18+Math.floor(floor*2.2)+[0,2,6,2][i],
  atk:9+Math.floor(floor*2.65)+Math.round(ascent*.725)+i*2+pressure+[0,4,2,5][i]*z-(glazed?2:0),
  def:4+Math.floor(floor*2.35)+Math.round(ascent*.32)+[0,0,3,1][i],
  gold:(z===0?[4,6,8,10]:[3,4,5,7])[i],xp,trait:['普通','先手','铁甲','连击'][i],...(glazed?{move:'glaze'}:{})
 };
 if(z===0){
   [enemy.hp,enemy.atk,enemy.def]=saltwardStats[floor-1][i];
 }else if(z===1 && tile!=='1'){
   // After the first bell the kiln's lantern, stone guard and lizard inherit
   // the summit attack, then gain two per floor until their kiln curve overtakes it.
   const depth=floor-10;
   const [summitHp,summitAttack]=saltwardStats[9][i];
   enemy.atk=Math.max(enemy.atk,summitAttack+2*depth);
   if(tile==='4')enemy.hp=Math.max(enemy.hp,summitHp+depth);
 }
 const salvage=salvageRoutes&&salvagePosts[floor]?.[tile]?.[pos];
 const posted=salvage||guardPosts[floor]?.[tile]?.[pos];
 return posted?{...enemy,...posted,elite:true,...(salvage?{salvagePost:true}:{})}:enemy;
}
