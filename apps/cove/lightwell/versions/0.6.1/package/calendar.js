import {t,local,language,localName} from './locale.js';
export const moods = [
  {name: 'Bright', stone: 'amber', color: '#ffb226', question: 'What made a little more light today?'},
  {name: 'Tender', stone: 'ruby', color: '#ff4274', question: 'What would you like to hold gently?'},
  {name: 'Calm', stone: 'lagoon', color: '#00e5d0', question: 'Where did you find room to breathe?'},
  {name: 'Heavy', stone: 'iris', color: '#a870ff', question: 'What do you wish had been a little easier?'},
  {name: 'Quiet', stone: 'pearl', color: '#ffe0ae', question: 'What small detail stayed with you?'}
];
export const moodOf = name => moods.find(m => m.name === name);
export const pad = number => String(number).padStart(2, '0');
export const monthOf = day => day.slice(0, 7);
export const numberOf = day => Number(day.slice(-2));
export const dayOf = (month, n) => month + '-' + pad(n);
export function localDay(date = new Date()) {
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}
// Noon and civil-day arithmetic keep the calendar stable across DST boundaries.
const noon = day => new Date(day + 'T12:00:00');
export function validDay(day) {
  return typeof day === 'string' && /^[1-9]\d{3}-\d{2}-\d{2}$/.test(day) && localDay(noon(day)) === day;
}
export function shiftDay(day, delta) {
  const date = noon(day);
  date.setDate(date.getDate() + delta);
  return localDay(date);
}
export function shiftMonth(month, delta) {
  const date = noon(month + '-01');
  date.setMonth(date.getMonth() + delta);
  return monthOf(localDay(date));
}
export const lengthOf = month => numberOf(shiftDay(shiftMonth(month, 1) + '-01', -1));
export const firstSlot = month => noon(month + '-01').getDay();
export const pretty = (day, options = {month:'long', day:'numeric'}) => noon(day).toLocaleDateString(language()==='en'?'en-US':language(), options);
export const monthTitle = month => pretty(month + '-01', {month:'long', year:'numeric'});
export const fullDay = day => pretty(day, {month:'long', day:'numeric', year:'numeric'});
export const humanList = words => new Intl.ListFormat(language()).format(words);
export const countLabel = (n,word) => local(
  n+' '+word+(n===1?'':'s'),
  n+({pane:' 格',note:' 篇笔记',favorite:' 个收藏'}[word]||word),
  {pane:n+'枚',note:'メモ'+n+'件',favorite:'お気に入り'+n+'件'}[word],
  {pane:n+'칸',note:'메모 '+n+'개',favorite:'즐겨찾기 '+n+'개'}[word]
);
export const litLabel = n => {
  const count=countLabel(n,'pane');
  return local(count+' lit','点亮 '+count,count+'点灯',count+' 밝힘');
};
export function countMoods(rows) {
  return moods.map(m => ({...m, count: rows.filter(r => r.mood === m.name).length}));
}
export function summarize(rows) {
  if(!rows.length)return local(
    'Your window is clear. Choose a day to give it some color.',
    '窗上还有一片留白。选一天，为它添一抹色彩。',
    '窓はまだ透明です。一日選んで色を添えてみましょう。',
    '아직 투명한 창이에요. 하루를 골라 색을 입혀 보세요.');
  if(rows.length===1){
    const date=pretty(rows[0].day), mood=t(rows[0].mood);
    return local(
      date+' is '+mood+'. What would you like to remember about that day?',
      date+'是'+mood+'的一天。那天你想记住什么？',
      date+'の色は「'+mood+'」。この日の何を覚えておきたいですか？',
      date+'의 기분은 ‘'+mood+'’. 이날의 무엇을 기억하고 싶나요?');
  }
  const groups=countMoods(rows).filter(m=>m.count);
  const n=Math.max(...groups.map(m=>m.count));
  const most=groups.filter(m=>m.count===n);
  const colors=humanList(most.map(m=>t(m.name)));
  if (groups.length === 1) return local(
    'You chose '+colors+' on all '+n+' days you recorded. What felt different from day to day?',
    '记下的 '+n+' 天都是「'+colors+'」。其中有何细微的不同？',
    '記録した'+n+'日はどれも「'+colors+'」。日ごとにどんな違いを感じましたか？',
    '기록한 '+n+'일 모두 ‘'+colors+'’을 골랐어요. 날마다 무엇이 조금씩 달랐나요?');
  if (n === 1) return local(
    'Each day you recorded has its own color. Which one brings back a vivid moment?',
    '每天的颜色都不一样。哪一种唤起的记忆最鲜明？',
    'どの日も違う色です。どの色から一番鮮やかに思い出がよみがえりますか？',
    '날마다 색이 달라요. 어느 색을 볼 때 기억이 가장 생생하게 떠오르나요?');
  const tied=most.length>1;
  return local(
    colors+' appeared most often, on '+n+(tied?' days each':' days')+'. Which of those days stands out?',
    colors+'出现得最多，'+(tied?'各有':'有')+n+' 天。哪一天让你印象最深？',
    '一番多いのは'+colors+'で、'+(tied?'それぞれ':'')+n+'日。どの日が印象に残っていますか？',
    colors+' 기록이 '+(tied?'각각 ':'')+n+'일로 가장 많아요. 어느 날이 가장 기억에 남나요?');
}
export function recordLine({day, mood}) {
  return day + ' · ' + t(mood);
}
export function asItem({day, mood}) {
  return {label: fullDay(day), detail: t(mood), content: recordLine({day, mood})};
}
export function snapshotRows(snapshot) {
  if (!Array.isArray(snapshot?.items)) return [];
  return snapshot.items.slice(0, 31).flatMap(item => {
    if (typeof item?.content !== 'string') return [];
    const [day, name, extra] = item.content.split(' · ');
    const mood = moodOf(name)?.name || localName(name);
    return !extra && mood && validDay(day) && item.content===day+' · '+name ? [{day, mood}] : [];
  });
}
export function reflectionInput(rows, focus = 'moments') {
  if (!rows.length) throw new Error('Select at least one day.');
  const task=focus==='tomorrow'?local(
    'Offer one small, optional activity for tomorrow, then ask what would make it easy to try.',
    '给明天提一个可以自由选择的小行动，再问怎样更容易尝试。',
    '明日できそうな小さな行動を一つ、自由に選べる形で提案し、どうすれば試しやすくなるか尋ねてください。',
    '내일 해 볼 만한 작은 활동 하나를 부담 없이 제안하고 어떻게 하면 쉽게 시도할지 물어보세요.'):
    focus==='contrast'&&rows.length>1?local(
    'Reflect on the difference or similarity between the earliest and latest selections. Ask one concrete question about those days.',
    '温和地比较最早和最晚两天，问一个能帮助回忆具体时刻的问题。',
    '最初と最後の日の違いや共通点をそっと振り返り、具体的な場面を思い出せる質問を一つしてください。',
    '가장 이른 날과 가장 늦은 날의 차이나 공통점을 짚고 그날의 구체적인 순간을 떠올릴 질문을 하나 하세요.'):
    local('Pick one selected day and ask a specific, open question to help remember a moment.',
    '任选一天，问一个具体的开放式问题，帮助回想那天的某个时刻。',
    '選んだ日のうち一日について、ある場面を思い出せるよう、自由に答えられる具体的な質問を一つしてください。',
    '선택한 날 중 하루를 골라 한순간을 떠올릴 수 있도록 자유롭게 답할 수 있는 구체적인 질문을 하나 하세요.');
  return local(
    'Write a gentle reflection in at most three sentences. '+task+' Use the chosen mood words. Avoid guessing causes, interpreting missing days, giving medical advice or making diagnoses.',
    '用简体中文写一段温和的回顾，最多三句话。'+task+'只使用所选心情词。不要猜测原因、解读空白日期，也不要给出医疗建议或诊断。',
    '日本語で、やさしい振り返りを三文以内で書いてください。'+task+'選んだ気分の言葉だけを使い、原因の推測、空白の日の解釈、医療上の助言や診断はしないでください。',
    '한국어로 세 문장 이내의 다정한 회고를 써 주세요. '+task+' 선택한 기분만 사용하세요. 원인을 추측하거나 빈 날짜를 해석하거나 의학적 조언 또는 진단을 하지 마세요.'
  )+'\n\n'+rows.map(recordLine).join('\n');
}
export function canEdit(ctx) {
  return !ctx.readOnly && (!ctx.phone || (ctx.connected === true && ctx.phoneCanEdit === true));
}
