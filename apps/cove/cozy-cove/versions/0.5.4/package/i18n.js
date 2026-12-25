// Keep the game's English labels independent of its save files and action IDs.
const words = {
  'Cozy Cove': '海边小屋',
  'Crystal Ridge': '水晶岭',
  'Clover Hill': '三叶草牧场',
  'Lantern Port': '灯塔港',
  'Maple Woods': '枫叶林',
  'Pearl Bay': '珍珠湾',
  'Strike ore and solve the crystal sequence.': '开采矿石，记住水晶亮起的顺序。',
  'Shear the flock. Bring apples to win their trust.': '给小羊剪毛，带些苹果和它们交朋友。',
  'Cook, craft and restore the lighthouse.': '做饭、制作工具、修复灯塔。',
  'Collect fallen wood, apples and mushrooms.': '收集木材、苹果和蘑菇。',
  'Plant, fish and rest in your cottage.': '种菜、钓鱼，回小屋休息。',
  'Gather shells and search for buried pearls.': '捡贝壳，挖出沙里的珍珠。',
  'Your island. Tap to walk or interact. Drag to orbit. Use the action bar for keyboard play.':
    '点击岛上任意位置移动或互动，拖动旋转视角。使用键盘时可在操作栏选择动作。',
  'Opening your island…': '正在前往小岛…',
  'Reopen island': '重新打开小岛',
  "Open today's log": '打开今日日志',
  'Open bag and market': '打开背包和集市',
  'Field book and help': '图鉴与帮助',
  'Explorer’s pack and lighthouse repairs': '探索背包与灯塔修复进度',
  'Explorer’s pack': '探索背包',
  'Choose a destination': '选择目的地',
  'World map (M)': '世界地图 (M)',
  'Back to the game': '返回游戏',
  'Camera controls': '视角控制',
  'Island actions': '小岛操作栏',
  'Zoom in': '放大',
  'Zoom out': '缩小',
  'Reset view': '重置视角',
  'Mute sound': '关闭声音',
  'Enable sound': '开启声音',
  'Tap to harvest': '点击收获',
  'Read mail': '读信',
  'Enter cottage': '进入小屋',
  'Pet Pip': '摸摸皮皮',
  'Window charm': '窗边挂件',
  'Sleep until morning': '睡到明早',
  'Switch light': '开关灯',
  'Fish at the jetty': '在码头钓鱼',
  'Cottage market': '小屋集市',
  'Light off': '关灯',
  'Light on': '开灯',
  Morning: '早晨',
  Afternoon: '下午',
  Sunset: '黄昏',
  Night: '夜晚',
  Outside: '出门',
  Pip: '皮皮',
  Play: '陪玩',
  'Play with Pip': '陪皮皮玩',
  Charm: '挂件',
  Sleep: '睡觉',
  Seeds: '种子',
  Garden: '菜园',
  Fish: '钓鱼',
  Cottage: '小屋',
  Close: '关闭',

  Carrot: '胡萝卜',
  Strawberry: '草莓',
  Sunflower: '向日葵',
  'Silver sprat': '银鲱鱼',
  'Coral bream': '珊瑚鲷',
  Sunfin: '日光鱼',
  'Moon ray': '月光鳐',
  'Any fish': '任意鱼',
  Monstera: '龟背竹',
  Gramophone: '留声机',
  'Tide tank': '潮汐鱼缸',
  'Seed pouch': '种子袋',
  'Choose a seed, then tap an empty bed. You pay only when you plant.':
    '先选种子，再点空地。播种时才会扣除金币。',
  Free: '免费',
  'Island market': '小岛集市',
  'In your bag': '背包里的物品',
  'Pick ripe crops or catch a fish to sell here.': '收获作物或钓到鱼后，就可以来这里出售。',
  'Placed in your cottage': '购买后摆在小屋里',
  'You’ve collected the whole set!': '小屋摆件都集齐了！',
  'Kitchen garden': '小菜园',
  'Tap a bed here or on the island. Watered plants grow while you sleep.':
    '点击这里或岛上的菜地。浇过水的作物会在你睡觉时长大。',
  Empty: '空地',
  Plant: '播种',
  Water: '浇水',
  Watered: '已浇水',
  Harvest: '收获',
  'Select seeds': '选择种子',
  'Turn in for the night?': '准备好睡觉了吗？',
  'Island log': '小岛日志',
  'Add to chat draft': '添加到聊天草稿',
  'Field book': '小岛图鉴',
  'Collection and controls': '查看收藏和操作说明',
  'Travel across seven bridges, or use the map to jump to an island. Help Mira restore the lighthouse in Lantern Port.':
    '沿七座木桥探索群岛，也可以打开地图直达任意小岛。到灯塔港帮米拉修好灯塔吧！',
  'View expedition progress': '查看探索进度',
  'Life on the island': '岛上生活',
  'Tap sparkling crops to harvest. Tap an empty bed to sow, then tap again to water. Carrot seeds are always free.':
    '点击闪光的作物收获。点空地播种，再点一次浇水。胡萝卜种子一直免费。',
  'Fish at the jetty and sell your haul from the bag. Buy three keepsakes for your cottage.':
    '去码头钓鱼，再打开背包卖掉收获。赚到金币，就能为小屋添置三件摆件。',
  'Tap the bed inside to sleep. Nothing wilts while you’re away.':
    '点小屋里的床就能入睡。离开游戏时，作物不会枯萎。',
  'Tap the grass to walk or use WASD and arrow keys. Drag to turn the island, scroll to zoom. Your copy saves automatically.':
    '点击草地或按 WASD、方向键移动。拖动旋转视角，滚动缩放。游戏会自动保存。',
  'Tap the grass to walk or use WASD and arrow keys. Drag to turn the island, scroll to zoom. This preview saves in this browser. Import the Cove package for a separate island with photo charms and chat drafts.':
    '点击草地或按 WASD、方向键移动。拖动旋转视角，滚动缩放。试玩版存档保存在当前浏览器。将安装包导入 Cove 后，可在独立的小岛上制作照片挂件、添加聊天草稿。',
  'Today’s log': '今日日志',
  'Your charm': '你的挂件',
  'A little star to catch the morning light.': '让这颗小星星接住清晨的第一缕阳光。',
  'Hang a keepsake by the window. Tap it to make it swing.': '把喜欢的挂件挂在窗边。点一下，它就会摇摆。',
  'Give it a swing': '摇一摇',
  'Make a photo charm': '制作照片挂件',
  'Use Cove’s local cutout tool': '使用 Cove 的本地抠图工具',
  'Restore the star': '换回小星星',
  Fishing: '钓鱼',
  'Watch the float…': '盯住浮漂…',
  'Wait…': '等待…',
  'Stop fishing': '结束钓鱼',
  'A bite!': '上钩了！',
  'Reel in': '收竿',
  'The tide is out. Come back tomorrow.': '退潮了，明天再来吧。',
  'Not enough coins. Carrots are free.': '金币不够，试试免费的胡萝卜种子吧。',
  'Rain watered it': '雨水已浇灌',
  'Sprinkler on': '已自动浇水',
  'Tap again to water': '再点一次浇水',
  'Watered · All set for the night!': '已浇水 · 今晚可以安心睡个好觉了！',

  Mira: '米拉',
  Teo: '提奥',
  Nell: '内尔',
  'Mira, lighthouse keeper': '守塔人米拉',
  'Teo, harbor cook': '港口厨师提奥',
  'Nell, ferry painter': '渡船画师内尔',
  'Letter delivered': '委托已完成',
  'New mail tomorrow': '明天会有新来信',
  'Island post': '小岛信箱',
  'Delivered · Thank you!': '已送达，谢谢你！',
  'Open market': '打开集市',
  'Could you spare a carrot for my soup? It gets chilly up in the lighthouse.':
    '灯塔上有点冷，我想煮锅热汤。能给我一根胡萝卜吗？',
  'I baked a little cake for Nell. May I have a strawberry for the top?':
    '我给内尔烤了个小蛋糕。能给我一颗草莓做点缀吗？',
  'I found a blue bottle on the beach. Could I have a sunflower to put in it?':
    '我在海滩上捡到了一个蓝瓶子。能送我一朵向日葵插在里面吗？',

  Timber: '木材',
  Apple: '苹果',
  Mushroom: '蘑菇',
  Iron: '铁矿',
  Crystal: '水晶',
  Seashell: '贝壳',
  Pearl: '珍珠',
  Wool: '羊毛',
  Dig: '挖宝',
  Shells: '捡贝壳',
  Shear: '剪羊毛',
  Feed: '喂食',
  Forage: '采蘑菇',
  Apples: '摘苹果',
  Mill: '纺织坊',
  Echo: '回音',
  Craft: '制作',
  Cook: '烹饪',
  Trade: '交易',
  Beacon: '灯塔',
  Port: '港口',
  Pack: '背包',
  Home: '回家',
  'Offer an apple': '喂个苹果',
  'Back tomorrow': '明天再来',
  'Cut timber': '砍木头',
  'Pick apples': '摘苹果',
  'Forage mushrooms': '采蘑菇',
  'Mine iron': '采铁矿',
  'Mine crystal': '采水晶',
  'Collect shell': '捡贝壳',
  'Shear sheep': '剪羊毛',
  'Hunt for treasure': '挖宝',
  'The light is on. The harbor pays you 18 coins every morning.':
    '灯塔已点亮。港口每天早晨都会送来 18 枚金币。',
  'Visit the lighthouse': '前往灯塔',
  'Explore the map': '打开地图',
  'Harbor exchange': '港口交易所',
  'Sell one material at a time. Keep some for tools and the lighthouse.':
    '每次出售一份材料。别忘了为制作工具和修复灯塔留一些。',
  'Sell one': '出售一份',
  'Your pack is empty.': '探索背包还是空的。',
  'See repair supplies': '查看修复材料',
  'Teo’s kitchen': '提奥的厨房',
  Workshop: '工坊',
  Lighthouse: '灯塔',
  'Crystal echo': '水晶回音',
  'Wool mill': '羊毛纺织坊',
  'Trail boots': '登山靴',
  'Move 60% faster on foot.': '步行速度提升 60%。',
  'Iron pick': '铁镐',
  'Find twice as much iron and crystal.': '采集的铁矿与水晶翻倍。',
  'Garden sprinkler': '菜园喷头',
  'Waters every bed, including new seeds.': '自动浇灌所有菜地，包括刚播下的种子。',
  'Woodland soup': '森林浓汤',
  'Orchard tart': '果园甜挞',
  'Dockside skewer': '码头烤串',
  'Repair the stairs': '修好楼梯',
  'Raise the lantern': '升起塔灯',
  'Polish the lens': '擦亮透镜',
  'Tools stay with you and work automatically.': '工具制作后会自动生效，可以一直使用。',
  'Cook a meal to order. Teo sells it for you. The cheapest fish goes first.':
    '按订单烹饪，提奥会帮你卖掉成品。用鱼时优先选最便宜的。',
  Owned: '已拥有',
  'Find ingredients': '寻找材料',
  'The fog rolls in every night. Can you help me bring the beacon back?':
    '这里每晚都会起雾。你愿意帮我重新点亮灯塔吗？',
  'The fleet made it home! Expect 18 coins each morning from the harbor.':
    '船队平安回港了！今后港口每天早晨都会送来 18 枚金币。',
  Complete: '已完成',
  'Finish the previous repair': '先完成上一步修复',
  'Clover mill': '三叶草纺织坊',
  'Shear the flock each morning. Offer each sheep an apple for extra wool.':
    '每天早上都能给小羊剪毛。喂每只羊一个苹果，还能多得一份羊毛。',
  'Weave a blanket': '织一条毛毯',
  'Sold for 34 coins': '售价 34 枚金币',
  'Buried treasure': '沙滩寻宝',
  'Pearl found! You also earned 8 coins.': '找到珍珠了！还额外获得了 8 枚金币。',
  'Pearl found! The pearl is in your pack.': '找到珍珠了！已放进探索背包。',
  'Dig in the sand. Each number tells you how many steps to the pearl, moving across and down or up.':
    '点沙地挖宝。数字表示从这里到珍珠还差几步，只能上下左右走。',
  'Return to the beach': '回到海滩',
  'All three echoes found. A new melody arrives tomorrow.': '三段回音都找到了。明天再来听新旋律吧。',
  'Leave the mine': '离开矿洞',
  Rose: '玫瑰粉',
  Sun: '阳光黄',
  Mint: '薄荷绿',
  Blue: '海水蓝',
  'Ready when you are.': '准备好就开始吧。',
  'Play sequence': '播放旋律',
  Replay: '再听一次',
  'Try again from the first note.': '再试一次，从第一个音开始。',
  'This sheep has had an apple today.': '这只小羊今天已经吃过苹果了。',
  'Bring an apple from Maple Woods for extra wool.': '去枫叶林摘个苹果喂羊，还能多得一份羊毛。',
  'A happy sheep! +1 wool': '小羊很开心！羊毛 +1',
  'Come back tomorrow for more.': '明天再来采集吧。',
  'All done here. Come back tomorrow.': '这里忙完啦，明天再来吧。',
  'Blanket sold · +34 coins': '已卖出毛毯 · 金币 +34',
  'The beacon shines again! +18 coins each morning.': '灯塔重新亮起来了！每天早晨获得 18 枚金币。',
  'Tool equipped': '已装备工具',

  'One moment…': '请稍等…',
  'Your island may have changed in another window. Reopen to check your last save.':
    '小岛进度可能在另一个窗口发生了变化。请重新打开小岛，查看最新存档。',
  'Your charm could not be saved. Reopen to check the latest version.':
    '挂件保存失败，请重新打开小岛，查看最新版本。',
  'Added to your chat draft. Review it before sending.': '已添加到聊天草稿，发送前请检查。',
  'Chat is unavailable. Check the Chat permission and open this island beside a conversation.':
    '当前无法添加到聊天草稿。请检查聊天权限，并从对话侧栏打开小岛。',
  'That didn’t work. Check app permissions and try again.': '操作失败，请检查应用权限后再试。',
  'Could not open your local save. Open the app again in Cove.':
    '无法读取本地存档，请在 Cove 中重新打开小岛。',
  'Could not open your local save. Allow local storage and reopen this browser file.':
    '无法读取本地存档，请允许浏览器使用本地存储并重新打开试玩文件。',
  'Could not open the 3D scene. Check that WebGL 2 is enabled in this browser.':
    '无法打开 3D 场景，请检查浏览器是否启用了 WebGL 2。',
  'Could not display your photo charm.': '无法显示照片挂件。',
};

const nameMap = new Map(Object.entries(words).map(([key, value]) => [key.toLowerCase(), value]));
const noun = (name) => nameMap.get(name.toLowerCase()) ?? name;
const list = (names) => names.split(', ').map(noun).join('、');

const phrases = [
  [/^Day (\d+)$/, (day) => `第 ${day} 天`],
  [
    /^Market and bag, (\d+) coins, (\d+) items$/,
    (coins, items) => `集市与背包，${coins} 枚金币，${items} 件物品`,
  ],
  [/^Bed (\d+), (.+)$/, (number, action) => `第 ${number} 块菜地，${phrase(action)}`],
  [/^Plant (.+)$/, (name) => '种下' + noun(name)],
  [/^Pick (.+)$/, (name) => '收获' + noun(name)],
  [/^Water (.+)$/, (name) => '给' + noun(name) + '浇水'],
  [/^Watered · (\d+) nights? left$/, (nights) => `已浇水 · 再过 ${nights} 晚成熟`],
  [/^Watered · (\d+) dry beds? left$/, (beds) => `已浇水 · 还有 ${beds} 块地需要浇水`],
  [/^(.+) picked! Open the bag to sell\.$/, (name) => `收获了${noun(name)}！打开背包即可出售。`],
  [/^(.+) planted · (.+)$/, (name, water) => `种下了${noun(name)} · ${noun(water)}`],
  [/^Now planting (.+)$/, (name) => '已选' + noun(name) + '种子'],
  [/^(.+) seeds · Tap an empty bed$/, (name) => noun(name) + '种子 · 点空地播种'],
  [/^(\d+) watered nights? · Sells for (\d+)$/, (n, price) => `浇水 ${n} 天成熟 · 售价 ${price}`],
  [/^(\d+) ready to pick · (\d+) need water$/, (ready, dry) => `${ready} 块地可收获 · ${dry} 块地待浇水`],
  [/^(\d+) casts? left today$/, (casts) => `今天还能钓 ${casts} 次`],
  [/^Caught a (.+)! Worth (\d+) coins\.$/, (fish, coins) => `钓到了${noun(fish)}！值 ${coins} 枚金币。`],
  [/^Pip purrs · (\d)\/5 hearts$/, (n) => `皮皮打起了呼噜 · 好感度 ${n}/5`],
  [
    /^Pet Pip once a day to grow your bond\. (\d)\/5 hearts\.$/,
    (n) => `每天摸摸皮皮，感情就会更好。好感度 ${n}/5。`,
  ],
  [/^Field book · ([\d/]+)$/, (count) => '小岛图鉴 · ' + count],
  [/^(.+) × (\d+)$/, (name, n) => noun(name) + ' × ' + n],
  [/^(\d+) coins in your purse$/, (coins) => `持有 ${coins} 枚金币`],
  [/^Sell all for (\d+) coins$/, (coins) => `全部卖出，获得 ${coins} 枚金币`],
  [/^Sold for (\d+) coins\.$/, (coins) => `已卖出，获得 ${coins} 枚金币。`],
  [/^Cottage keepsakes · ([\d/]+)$/, (n) => '小屋摆件 · ' + n],
  [/^Buy (.+)$/, (name) => '购买' + noun(name)],
  [/^(.+) added to your cottage!$/, (name) => `${noun(name)}已摆在小屋里！`],
  [
    /^(\d+) crops? picked · (\d+) fish caught$/,
    (crops, fish) => `收获了 ${crops} 份作物 · 钓到 ${fish} 条鱼`,
  ],
  [/^(\d+) coins earned today$/, (coins) => `今天赚了 ${coins} 枚金币`],
  [
    /^(?:(\d+) dry beds? will wait another day\. )?Watered crops grow overnight\. Ripe crops stay fresh\.$/,
    (dry) =>
      (dry ? `${dry} 块地没有浇水，作物会晚一天成熟。` : '') +
      '浇过水的作物会在夜里生长。成熟的作物不会坏。',
  ],
  [
    /^Tomorrow · (Rain waters your garden|Sunny)$/,
    (weather) => '明天 · ' + (weather === 'Sunny' ? '晴天' : '下雨，菜园会自动浇水'),
  ],
  [/^Sleep until day (\d+)$/, (day) => `一觉睡到第 ${day} 天`],
  [
    /^(Rain watered the garden|Good morning, Pip!) · (\d+) ready to pick$/,
    (weather, ready) =>
      (weather.startsWith('Rain') ? '雨水浇透了菜园' : '早上好，皮皮！') + ` · ${ready} 块地可收获`,
  ],

  [/^Mail from (.+)$/, (from) => noun(from) + '的来信'],
  [/^(.+) wanted · (\d+) coins$/, (name, coins) => `需要${noun(name)} · 报酬 ${coins} 枚金币`],
  [/^Day (\d+) · (.+)$/, (day, from) => `第 ${day} 天 · ${noun(from)}`],
  [
    /^(\d+) deliver(?:y|ies) made · New mail every morning$/,
    (count) => `已送达 ${count} 次 · 每天早晨都有新信`,
  ],
  [/^Send (.+)$/, (name) => '送出' + noun(name)],
  [/^(\d+) in your bag$/, (n) => `背包里有 ${n} 份`],
  [/^(.+) sent you (\d+) coins!$/, (from, n) => `${noun(from)}送来了 ${n} 枚金币！`],
  [
    /^The grill is hot! Can you bring me a (.+) for the ferry captain\?$/,
    (fish) => `烤架已经热好啦！能带条${noun(fish)}来，让我烤给渡船船长吃吗？`,
  ],
  [
    /^Could I sketch a (.+) from your catch\? I need a new design for the ferry\.$/,
    (fish) => `我想给渡船画个新图案。能让我照着你钓的${noun(fish)}画张草图吗？`,
  ],
  [
    /^The crew is coming home early\. Can you bring a (.+) for my chowder\?$/,
    (fish) => `船员们要提早回家了。能带条${noun(fish)}来给我熬浓汤吗？`,
  ],
  [
    /^My niece is making a book of sea life\. Could we draw a (.+) together\?$/,
    (fish) => `我的侄女在做一本海洋生物图册。我们一起画条${noun(fish)}，好吗？`,
  ],

  [
    /^Cozy Cove • Day (\d+) • (\w+)( • Rain)?$/,
    (day, time, rain) => `海边小屋 • 第 ${day} 天 • ${noun(time)}${rain ? ' • 雨天' : ''}`,
  ],
  [
    /^Today I harvested (\d+) crops?, watered (\d+) beds? and caught (\d+) fish\.$/,
    (picked, watered, caught) => `收获作物 ${picked} 份 · 浇水 ${watered} 块地 · 钓鱼 ${caught} 条`,
  ],
  [
    /^I earned (\d+) coins today\. My balance is (\d+)\.$/,
    (earned, coins) => `今日收入 ${earned} 枚金币 · 余额 ${coins} 枚`,
  ],
  [
    /^I’ve petted Pip on (\d+) days?\. My cottage has (\d+) of 3 keepsakes\.$/,
    (bond, owned) => `陪伴皮皮 ${bond} 天 · 小屋摆件 ${owned}/3`,
  ],
  [
    /^I visited (.+)\. Lighthouse repairs: ([\d/]+)\.$/,
    (visited, stage) => `我去过${list(visited)}。灯塔修复进度为 ${stage}。`,
  ],
  [/^I delivered a (.+) to (.+)\.$/, (item, from) => `我给${noun(from)}送去了${noun(item)}。`],
  [/^In my field book: (.+)\.$/, (found) => `图鉴已收录${list(found)}。`],

  [/^World map · (.+)$/, (area) => '世界地图 · ' + noun(area)],
  [/^Travel to (.+)$/, (area) => '前往' + noun(area)],
  [/^Beacon repairs · ([\d/]+)$/, (stage) => '修复灯塔 · ' + stage],
  [
    /^([\d/]+) islands visited · ([\d/]+) tools · ([\d/]+) recipes$/,
    (islands, tools, dishes) => `到访小岛 ${islands} · 工具 ${tools} · 食谱 ${dishes}`,
  ],
  [/^([a-zA-Z ]+) (\d+\/\d+)$/, (ingredient, count) => noun(ingredient) + ' ' + count],
  [/^(.+) · (\d+) coins$/, (dish, coins) => `${noun(dish)} · ${coins} 枚金币`],
  [/^Served (\d+) times$/, (count) => `已出餐 ${count} 次`],
  [/^Earn (\d+) coins$/, (n) => `获得 ${n} 枚金币`],
  [/^Blankets woven · (\d+)$/, (n) => `已织毛毯 ${n} 条`],
  [
    /^(Dig|Pearl|\d+ steps), row (\d+) column (\d+)$/,
    (word, row, col) =>
      `第 ${row} 行第 ${col} 列，${word.endsWith('steps') ? '距离珍珠 ' + parseInt(word, 10) + ' 步' : noun(word)}`,
  ],
  [
    /^(\d+) digs?( · Find it in four digs for 8 bonus coins\.)?$/,
    (n, hint) => `已挖 ${n} 次` + (hint ? ' · 4 次内找到，额外奖励 8 枚金币。' : ''),
  ],
  [
    /^Round (\d+)\/3 · Earn (\d+) crystals?\. Watch the stones, then tap them in the same order\.$/,
    (round, crystals) => `第 ${round}/3 轮 · 奖励 ${crystals} 枚水晶。记住水晶亮起的顺序，依次点亮它们。`,
  ],
  [/^(\d)( · | )(Rose|Sun|Mint|Blue)$/, (n, sep, color) => n + sep + noun(color)],
  [/^Your turn · ([\d/]+)$/, (count) => '轮到你了 · ' + count],
  [/^A perfect echo! \+(\d+) crystals$/, (n) => `全部正确！水晶 +${n}`],
  [
    /^\+(\d+) (.+) · (\d+) in your pack$/,
    (added, name, total) => `${noun(name)} +${added} · 背包里有 ${total} 份`,
  ],
  [/^Sold one · \+(\d+) coins$/, (n) => `已卖出一份 · 金币 +${n}`],
  [/^Order served · \+(\d+) coins$/, (n) => `已出餐 · 金币 +${n}`],
  [/^Repair complete · \+(\d+) coins$/, (n) => `修复完成 · 金币 +${n}`],
  [/^(.+) · (.+)$/, (area, hint) => noun(area) + ' · ' + noun(hint)],
];

function phrase(line) {
  if (!/[a-z]/i.test(line)) return line;
  if (Object.hasOwn(words, line)) return words[line];
  for (const [pattern, format] of phrases) {
    const match = pattern.exec(line);
    if (match) return format(...match.slice(1));
  }
  return line;
}

let language = 'en';
export function translate(text, lang = language) {
  if (lang !== 'zh' || !text || !/[a-z]/i.test(text)) return text;
  return text
    .split('\n')
    .map((line) => {
      const source = line.trim();
      return source ? line.replace(source, () => phrase(source)) : line;
    })
    .join('\n');
}

// Localize only interface strings, leaving user content, game state and SVG artwork intact.
// Remember each exact source while its node exists so switching languages keeps focus,
// scroll position, timers and active minigames, even where several labels translate alike.
const originals = new WeakMap();
const attrs = ['aria-label', 'title', 'alt', 'placeholder'];
const skip = '[data-local],script,style,svg,canvas > *,textarea';
let observer;

function update(node, attr) {
  const current = attr ? node.getAttribute(attr) : node.data;
  let saved = originals.get(node);
  const previous = saved?.get(attr);
  if (previous && previous.display === current && language === 'zh') return;
  const source = previous && previous.display === current ? previous.source : current;
  const display = translate(source);
  if (display !== source) {
    if (!saved) originals.set(node, (saved = new Map()));
    saved.set(attr, { source, display });
  } else {
    saved?.delete(attr);
  }
  if (display === current) return;
  if (attr) node.setAttribute(attr, display);
  else node.data = display;
}

function visit(node) {
  if (node.nodeType === Node.TEXT_NODE) return update(node);
  if (node.nodeType === Node.ELEMENT_NODE) {
    if (node.matches(skip)) return;
    for (const attr of attrs) if (node.hasAttribute(attr)) update(node, attr);
  }
  for (const child of node.childNodes) visit(child);
}

export function localize(root = document) {
  if (root.parentElement?.closest(skip)) return;
  visit(root);
}

export function setLanguage(lang) {
  language = lang === 'zh' ? 'zh' : 'en';
  if (typeof document === 'undefined') return;
  observer?.disconnect();
  document.documentElement.lang = language === 'zh' ? 'zh-Hans' : 'en';
  localize(document);
  if (language === 'en') return;
  observer ??= new MutationObserver((records) => {
    for (const record of records) {
      if (!record.target.isConnected) continue;
      if (record.type === 'childList') {
        for (const node of record.addedNodes) if (node.isConnected) localize(node);
      } else if (record.type === 'attributes') {
        if (!record.target.closest(skip)) update(record.target, record.attributeName);
      } else localize(record.target);
    }
  });
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: attrs,
  });
}
