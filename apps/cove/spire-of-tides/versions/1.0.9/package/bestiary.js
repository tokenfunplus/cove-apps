import {drawRegionalGlyph} from './regional-keepers.js';
import {drawColossusGlyph} from './bell-colossus.js';
// Map glyphs, field notes and combat use this same ordered roster.
export const roster = [
 [
  ['snail','盐壳藏在湿沙里。它挪得很慢，适合试刀。'],['lamp','罩子里的火光先闪一下，随后就会抢攻。'],['golem','石甲很厚。让刃晶替你省下几次反击。'],['crab','左钳一落，右钳紧接着夹第二下。'],
  ['whale','铜鳍每第三次拍水便掀起巨浪，该次反击额外造成 14 点伤害。若第三刀先击倒它，浪头就落不下来。','heavy']
 ],[
  ['moth','循着火星飞行，翅缘沾着没烧尽的炭。'],['lamp','风箱刚一张开，炭芯便抢先喷火。'],['golem','高温烧结了外壳，要用足够的攻击破甲。'],['lizard','青釉只护住第一刀，该次伤害减半，至少 1 点。釉碎后每刀按全额结算。小心它甩尾后紧接的一口。'],
  ['effigy','第一刀击穿釉甲时伤害减半，最低 1 点。若陶俑仍站着，裂口会在当轮喷焰，反击额外造成 14 点伤害。','glaze']
 ],[
  ['snail','靠啃食索引过活，爬过处留着青墨。'],['spore','巡者先攻。孢光绿线连着另一名守卫时，对方也能抢攻一次。击败任一端，连线消散。'],['golem','脊背上压着整排石书，甲厚步缓。'],['mantis','前肢像两张对折的书页，每轮连斩两下。'],
  ['book','你还未挥刀，书页便剪成墨刃劈落。开场抢攻额外造成 16 点伤害。提前点亮护灯可挡住整击。','foreword']
 ],[
  ['moth','停在镜筒上时，翅斑看起来像两颗假星。'],['star','偏星哨先攻。有紫轨的岗哨会封路。击败该哨可解除本层封锁，校准 36F 偏光镜可解除全区封锁。'],['golem','月盘嵌在胸甲上，寻常的刀口难以穿透。'],['owl','一扑一回，两爪掠过同一道雾。'],
  ['orrery','每逢偶数轮，内环反击后，外环追击一次，比内环多造成 16 点伤害。抢在第二或第四刀击倒它，可避开那一轮的双击。','orbit']
 ],[
  ['snail','壳内藏着末班船航线上最后一点浪花。'],['star','冠上的尖齿先刺向靠近船钟的人。'],['golem','层层盐晶构成重甲。先看看换刃能省多少生命。'],['ray','双鳍逆浪拍击，在一轮内发起两次反击。'],
  ['warden','锁链拉紧时，巨像胸中的铜钟会裂开。生命首次跌至三分之二、三分之一时，那次反击各加 30、50 点伤害。一刀越过两线，只触发较重的一击。致命一刀可截断钟声。','ebb']
 ]
];
export const geography=[
 ['盐渍石堤','海水在青石缝中积成浅池。低矮的栈堤把房间分成数条通道。','三条栈堤汇入北端的泊位。搁浅的铜鲸正挡在登船阶前。'],
 ['烧釉砖窑','拱砖间嵌着熔流，短支廊尽头常有养护兵装的物资。','两条冷却廊包住窑膛。陶俑堵在北端，身后是离窑的石阶。'],
 ['海藻书库','刻有书脊的长墙分隔书库，窄廊尽头藏着侧室。','三排阅览走道在中央讲台前交汇。无页典守守在台阶上。'],
 ['星盘观测台','紫石地面刻有星轨，黄铜准线连接各座观测台。','镜廊沿子午线两侧展开。穿过中轴，星仪的两圈铜环正在错位转动。'],
 ['白潮灯塔','浅色盐柱与铜箍把回廊分开。沿塔冠向上，可以望见归港的灯。','五座灯龛面朝中央长廊。执钟者身后就是第五口钟。']
];
// All plates share a centre and baseline with the battlefield poses. Bosses can
// extend into the margin of the 24-pixel map tile without scaling their pixels.
// o/s/b/l/a/h: outline, shadow, body, light, accent, highlight.
function plate(colors, pattern, origin) {
 const rows = pattern.trim().split(/\s+/);
 const left = origin?.x ?? Math.floor((15 - Math.max(...rows.map(row => row.length))) / 2);
 const top = origin?.y ?? (11 - rows.length);
 const pixels = [];
 rows.forEach((row, y) => [...row].forEach((tone, x) => {
  if (tone !== '.') pixels.push([left + x, top + y, colors['osblah'.indexOf(tone)]]);
 }));
 return pixels;
}

const plates = [
 [
  // Salt spiral and raised feelers.
  plate(['#353e3c','#536e69','#90a69a','#d1d4b3','#a77957','#ffda9b'], `
   ....oooooo
   ...osbllllbo
   ..osllbsosblo
   ..oblbollosbo
   ..oslboblsblo..h
   ...oslbssblo..oao
   .ooooobbbbsoooabo
   obaaabbbbbbaaaao
   .osssssssssssso
  `),
  // A harbour light on two stilts.
  plate(['#283534','#665746','#a7774f','#d5a575','#82c4bc','#dbf6cf'], `
   ......ol
   .....obslo
   ....olllbbo
   ...obbbbbboo
   ....oaohaso
   ....oaohaso
   ....olllbbo
   .....obbo
   ....os..oo
   ...ol....ol
  `),
  // Basalt arch with a slit in the keystone.
  plate(['#293536','#516667','#859892','#bac4b0','#e0ab6a','#fff1a6'], `
   .....ollbbo
   ...ollbbbsbo
   .ollbboahobbo
   ollbbsobbsbbbo
   obsbbbo..obblbo
   osbsbo...obbsbo
   .obbo.....obbo
   obbbso...obbbsbo
   osssso...ossssso
  `),
  plate(['#372f31','#755447','#b7745d','#dfb28b','#df725c','#ffe2a4'], `
   .lo..........lo
   obbo..a..a..obblo
   olbo.oho.ho.obblo
   .obboobbbboobboo
   ...obblbblbbbo
   .obbbslbblsbbbo
   os.obbbaabbbo.so
   ..os.obbbbo.so
   .os...os.so..so
  `),
 ],[
  // Dark scorched wings with ember eyes on the trailing edges.
  plate(['#312d3c','#574356','#8d6473','#bba197','#f29556','#ffdd89'], `
   ooo.........ooo
   olaabo.....oblaao
   .olaasbo.oosaaalo
   ..obbssaoaassbbo
   ...oslbbaabslo
   ...obhaloahabo
   ....obasoasbo
   .....o.oao.o
   .......oh
  `),
  // A blue-iron cage and rocking tripod surround the carbon wick.
  plate(['#222f34','#41505c','#677f83','#abc2af','#ef8f4e','#fff0a6'], `
   .....ollo
   ....ob..so
   ...olllllbo
   ..osbbsbbbso
   ...obo.obo
   ...oboasbo
   ...obahabo
   ...obhhabo
   ..olbbbbbbo
   ...osbooso
   ..ol..s..bo
  `),
  // Low masonry furnace with three lit grate slots.
  plate(['#352e34','#57434b','#98635a','#c58e79','#f58a4e','#ffd583'], `
   ...ollbo.ollo
   ..olllbbblbbbo
   ..obbsbbbsbbbo
   oollbblllllbbboo
   obboossossosobbo
   obbohaoaaoahobbo
   .osohaoaaoahoso
   ...osbbbbbbso
   ..obbbo..obbbo
   ..ossso..ossso
  `),
  // A jade-glazed back and high, curling tail.
  plate(['#293a3b','#47676b','#639b96','#b3cfaa','#b77a59','#ffcc82'], `
   ............ollo
   ...........oblhol
   ..lo..l.llobbbblo
   obo..oblbbbbaao
   osboobbbbaabso
   .ossbbaaaaao
   ...osbbobbo
   ....obo..obo
   ...oao...oao
  `),
 ],[
  plate(['#293d3b','#45665c','#719270','#a7bd83','#598d90','#daf1ab'], `
   .....h....l
   ...loao..ob
   ...osblollbo
   ..oblbbsssbo
   ..obbolhlsbbo
   ...obbolosbo..h
   ..oosbbbssoo.oao
   .oaassbbaaaaoao
   oaaaooaaaooaaao
  `),
  plate(['#263b3c','#4c5f53','#6a976f','#b2c897','#85d3ac','#edffb0'], `
   .....oooo
   ...oobllabo
   ..obhalbbblbo
   obbllbbaaahlbbo
   osssaaabbbsssso
   ...oa.os.oao
   ...a..oh..oa
   ......obo
   .....oabao
   ....oa..ooo
  `),
  plate(['#283a37','#4e5945','#967858','#cab386','#6caaa0','#e5dd9f'], `
   ....oho..llo
   ...oboaooabho
   ...oboaobabbo
   .olhboaooabbo
   .olbbbblllllo
   obbsabosabsbbo
   obbsabosahsboo
   .olbbbbbbbllo
   ...oso..obso
   ..oslo..osblo
  `),
  plate(['#2b3736','#4b685b','#719963','#bbcb8a','#c78b62','#eaf2b0'], `
   ..........b..b
   .........obllo
   ........obahbo
   .......obblo....h
   ....ollbbo.oho.ol
   .ollbbboo..olo.lb
   obbbbsbo....oaoo
   .osso.obo
   ...so..obo
   ..os....oso
  `),
 ],[
  plate(['#323447','#56527b','#807ea8','#b5b6cd','#dfb883','#ffdfa0'], `
   ...lo.......ol
   ..obbo.....obbo
   .obhbbo...obbhbo
   oblsbbo.a.obbsblo
   .osblbboaobblbso
   ..osbbboaobbbso
   ....olsososlo
   ....obo.o.obo
   ...ol.......lo
   ..ol.........lo
  `),
  plate(['#30344c','#585776','#8972a5','#c6abd4','#dfaa6c','#fff2bd'], `
   .......l
   ......obo....h
   ......olo
   ...ooslaosoo
   .osbbalhlabbso
   obllllhahlllbo
   ...ooslaosoo
   ......olo..b
   ......obo
   .......o
  `),
  plate(['#333448','#56516d','#827b98','#bbb7ce','#c6a06a','#f5e2a5'], `
   .....ollbo
   ...oblbo
   ...ollo....l
   ...obblbooobo
   ..osbblllbbsbo
   .oblsoahhoslbbo
   .obsbsoossbsbo
   ....obllbbo
   ...obsbobsbo
   ..ossso.obbbso
  `),
  plate(['#303444','#505571','#7e89a4','#b4bece','#a68bbd','#fff2ac'], `
   .lo.........ol
   .oblo.....olbo
   ..oblloooolbo
   ...obbhobhbo
   ...obboaoobo
   ..olbblaabblo
   ..oblabllabboo
   ..osabbbbabosbo
   ..o.osblbsbo..o
   .....ohlho
  `),
 ],[
  plate(['#303f46','#596e78','#8ca5a6','#c7d2c0','#9abfcf','#fff2c7'], `
   ......h
   .....ollo
   .....obbo
   ....ollbbo
   ...obllaabo
   ..olbbllaboo..h
   ..obbsbbllboo.ao
   .oassssbbbaaao
   oallllaaaaaao
   .ossssssssso
  `),
  plate(['#323d49','#596675','#85939c','#d9cba6','#bd965d','#fff2c0'], `
   oh....h....ho
   olo..olo..olo
   .obaobaboabo
   .obblhlbbbo
   ..ollllllo
   ...obaabo
   ....oho
   ....oso
  `),
  plate(['#303e48','#566879','#8c9eac','#c7d2c9','#ab926d','#fff1bb'], `
   .....hl...h
   ....olbo.olo
   ...hobbolblo
   .loolbbolbbo
   obbolllllbbo
   oblolobahboo
   obbaoobbbbbo
   .osbbbbblbbo
   ..obsbo.obso
   ..osllo.oblso
  `),
  plate(['#2a3c47','#415d71','#678798','#abc3c3','#d2ab72','#fff1bb'], `
   ......o
   ......ol
   .....olhbo
   ol..obhlbbo..lo
   .oboblbabbbobbo
   ..oblboaoobbbo
   ...obbbbbbboo
   ......oso
   .......oso..lo
   ........osboo
  `),

 ]
];

// Paired gold chevrons sit above the right shoulder, outside the ordinary body.
const chevrons = plate(['#382c37','#9d6239','#f5b466','#ffe8b3'], `
 ..oso..
 .osblo.
 osboblo
 ..oso..
 .osblo.
 osboblo
`, {x:12, y:-6});

export function beastGlyph(rect, x, y, zone, kind, scale = 1, elite = false) {
 if(kind===4)return zone===4?drawColossusGlyph(rect,x,y,scale):drawRegionalGlyph(rect,zone,x,y,scale);
 const draw = ([px, py, color]) => rect(x + px * scale, y + py * scale, scale, scale, color);
 plates[zone][kind].forEach(draw);
 if (elite && kind !== 4) chevrons.forEach(draw);
}
