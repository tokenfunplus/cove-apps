import { today } from './paper.js'

const pad = n=>String(n).padStart(2,'0')
const normalize = value=>String(value ?? '').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'")
const dateOf = value=>new Date(value+'T12:00:00Z')
function move(day,n) {
  const d=dateOf(day)
  d.setUTCDate(d.getUTCDate()+n)
  return d.toISOString().slice(0,10)
}
function monthOf(day,n) {
  const d=dateOf(day.slice(0,7)+'-01')
  d.setUTCMonth(d.getUTCMonth()+n)
  return d.toISOString().slice(0,7)
}
function number(value) {
  const digit=s=>'〇一二三四五六七八九'.indexOf(s)
  if(!value.includes('十'))return [...value].map(digit).join('')
  const [tens,ones]=value.split('十')
  return String((tens?digit(tens):1)*10+(ones?digit(ones):0))
}
const englishMonths='january february march april may june july august september october november december'.split(' ')
const monthNames=englishMonths.map(m=>m+'|'+m.slice(0,3)).join('|')+'|sept'
const namedDate=new RegExp('\\b('+monthNames+')\\b\\.?(?:\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b)?(?:,?\\s+(\\d{4})\\b)?','g')
const dayFirst=new RegExp('\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of )?('+monthNames+')\\b','g')
const markers=/(?:(?<!\d)(\d{4})年(?:\s*(\d{1,2})月)?|(?<!\d)(\d{1,2})月)(?:\s*(\d{1,2})[日号])?|(?<!\d)(\d{1,2})[日号]/g
const rangeJoin=/^(?:[—–~….-]+|至|到|through|until|to)$/
const listJoin=/^(?:、|和|与|及|或|,|,?\s*(?:and|or))$/
const isoMarker=date=>date.slice(0,4)+'年'+date.slice(5,7)+'月'+(date.length===10?date.slice(8)+'日':'')
const weekday='monday tuesday wednesday thursday friday saturday sunday'.split(' ')

// Work on civil dates without converting the user's local midnight to UTC.
function dates(text, now) {
  const year=Number(now.slice(0,4))
  let period='', invalid=false
  const set=value=>{
    if(period && value!==period)invalid=true
    period=value
    return ' '
  }
  const week=(offset,weekday)=>{
    const monday=move(now,offset*7-(dateOf(now).getUTCDay()+6)%7)
    if(weekday==='末')return set(move(monday,5)+'…'+move(monday,6))
    return weekday?isoMarker(move(monday,'一二三四五六日天'.indexOf(weekday)%7)):set(monday+'…'+move(monday,6))
  }
  const recent=(count,unit)=>{
    const days=Number(count)*(/周|星期|week/.test(unit)?7:/月|month/.test(unit)?30:1)
    if(!Number.isInteger(days)||days<1||days>3660){invalid=true;return ' '}
    return set(move(now,1-days)+'…'+now)
  }
  const ago=(n,byMonth)=>{
    const count=Number(n)
    if(!Number.isInteger(count)||count<1||count>3660){invalid=true;return ' '}
    return set(byMonth?monthOf(now,-count):move(now,-count))
  }
  text=text.replace(/([0-9〇零一二两三四五六七八九十])\s+(?=[年月日号天周])/g,'$1')
    .replace(/月份/g,'月').replace(/([〇零一二两三四五六七八九十]{1,4})(?=年|月|[号日天]|个?月|周|星期)/g,
    s=>number(s.replaceAll('两','二').replaceAll('零','〇')))
    .replace(/(?:最近|过去|近)\s*(\d+)\s*个?(天|日|周|星期|月)|\b(?:the )?(?:last|past) (\d+) (days?|weeks?|months?)\b/g,(_,n,u,en,eu)=>recent(n||en,u||eu))
    .replace(/(?:最近|近|过去)半个?月/g,()=>recent(15,'day'))
    .replace(/最近一次|最近1次|\bmost recently\b/g,' ')
    .replace(/最近|近期|这几天|\b(?:recently|lately)\b/g,()=>recent(30,'day'))
    .replace(/上个?月的?今天/g,()=>isoMarker(monthOf(now,-1)+now.slice(-3)))
    .replace(/昨天晚上|昨晚|\blast night\b/g,'昨天')
    .replace(/到现在|至今|到目前为止|\b(?:through|until|to) (?:now|today)\b/g,'到今天')
    .replace(/前天|昨天|昨日|今天|今日|\b(?:day before yesterday|yesterday|today)\b/g,
      s=>isoMarker(move(now,/前天|before/.test(s)?-2:/昨|yesterday/.test(s)?-1:0)))
    .replace(/\b(last|this) (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/g,(_,which,day)=>{
      const diff=weekday.indexOf(day)-(dateOf(now).getUTCDay()+6)%7
      return isoMarker(move(now,which==='last'&&diff>=0?diff-7:diff))
    })
    .replace(/\b(last|this) weekend\b/g,(_,which)=>week(which==='last'?-1:0,'末'))
    .replace(/(上上|上|这|本)个?(?:周|星期|礼拜)([一二三四五六日天末])?|\b(last|this) week\b/g,
      (_,zh,day,en)=>week(zh==='上上'?-2:zh==='上'||en==='last'?-1:0,day))
    .replace(/上上个?月|上个?月|这个?月|本月|\b(?:last|this) month\b/g,
      s=>isoMarker(monthOf(now,s.startsWith('上上')?-2:/上|last/.test(s)?-1:0)))
    .replace(/(\d+)个?月前|\b(\d+) months? ago\b/g,(_,zh,en)=>ago(zh||en,true))
    .replace(/(\d+)天前|\b(\d+) days? ago\b/g,(_,zh,en)=>ago(zh||en,false))
    .replace(/前年|去年|今年|\b(?:last|this) year\b/g,s=>(year-(/前年/.test(s)?2:/去年|last/.test(s)?1:0))+'年')
    .replace(dayFirst,'$2 $1')
    .replace(/\bmay i\b/g,'i')
    .replace(namedDate,(_,name,day,y)=>(y?y+'年':'')+(englishMonths.findIndex(m=>m.startsWith(name))+1)+'月'+(day?day+'日':''))
    .replace(/(\d+月\d+日)((?:(?:,\s*(?:and |or )?|\s+(?:and|or)\s+)\d{1,2}(?:st|nd|rd|th)?(?![\d年月日]))+)(?:,?\s+(\d{4})\b)?/g,
      (_,first,list,year)=>(year?year+'年':'')+first+list.replace(/(\d+)(?:st|nd|rd|th)?/g,'$1日'))
    .replace(/(\d+月\d+日)\s*(through|to|and|or|[-~–])\s*(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})\b/g,'$4年$1 $2 $3日')
    .replace(/(?<!\d)(\d{4})[./-](\d{1,2})(?:[./-](\d{1,2})(?!\d))?(?!\d)/g,
      (_,y,m,d)=>y+'年'+m+'月'+(d?d+'日':''))
    .replace(/(?<!\d)(\d{1,2})\/(\d{1,2})(?!\d)/g,'$1月$2日')
    .replace(/(?<!\d)(\d{4})(?![\d年])/g,'$1年')
    .replace(/(\d月)\s*(\d{1,2})(?![\d日号月年])/g,'$1$2日')
    .replace(/(\d[日号]\s*(?:to|through|and|or|[-~至到])\s*)(\d{1,2})(?:st|nd|rd|th)?(?![\d日号月年])(?:,?\s*(\d{4}年))?/g,
      (_,a,d,y)=>a+d+'日'+(y||''))
  const hits=[...text.matchAll(markers)]
  if(hits.length){
    // "May 1 and May 23" selects two days. Only an explicit interval,
    // such as "between ... and ..." or "从 ... 到 ...", includes the gap.
    const first=hits[0], last=hits.at(-1)
    const prefix=text.slice(0,first.index), suffix=text.slice(last.index+last[0].length)
    const between=/\bbetween\s*$/.test(prefix)||/^\s*之间/.test(suffix)
    const joins=hits.slice(1).map((hit,i)=>text.slice(hits[i].index+hits[i][0].length,hit.index).trim())
    const range=hits.length===2 && (rangeJoin.test(joins[0])||(between&&/^(?:and|和|与)$/.test(joins[0])))
    if(!range && joins.some(join=>!listJoin.test(join)))invalid=true
    let y=hits.find(hit=>hit[1])?.[1]||String(year), month=now.slice(5,7)
    const selections=hits.map(hit=>{
      y=hit[1]||y
      const m=hit[2]||hit[3]||(hit[5]&&month)
      if(m)month=m
      const day=hit[4]||hit[5]
      const value=y+(m?'-'+pad(m):'')+(day?'-'+pad(day):'')
      const full=value+(value.length===4?'-01-01':value.length===7?'-01':'')
      const date=dateOf(full)
      if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==full)invalid=true
      return value
    })
    if(range&&!invalid){
      const [from,to]=selections
      const start=from+(from.length===4?'-01-01':from.length===7?'-01':'')
      const end=to.length===4?to+'-12-31':to.length===7?move(monthOf(to,1)+'-01',-1):to
      if(start>end)invalid=true
      set(start+'…'+end)
    }else if(!invalid)set([...new Set(selections)].join(', '))
    text=prefix+' '+(between?suffix.replace(/^\s*之间/,''):suffix)
  }
  return {text,period,invalid}
}

// Require evidence in the stamp or the journal text. An explicit stamp wins
// over incidental language (e.g. "she was happy" on a sad day).
const feelings=[
  ['sad',/心情(?:很|不太)?不好|(?:并非|不)(?:特别|太|很)?开心|难过|伤心|沮丧|低落|不高兴|郁闷|\b(?:unhappy|sad|upset|(?:not|wasn't|isn't) (?:very |really |especially |particularly )?happy|bad mood|feeling down)\b/],
  ['sunny',/(?<!不)(?:开心|高兴|快乐)|心情(?:很|真)?好|(?<!not )\b(?:happy|joyful|good mood)\b/],
  ['angry',/生气|愤怒|恼火|\b(?:angry|furious)\b/],
  ['calm',/平静|放松|\b(?:calm|peaceful|relaxed)\b/],
  ['tired',/疲惫|疲倦|好累|很累|累了|\b(?:tired|exhausted)\b/],
  ['excited',/兴奋|雀跃|激动|\b(?:excited|thrilled)\b/]
]
const skies=[
  ['rain',/(?<!没)(?:下(?:了|着)?(?:大|小|暴)?雨天?|雨天|阴雨|雨季|大雨|小雨|暴雨)|\b(?:rain|rained|rainy|raining)\b/],
  ['snow',/(?<!没)(?:下(?:了|着)?[大小]?雪天?|雪天|大雪|小雪)|\b(?:snow|snowy|snowed|snowing)\b/],
  ['sun',/晴天|晴朗|天晴|\b(?:sunny|sunshine)\b/],
  ['cloud',/阴天|多云|\b(?:cloudy|overcast)\b/],
  ['wind',/刮风|大风|起风|\bwindy\b/]
]
const cities=[['杭州','hangzhou'],['北京','beijing'],['上海','shanghai'],['成都','chengdu'],
  ['广州','guangzhou'],['深圳','shenzhen'],['南京','nanjing'],['苏州','suzhou']]

const planned=/想(?:要|问|去|学|跑|着|着要)?$|想问|想学|想和|想跟|想去|打算|准备|计划|希望|要去|将去|将要|明天|明早|明年|下周|下个?月|下次|改天|如果|取消|听说|据说|梦见|什么时候|要不要|说起|谈到|\b(?:plan(?:ned|ning|s)?|want(?:ed|s)?|wish|hope|will|might|would|could|should|tomorrow|next (?:week|month|year)|wondering|saving|heard|said|mentioned|dreamt|dreamed|read about|if|skip|skipped|without)\b/
const later=/明天|明年|下周|下次|下个?月|的票|的愿望|计划|打算|取消|泡汤|失败|没去|没成|\b(?:tomorrow|someday|next (?:week|month|year)|cancelled|canceled)\b/
const denied=/(?:没(?:有)?|并非|不|未|没能|没法|无意|想|希望|会|要)(?:去|过|再|能|要|很|这么|特别|太|感到|那么|开始|会|了|来|一起|参加|想|学|真正){0,4}\s*$|(?:\b(?:not|no|never)|n't)(?:\s+(?:go|for|a|on|out|to|going|travel|travelling|fly|drive|be|at|all|really|very|especially|particularly|so|that|feel|feeling|have|been|any|able|my|morning|the|trip)){0,6}\s*$/
const others=/他|她|朋友|同事|同学|妈妈|爸爸|哥哥|弟弟|姐姐|妹妹|家人|邻居|同桌|儿子|女儿|(?:阿|小)(?!时|点|分|雨|雪|路)\p{Script=Han}|\b(?:he|she|they|friend|colleague|mom|mum|dad|brother|sister|daughter|son|neighbor|parents)\b/u
const together=/和|跟|陪|我们|一起|一块|\b(?:we|with)\b/
const travel=/(?:去|到|来|抵达|前往|回|在|飞往|路过)(?:了|过|到)?(?:了)?\s*$|\b(?:in|to|from|visited|visiting|visit|reached|explored|exploring)\s+$/
function plausible(text,index,size,kind) {
  const before=text.slice(Math.max(0,index-80),index).split(/[,.。!?;\n]|但是|不过|\bbut\b/).at(-1).trimStart()
  const after=text.slice(index+size,index+size+60).split(/[,.。!?;\n]|但是|不过|\bbut\b/)[0]
  if(denied.test(before)||planned.test(before)||later.test(after))return false
  if(kind==='visit'){
    if(!before)return !after.trim()||/^(?:之行|游记|旅行|出差|一日游|两日游|三日游|第.|trip|visit|day |journey)/.test(after.trim())
    if(/\bin\s+$/.test(before)&&!(/\b(?:we|i|arrived|landed|stayed|stopped|walked|spent)\b/.test(before)))return false
    const verb=travel.exec(before)
    if(!verb||denied.test(before.slice(0,verb.index)))return false
  }
  if(kind==='meeting'){
    if(/电话|微信|视频|短信|发消息|网上|\b(?:texted|messaged|called|online|phone)\b/.test(before+after))return false
    return /见|碰到|遇到|和|与|跟|陪|拜访|\b(?:saw|met|meet|with|visited|ran into)\b/.test(before)||
      /见|相聚|来找我|来我家|和我|一起|\b(?:and i|came over|visited me)\b/.test(after)
  }
  if(kind==='gift'){
    const clause=before+text.slice(index,index+size)+after
    return !/(?:给|送给)(?:他人|别人|自己)|(?<![给为帮替])(?:弟弟|哥哥|姐姐|妹妹|爸爸|妈妈|朋友)(?:给我|给她|给他)?(?:送|买)|\b(?:dad|mom|mother|father|he|she|friend|brother|sister) (?:bought|gave)\b/.test(clause)
  }
  if(kind==='weather')return !/预报/.test(before)
  if((kind==='visit'||kind==='run'||kind==='trip')&&!/\b(?:i|we)\b/.test(before)){
    const subject=/^([a-z]+)\s+(?:(?:went|go|flies|flew|travels?|travelled|traveled|arrived|is|was|has)\s+)?(?:to\s+)?$/.exec(before)
    if(subject&&!/^(?:went|go|to|in|from|yesterday|today|just|finally|recently|already|actually|also|first|last|morning|evening|night|arrived|back|came|flew|travelled|traveled|visited|visiting|visit|reached|explored|exploring|started|finished|a|quick|short|long|daily)$/.test(subject[1]))return false
  }
  if(kind==='run'&&(/(?:爱|喜欢|讨厌|学|看|报名参加|参加)$/.test(before)||/^(?:机|鞋|装备|的习惯|计划| a business| errands| late| out of| water| the program)/.test(after)))return false
  return !others.test(before)||together.test(before)
}

// Keep the location of the accepted mention. An earlier negated match must
// not replace it when selecting an excerpt for review.
function evidence(pattern,kind){
  const matcher=new RegExp(pattern.source,'gu')
  return body=>{
    matcher.lastIndex=0
    for(let hit; (hit=matcher.exec(body)); ){
      if(!kind||plausible(body,hit.index,hit[0].length,kind))return hit.index
    }
    return -1
  }
}
const topics=[
  [/跑(?:了|过)?(?:几次|多少次|几天|多少天)?步|晨跑|夜跑|慢跑|\b(?:run|ran|running|jog|jogged|jogging)\b/,
    /跑(?:了|过|完|着)?步|晨跑|夜跑|慢跑|跑(?:了|完)?\s*[0-9一二三四五六七八九十.]+\s*(?:公里|千米|米|km|k|圈)|\b(?:run|ran|running|jog|jogged|jogging)\b/,'run'],
  [/妈妈|母亲|老妈|\b(?:mom|mum|mother)\b/,/妈妈|母亲|老妈|给妈|我妈|\b(?:mom|mum|mother)\b/,'mother'],
  [/爸爸|父亲|老爸|\b(?:dad|father)\b/,/爸爸|父亲|老爸|给爸|我爸|\b(?:dad|father)\b/,'father'],
  [/生日|\bbirthday\b/,/生日|过生|\bbirthday\b/,'birthday'],
  [/礼物|礼品|\b(?:presents?|gifts?)\b/,/礼物|礼品|送(?:了|给)?|买(?:了|给)?|\b(?:gifts?|presents?|bought|gave)\b/,'gift']
]
const honorees={
  mother:/妈妈|老妈|母亲|妈|\b(?:mom|mum|mother)\b/,
  father:/爸爸|老爸|父亲|爸|\b(?:dad|father)\b/
}
function birthdayOf(parent){
  const who=honorees[parent].source
  return evidence(new RegExp('(?:给|为|送给)(?:'+who+')(?:买|送|挑选|选|准备)?了?(?:一份|一件|一个)?生日礼物|(?:'+who+")(?:今天|昨天|今年)?(?:的|过|的第.{1,3}个|'s | a | an | )?(?:生日|birthday)|(?:生日礼物|birthday (?:gift|present))\\s*(?:给|for (?:my )?)(?:"+who+')'))
}

function keywords(input) {
  const terms=[],checks=[],concepts=new Set()
  let text=input
  for(const [needle,pattern,kind] of topics){
    const match=text.match(needle)
    if(!match)continue
    concepts.add(kind)
    terms.push(match[0])
    checks.push(evidence(pattern,kind==='run'||kind==='gift'?kind:''))
    text=text.replace(needle,' ')
  }
  const parent=concepts.has('mother')?'mother':concepts.has('father')?'father':''
  if(parent&&concepts.has('birthday'))checks.push(birthdayOf(parent))
  if(parent||concepts.has('birthday')||concepts.has('gift')){
    if(!concepts.has('gift')&&/买|送|\b(?:buy|bought|give|gave|get)\b/.test(text))
      checks.push(evidence(/买|送|\b(?:bought|gave|gift|present)\b/,'gift'))
    text=text.replace(/(?:买|送)(?:了|给)?(?:他|她)?|\b(?:buy|bought|give|gave|get)\b/g,' ')
  }
  const meeting=/见面|见过|见到|碰到|遇到|(?:上次|上一次|何时)见|\b(?:see|saw|met|meet)\b/.test(text)
  if(/去(?:了|过)?(?:哪里|哪儿|哪些地方)|\bwhere (?:did|have) (?:i|we) (?:go|been)\b/.test(text))
    checks.push(evidence(/(?:去|到)(?:了|过)?[\p{L}]|\b(?:visited|went to|arrived in|traveled to|travelled to)\b/,'trip'))
  const original=text
  text=text.replace(/请(?:你)?|帮我|麻烦|(?:按日期|按时间顺序|按天|逐条|分别|依次|按照日期|按日)|(?:只看|查找|找找|搜索|回顾|回忆|看看|整理|总结|翻翻|列出|列|写出)(?:来|一下|下)?/g,' ')
    .replace(/(?:做|干|忙|写)(?:了|过)?(?:点|些)?(?:什么|啥|哪些|哪几件)(?:事情|事)?|(?:干|做)嘛|发生(?:了|过|的)?(?:什么)?(?:事(?:情)?)?|做过的事|值得记下的事|(?:的事)(?=\s*$)|写了?|过得|这段时间|大概|当天|那天|那1天|哪些地方|几篇|几件事/g,' ')
    .replace(/什么时候|什么时间|几号|哪一天|哪1天|几月份?|哪里|哪儿|哪天|哪几天|哪次|有哪些|有没有|多少次|几次|几天|频率|多少天|多少篇|多少|多频繁|多久|上一次|上回|上次|第一次|最后一次|最近一次|最早|一共|做过|去过|去了|见过面?|见了面?|见面|见到|碰到|遇到|关于|记录|手记|日记|时候|什么|哪些|怎么[样了]?|如何|记得|(?:第)?几回/g,' ')
    .replace(/(?:见|吃)(?:了|过)?(?=\p{Script=Han})/gu,' ')
    .replace(/我们|我的|自己|一起|我|的|是|吗|呢|啊|呀|吧|了|在|和|跟|与|给|去|有|都|从|到|过|最/g,' ')
    .replace(/'s\b|\b(?:please|could you|can you|up to|summari[sz]e|recap|review|list|group|daily|every|each|only|chronologically|chronological order|how many|how often|how much|how|what|where|when|which|have|has|had|was|were|would|do|did|doing|that|the|a|an|i|we|me|my|her|his|our|all|in|on|of|for|at|by|to|between|from|during|with|about|is|it|any|time|times|days?|dates?|entries|entry|journal|diary|show|find|tell|search|last|first|latest|most recent|ever|happened|see|saw|meet|met|go|went|visit|visited|trip(?= to)|been|feel|felt|feeling|write|wrote)\b/g,' ')
  const words=text.match(/[\p{L}\p{N}]+/gu)||[]
  for(const word of new Set(words)){
    terms.push(word)
    // The tokenizer only admits Unicode letters and numbers.
    const location=new RegExp('(?:去|到)(?:了|过)?(?:几次|多少次)?\\s*'+word+'|\\b(?:visit|visited|go to|went to|trip to|last in|first in)\\s+'+word+'\\b','u')
    const visit=location.test(original)
    const names=visit?cities.find(pair=>pair.includes(word))||[word]:[word]
    const pattern=names.map(name=>/^[a-z0-9]+$/.test(name)?'\\b'+name+'\\b':name).join('|')
    checks.push(evidence(new RegExp(pattern,'u'),visit?'visit':meeting?'meeting':''))
  }
  return {terms,checks}
}

// Normalize only for searching. Map positions back to original UTF-16 offsets
// so the review shows exactly what the author wrote, including combining marks.
function originalOffset(source,normalized,index){
  if(normalized.length===source.length)return index
  let count=0
  for(const item of new Intl.Segmenter().segment(source)){
    count+=normalize(item.segment).length
    if(index<count)return item.index
  }
  return source.length
}

export function searchEntries(entries, query, now=today()){
  const q=normalize(query).trim()
  const intent=/上次|上一次|上回|最后一次|最近一次|\b(?:latest|last time|last (?!month|year|week|\d)|most recent)\b/.test(q)?'latest':
    /第一次|最早|\bfirst\b/.test(q)?'first':/几次|几天|几回|几篇|多少|频率|多频繁|\bhow (?:often|many)\b/.test(q)?'count':'search'
  const parsed=dates(q,now instanceof Date?today(now):now)
  let {text,period}=parsed
  const photo=/照片|相片|图片|\b(?:photos?|pictures?)\b/.test(text)
  const favorite=/收藏|\bfavou?rites?\b/.test(text)
  const noPhoto=/(?:没[有]?|不含|无)(?:照片|相片|图片)|\b(?:without|no) (?:photos?|pictures?)\b/.test(text)
  const noFavorite=/(?:没[有]?|未)收藏|\bnot favou?rites?\b/.test(text)
  text=text.replace(/(?:没[有]?|不含|无)?(?:照片|相片|图片)|(?:没[有]?|未)?收藏|\b(?:(?:without|no) )?(?:photos?|pictures?)\b|\b(?:not )?favou?rites?\b/g,' ')
  text=text.replace(/\bhow (?:have i been feeling|did i feel|do i feel|was i feeling)\b/g,'mood')
    .replace(/下了?(?:几次|几天|多少次|多少天)(雨|雪)/g,'下$1').replace(/天气如何|天气怎么样/g,'天气').replace(/weather like\b/g,'weather')
    .replace(/心情(?:还好吗|好不好|怎么样|如何)/g,'心情')
  const mood=feelings.find(([,pattern])=>pattern.test(text))
  const weather=skies.find(([,pattern])=>pattern.test(text))
  if(mood)text=text.replace(mood[1],' ').replace(/ 时(?!候)/g,' ')
  if(weather)text=text.replace(weather[1],' ').replace(/ 时(?!候)/g,' ')
  const anyMood=/心情|情绪|\bmoods?\b/.test(text)
  const anyWeather=/天气|\bweather\b/.test(text)
  text=text.replace(/心情|情绪|天气|\b(?:moods?|weather)\b/g,' ')
  const {terms,checks}=keywords(text)
  const positions=new WeakMap()
  const result={matches:[],period,terms,mood:mood?.[0]||'',weather:weather?.[0]||'',intent,photo,favorite,positions}
  if(parsed.invalid||!(period||terms.length||checks.length||mood||weather||photo||favorite||anyMood||anyWeather))return result
  const stamps=[]
  if(mood||anyMood)stamps.push(['mood',mood,(mood?[mood]:feelings).map(([,p])=>evidence(p,'mood'))])
  if(weather||anyWeather)stamps.push(['weather',weather,(weather?[weather]:skies).map(([,p])=>evidence(p,'weather'))])
  const [start,end]=period.split('…'),datesList=period.split(', ')
  const matches=entries.filter(entry=>{
    if(!entry?.date||entry.deleted||entry.demo||entry.draftId||entry.draft||entry.id?.startsWith('demo-'))return false
    if(end?entry.date<start||entry.date>end:!datesList.some(value=>entry.date.startsWith(value)))return false
    if(photo&&!!(entry.photo||entry.photoCount)===noPhoto||favorite&&!!entry.favorite===noFavorite)return false
    if(!checks.length&&!stamps.length)return true
    const title=normalize(entry.title), body=normalize(entry.body), combined=title+'\n'+body
    const offsets=checks.map(check=>check(combined))
    if(offsets.includes(-1))return false
    for(const [key,wanted,patterns] of stamps){
      if(entry[key]&&wanted&&entry[key]!==wanted[0])return false
      const pos=patterns.map(pattern=>pattern(combined)).find(n=>n>=0)
      if(pos!==undefined)offsets.push(pos)
      else if(!entry[key])return false
    }
    const anchors={title:[],body:[]}
    for(const index of new Set(offsets)){
      if(index<title.length)anchors.title.push(originalOffset(entry.title,title,index))
      else anchors.body.push(originalOffset(entry.body,body,index-title.length-1))
    }
    positions.set(entry,anchors)
    return true
  })
  result.matches=matches.sort((a,b)=>b.date.localeCompare(a.date)||(b.updated||0)-(a.updated||0))
  return result
}
