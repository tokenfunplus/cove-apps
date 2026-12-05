// A field note is a human-readable archive. Both versions carry the same map,
// coordinates, combat forecasts and collection log, including notes from older saves.
import {translate} from './translate.js';
import {worldEnglish} from './world-en.js';
import {recordsEnglish} from './records-en.js';
import {uiEnglish} from './ui-en.js';

const glossary={...worldEnglish,...recordsEnglish,...uiEnglish};
const recordTerms={
  '孢光连线':'Spore link', '封锁星轨':'Star rail', '已亮':'lit', '未点亮':'unlit',
  '旅人':'Traveler', '墙':'Wall', '居民':'Resident', '商贩':'Merchant',
  '上行阶梯':'Stairs up', '船具打捞箱':'Ship fitting chest',
  '巡守整备台（本层可用一次）':'Supply station (one use on this floor)',
  '无法取胜':'Cannot win',
};

// Paired forms keep an attached note readable in either language. Slots retain
// their identity when English changes the word order.
const forms=[
  ['第 {0} 层 · {1}', 'Floor {0} · {1}'],
  ['生命 {0}　攻击 {1}　防御 {2}　旧金币 {3}', 'HP {0} · ATK {1} · DEF {2} · Gold {3}'],
  ['旅人 {0} 级 · 经验 {1} / {2} · 剩余守卫 {3} / {4}', 'Traveler level {0} · XP {1} / {2} · Guards left {3} / {4}'],
  ['装备 {0} / {1} · 护灯{2}', 'Gear: {0} / {1} · Lantern {2}'],
  ['关注守卫　{0} · 第 {1} 行 {2} 列', 'Selected guard: {0} · row {1}, col {2}'],
  ['出战兵装　{0}', 'Weapon: {0}'],
  ['交锋预测　{0}', 'Forecast: {0}'],
  ['挑战条件　{0}', 'Fight conditions: {0}'],
  ['损血 {0} · 战后生命 {1}', 'Lose {0} HP · {1} HP left'],
  ['战败 · 战后生命 0', 'Defeat · 0 HP left'],
  ['钥匙 铜 {0} · 靛 {1} · 绯 {2}', 'Keys: {0} copper · {1} indigo · {2} crimson'],
  ['守钟线索　{0}', 'Bellkeeper clue: {0}'],
  ['归航船具 {0}/{1} · {2}', 'Ferry fittings {0}/{1} · {2}'],
  ['支路回报　{0}', 'Side route: {0}'],
  ['五钟齐鸣 · {0}', 'Five bells ring · {0}'],
  ['{0}（列,行） {1}', '{0} (col,row) {1}'],
  ['{0} 经验 · 第 {1} 行 {2} 列', '{0} XP · row {1}, col {2}'],
  ['精英 · {0}', 'Elite · {0}'],
  ['{0}（孢光抢攻）', '{0} (spore first strike)'],
  ['{0}（交锋推演：{1}）', '{0} (combat forecast: {1})'],
  ['损血 {0}', 'Lose {0} HP'],
  ['浓潮露（生命 +{0}）', 'Tidedew Concentrate (+{0} HP)'],
  ['缺少{0}。{1}', 'You need the {0}. {1}'],
  ['破甲还差 {0} 点攻击。', 'You need {0} more ATK to pierce its armor.'],
  ['至少需要 {0} 生命。{1}', 'You need at least {0} HP. {1}'],
  ['还差 {0} 点。', 'You need {0} more HP.'],
];
const guardLine=[
  /^([1234Q]) (.+) · (.+) · (\d+ 经验 · 第 \d+ 行 \d+ 列)$/,
  /^([1234Q]) (.+) · (.+) · (\d+ XP · row \d+, col \d+)$/,
];
const slot=/\{(\d+)\}/g;
function compile(form) {
  const slots=[];
  const parts=form.split(/(\{\d+\})/).map(part=>{
    if (/^\{\d+\}$/.test(part)) {
      slots.push(Number(part.slice(1,-1)));
      return '(.+?)';
    }
    return part.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  });
  return {match:new RegExp('^'+parts.join('')+'$'), slots};
}
const templates=forms.map(pair=>({pair,patterns:pair.map(compile)}));
const reversed=new Map(Object.entries({...glossary,...recordTerms}).map(([zh,en])=>[en,zh]));
const reasonParts=['道路受阻，先处理沿途的门或守卫。','攻击尚未穿透敌方护甲。','生命不足。'];
function render(piece,en){
  if (!piece || /^[\d+\-.,()\s/→]+$/.test(piece)) return piece;
  if (en && recordTerms[piece]) return recordTerms[piece];
  if (!en && reversed.has(piece)) return reversed.get(piece);
  if (en && Object.hasOwn(glossary,piece)) return translate(piece);
  const source=en?0:1;
  const guard=guardLine[source].exec(piece);
  if(guard)return guard[1]+' '+guard.slice(2).map(part=>render(part,en)).join(' · ');
  for(const {pair,patterns} of templates){
    const {match,slots}=patterns[source],captures=match.exec(piece);
    if(!captures)continue;
    const values=[];
    slots.forEach((index,i)=>{values[index]=render(captures[i+1],en);});
    return pair[1-source].replace(slot,(_,n)=>values[n]);
  }
  // Reasons can follow an entire multi-sentence seal clue. Split on the start
  // of a known independent reason, preserving the original clue as a unit.
  for (const zh of reasonParts){
    const start=en?zh:translate(zh);
    const i=piece.indexOf(start);
    if(i<0||piece===start)continue;
    const parts=[piece.slice(0,i).trim(),start,piece.slice(i+start.length).trim()];
    return parts.filter(Boolean).map(part=>render(part,en)).join(en?' ':'');
  }
  if (piece.includes(' · '))return piece.split(' · ').map(part=>render(part,en)).join(' · ');
  if (/^[@#NS>KHCu] /.test(piece))return piece.slice(0,2)+render(piece.slice(2),en);
  if (en && piece.includes('、'))return piece.split('、').map(part=>render(part,en)).join(', ');
  if (!en && piece.includes(', '))return piece.split(', ').map(part=>render(part,en)).join('、');
  return en?translate(piece):piece;
}
export function recordLanguage(source){
  if(/^第 \d+ 层 · /.test(source))return 'zh';
  if(/^Floor \d+ · /.test(source))return 'en';
  return null;
}
export function formatRecord(source,locale){
  const from=recordLanguage(source);
  if(!from||from===locale)return source;
  return source.split('\n').map(line=>render(line,locale==='en')).join('\n');
}
