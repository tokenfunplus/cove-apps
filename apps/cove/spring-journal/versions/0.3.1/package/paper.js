const marks = {
  home: '<path d="M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 0-5-2-10 0zM12 6v14"/>',
  album: '<path d="M3 6l15-2 2 15-15 2zM6 17l4-6 4 3 2-3 3 3M7 3l13-1 2 15"/><circle cx="14" cy="8.5" r="1"/>',
  me: '<circle cx="12" cy="7" r="4.7"/><path d="M3 21a9 9 0 0 1 18 0Z"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="m15 4-8 8 8 8"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  search: '<circle cx="10" cy="10" r="7.5"/><path d="m16 16 6 6"/>',
  cal: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M7 2v5m10-5v5M3 10h18M7 14h1m4 0h1m4 0h.2M7 17h1m4 0h1"/>',
  nib: '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M15 1l8 8-3 3-8-8zm-4 4 8 8-4 7-12 2 7-7a2 2 0 1 0-1-1l-7 7L4 9z"/>',
  pencil: '<path d="M3 21l1-5L18 2l4 4L8 20zM15 5l4 4"/>',
  brush: '<path d="m8 14 3-5L21 2q2-1 1 2l-8 10-3 2M4 17q-1 4-3 4c8 2 13-2 9-6q-4-3-6 2Z"/>',
  heart: '<path d="M12 21 3 12C-2 5 7-1 12 6c5-7 14-1 9 6z"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  check: '<path d="m4 13 5 5L20 6"/>',
  share: '<path d="M5 11H3v10h18V11h-2M12 15V2M7 7l5-5 5 5"/>',
  more: '<g fill="currentColor"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></g>',
  sun: '<circle cx="12" cy="12" r="5" fill="#f5b526"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  cloud: '<path d="M6 18a5 5 0 1 1 1-10 6 6 0 0 1 11 2 4 4 0 1 1 0 8z"/>',
  rain: '<path d="M6 13a4 4 0 1 1 1-8 6 6 0 0 1 11 2 3 3 0 1 1 0 6zM8 16l-2 4m7-4-2 5m7-5-1 3"/>',
  snow: '<path d="M12 1v22m-3-20 3 3 3-3M9 21l3-3 3 3M2 6l20 12M2 18 22 6M3 10l4-1-1-4m12 0-1 4 4 1M3 14l4 1-1 4m12 0-1-4 4-1"/>',
  wind: '<path d="M3 8h9a3 3 0 1 0-3-3m-7 7h17a3 3 0 1 0-3-3M4 16h9a3 3 0 1 1-3 3"/>',
  down: '<path d="m5 9 7 7 7-7"/>'
}

export const icon = key => marks[key] ? `<svg aria-hidden="true" class="icon ${key}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${marks[key]}</svg>` : ''
export const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
export const artNames = {
  swallow:['燕子','Swallow'],kite:['风筝','Kite'],butterfly:['蝴蝶','Butterfly'],blossom:['桃花','Blossom'],
  boots:['雨靴','Rain boots'],cottage:['小屋','Cottage'],apples:['苹果','Apples'],moon:['月亮','Moon'],
  book:['笔记本','Notebook'],heart:['红心','Heart'],bin:['纸篓','Basket'],glasses:['眼镜','Glasses'],
  palette:['调色板','Palette'],letter:['信','Letter'],leaf:['嫩芽','Sprout'],cat:['小猫','Cat']
}
export const choices = Object.keys(artNames).filter(x=>!['bin','glasses','palette'].includes(x))
export function art(key) {
  const i = Object.keys(artNames).indexOf(key)
  if(i<0) return ''
  return `<i class="art" aria-hidden="true" style="background-position:${(i%4)*100/3}% ${Math.floor(i/4)*100/3}%"></i>`
}

export const today = (date = new Date()) => {
  const pad = n => String(n).padStart(2,'0')
  return `${String(date.getFullYear()).padStart(4,'0')}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`
}
export function printDate(date,lang,monthOnly=false) {
  const options = monthOnly ? {month:'long',year:'numeric'} : {month:'long',day:'numeric',weekday:'long'}
  if(!monthOnly && !date.startsWith(today().slice(0,4)))options.year='numeric'
  return new Intl.DateTimeFormat(lang==='zh'?'zh-CN':'en-US',options).format(new Date(date+'T12:00:00')).replace('日星期','日  星期')
}
export function matches(entries, {month='',query='',type='all'}={}) {
  const needle = query.trim().toLocaleLowerCase()
  const parts=needle.match(/^(?:(\d{4})[年.\/-])?(\d{1,2})[月.\/-](\d{1,2})日?$/)
  const formatted=parts && [parts[1],parts[2].padStart(2,'0'),parts[3].padStart(2,'0')].filter(Boolean).join('-')
  return entries.filter(e=>!e.deleted && e.date.startsWith(month)
    && (type==='all'||(type==='photos' && e.photo)||(type==='art' && e.art))
    && (!needle||(formatted && e.date.endsWith(formatted))||[e.title,e.body,e.date].some(s=>s.toLocaleLowerCase().includes(needle))))
}
export function exportText(entries) {
  return entries.filter(e=>!e.deleted).map(e=>[e.date, e.title, e.body].filter(Boolean).join('\n')).join('\n\n———\n\n')
}
export function examples(t) {
  return [
    { id:'demo-swallow', demo:true, date:'2026-04-11', art:'', stamp:'swallow',
      title:t('燕子回来了','The swallows are back'),
      body:t('屋檐下又热闹起来了。\n早上出门，听见头顶有动静。\n抬头一看，去年的那个旧窝里，探出两颗小脑袋。\n\n下班回来，我特意绕到楼后面，想给它们拍张照。\n站了半天，一只也没等到。\n\n明早出门，记得抬头。','The eaves are lively again.\nI heard a rustle above the door this morning. Two little heads poked out of last year’s nest.\n\nI took the long way home to get a picture. I waited and waited. Not a single bird.\n\nTomorrow morning, remember to look up.')},
    { id:'demo-butterfly', demo:true, date:'2026-04-12', art:'butterfly',
      title:t('等它先走','After you'),
      body:t('一只黄蝴蝶落在我的鞋尖上。\n我连脚趾头都没敢动。\n妈妈在前面喊我，我小声说：\n“等一下，让它先走。”','A yellow butterfly landed on my shoe.\nI didn’t even dare wiggle my toes.\nMum called out from up ahead. I whispered,\n“Wait. Let it go first.”')}
  ]
}

export const moods=['sunny','calm','excited','tired','sad','angry']
export const weather=['sun','cloud','rain','snow','wind']
const stampNames={
  sunny:['开心','Happy'],calm:['平静','Calm'],excited:['雀跃','Excited'],tired:['疲惫','Tired'],sad:['难过','Sad'],angry:['生气','Angry'],
  sun:['晴','Sunny'],cloud:['多云','Cloudy'],rain:['雨','Rain'],snow:['雪','Snow'],wind:['风','Windy']
}
export const stampLabel=(key,t)=>Object.hasOwn(stampNames,key)?t(...stampNames[key]):''
export function stampIcon(key) {
  if(weather.includes(key))return icon(key)
  const face={
    sunny:'M7 9v1m10-1v1M7 14q5 7 10 0',
    calm:'M6 10q2 2 4 0m4 0q2 2 4 0M9 15q3 2 6 0',
    excited:'M6 10l2-2 2 2m4 0 2-2 2 2M7 13h10q-5 10-10 0',
    tired:'M6 10h4m4 0h4M9 16l6-1',
    sad:'M6 9l3-2m6 0 3 2M8 17q4-5 8 0M7 12v1m10-1v1',
    angry:'M6 8l4 2m4 0 4-2M8 17q4-5 8 0M8 11v1m8-1v1'
  }
  return moods.includes(key)?`<svg aria-hidden="true" class="icon face" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 2c13-1 14 20-1 20C-2 21-1 3 12 2Z"/><path d="${face[key]}"/></svg>`:''
}
