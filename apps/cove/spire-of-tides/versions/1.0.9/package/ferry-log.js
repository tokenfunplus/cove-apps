// Bell five is silent after the last battle until the traveler steps up to ring it.
const landings = [
  ['外海雾区', 'Open water', '港外的船灯又绕回原处。阿汀守着西闸，已经等了七夜。', 'Offshore, the same lamp comes round again. A-Ting has kept watch at the west gate for seven nights.'],
  ['外礁红浮标', 'Red buoy at the reef', '第一声钟响了。雾里传来三短一长的船笛。那盏船灯终于绕过孩子指过的礁石，驶到了航道口的红浮标旁。', 'The first bell rings. A whistle answers through the fog: three short, one long. The ferry lamp slips past the rock the child pointed to and draws level with the red buoy at the mouth of the channel.'],
  ['沙洲内侧', 'Inside the sandbar', '第二声钟从窑庭传来。舵手听声向左转，船灯绕过沙洲尖，进了平静的内湾。', 'At the second bell the pilot turns to port. The lamp clears the tip of the sandbar and slips into the still water of the inner bay.'],
  ['引水渠入口', 'Pilot channel', '第三声钟响起。渡船穿过内湾，驶入狭窄的引水渠。星台上的泠秋第一次看清了船头举灯的人。', 'At the third bell the ferry crosses the bay and enters the narrow pilot channel. From the watchtower, Ling Qiu can finally see who is holding the lamp at the bow.'],
  ['西闸外', 'Outside the west gate', '第四声钟在星台落定。缆绳拍上闸外的石壁，灯儿在船头喊阿汀的名字。只隔一道闸了。', 'The fourth bell sounds. A rope slaps against the stone outside the west gate. Little Lamp calls A-Ting’s name from the bow. Only the gate stands between them now.'],
  ['西港栈桥', 'West Harbor pier', '船靠上了栈桥。那个在雾里认出礁石的孩子先用脚尖碰了碰木板，才肯松开娘的手。「娘，这回地不晃了。」', 'The ferry nudges the pier. The child who spotted the reef tests a plank with one toe before letting go of Mum’s hand. “Mum, the ground’s holding still.”']
];

export const harborSignals = landings.slice(0, 5).map(row => row[2]).concat('巨手松开了钟舌。船还等在西闸外。向前走到终潮钟下，亲手给阿汀开闸的信号。');
export const homeportArrival = landings[5][2];

export function bellsRung(state) {
  if (state.finished) return 5;
  return [10,20,30,40].filter(floor => state.bosses.includes(floor)).length;
}

export function ferryStop(count) {
  const [place] = landings[count];
  return place;
}

export function passageLog(count) {
  return landings[count][2];
}

// Keep existing voyages in play when opening the updated app. A fresh store
// starts at revision zero; a deliberate restart explicitly sets the prologue.
export function savedVoyageScreen(state, revision) {
  if (state.voyageScreen === 'title' || state.voyageScreen === 'intro') return state.voyageScreen;
  return revision === 0 && state.highest === 1 && !state.finished ? 'intro' : '';
}

export const storyEnglish = Object.fromEntries(landings.flatMap(([place, label, zh, en]) => [[place,label],[zh,en]]));
Object.assign(storyEnglish, {
  '听钟': 'Hear the bell', '看看第二天': 'The next morning', '直达次日': 'Skip to morning',
  '今早随船出发': 'Aboard this morning', '双舷灯': 'Running lights',
  '票亭外又挂出了早班船的木牌。青穗把热乎的早饭塞进灯儿手里。码头那头，已经有人排起了队。': 'The morning ferry sign is back outside the ticket booth. Qing Sui slips a warm breakfast into Little Lamp’s hands. A queue is already forming on the pier.',
  '第五声钟从塔顶传到西闸。阿汀扳开闸柄，渡船穿闸靠上栈桥。灯儿跳下船，把缆绳递到阿汀手里。': 'The fifth bell reaches the west gate. A-Ting pulls the lever. The ferry comes through and noses against the pier. Little Lamp hops ashore and puts the mooring line in A-Ting’s hands.',
  '西闸开了': 'The west gate opens',
  '五口钟都响了。渡船已经在西港栈桥系好缆绳。': 'All five bells have sounded. The ferry is tied up at the west pier.',
  '第五声钟落下。阿汀两手扳动闸轮，木闸缓缓打开。等在闸外的渡船收起桨，顺着潮水穿了过去。': 'At the fifth bell, A-Ting leans into the wheel. The timber gates swing apart. The oars come in, and the tide carries the waiting ferry through.',
  '随船靠岸': 'Come ashore', '跳过归港画面': 'Skip to the ending',
  '查看战果': 'View battle result', '查看结局': 'View ending', '回看这一幕': 'Replay scene', '返回航迹': 'Back to ferry log',
  [harborSignals[5]]: 'The giant hand releases the clapper. The ferry is still outside the west gate. Step up to the Last Tide Bell and give A-Ting the signal to open it.',
  '第一声钟越过外礁。红浮标旁回了三短一长的船笛。阿汀放下望远镜：「他们找到航道入口了。」': 'The first bell carries over the reef. A whistle answers from the red buoy: three short, one long. A-Ting lowers the glass. “They’ve found the channel.”',
  '第七夜 · 港外': 'Seventh night · Offshore',
  '西闸 · 守闸人': 'West gate · The gatekeeper',
  '潮塔 · 门前': 'Spire of Tides · At the door',
  '又是那块礁石': 'The same reef again',
  '「娘，那块石头，我们刚才见过。」孩子指着船头。雾里看不见岸，渡船已经在港外绕了七夜。': '“Mum, we just passed that rock.” A child points over the bow. The fog has swallowed the shore. For seven nights the ferry has circled outside the harbor.',
  '船上的人认得钟声': 'They know the bells',
  '守闸人阿汀指向塔顶。「塔里有五口钟。舵手听见钟声，就知道该往哪儿转。你替我去敲钟，好吗？我得守在这儿。第五口一响，我就开闸接他们回家。」': 'A-Ting points up at the tower. “Five bells. Each tells the pilot where to turn. Will you ring them? I have to stay at the gate. When I hear the fifth, I’ll open it and bring them home.”',
  '第一口钟在十层': 'The first bell is on Floor 10',
  '你推开塔门。身后，雾里传来一声船笛。只要打败十层的守钟者，敲响第一口钟，渡船就能绕过外礁，找到回港的航道。': 'You push the tower door open. Behind you, a whistle sounds in the fog. Defeat the keeper on Floor 10 and ring the first bell. It will guide the ferry past the reef and into the channel.',
  '跳过序章': 'Skip prologue', '上一幕': 'Back', '望向西闸': 'Look to the gate', '前往潮塔': 'Go to the tower',
  '走进潮塔': 'Enter the tower', '航程菜单': 'Voyage menu', '菜单': 'Menu',
  '继续冒险': 'Continue voyage', '存档退出': 'Save and quit', '重新开始': 'Start over',
  '航程已保存': 'Voyage saved', '从序章重新开始？': 'Start again from the prologue?',
  '这会替换当前航程。楼层、装备、金币、印章和船具都将重置。': 'This replaces your current voyage. Floors, equipment, gold, seals and ferry fittings will all be reset.',
  '保留当前航程': 'Keep this voyage', '确认重新开始': 'Restart from the prologue',
  '渡船航迹': 'Ferry log', '尚未敲钟': 'Before the first bell', '第一声钟': 'First bell',
  '第二声钟': 'Second bell', '第三声钟': 'Third bell', '第四声钟': 'Fourth bell', '第五声钟': 'Fifth bell'
});
export const bellLabels = ['尚未敲钟','第一声钟','第二声钟','第三声钟','第四声钟','第五声钟'];
