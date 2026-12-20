import {illustrations, kinds, interval, language, t} from './language.js'
import {date, isoDate, parseDate, next, today} from './watering.js'

const labels={
  en:['Plant','Illustration','As of','Watering interval','Next watering','Recent waterings'],
  'zh-CN':['植物','插画','记录日期','浇水间隔','下次浇水','最近浇水']
}
const divider=' · '

function scheduleText(row,asOf,due) {
  const recent=row.dates.length?row.dates.map(isoDate).join(t(', ','、')):t('None yet','暂无记录')
  const values=[
    row.name,kinds()[row.kind],isoDate(asOf),
    row.days+t(row.days===1?' day':' days',' 天'),isoDate(due),recent
  ]
  return labels[language].map((label,i)=>label+divider+values[i]).join('\n')
}

// Strip only the known prefix. Plant nicknames can contain any punctuation.
function parseLines(text) {
  const lines=text.split(/\r?\n/)
  const locale=Object.keys(labels).find(key=>lines[0].startsWith(labels[key][0]+divider))
  if(!locale||lines.length!==labels[locale].length)return null
  const values=[]
  for(const [index,label] of labels[locale].entries()){
    const prefix=label+divider
    if(!lines[index].startsWith(prefix))return null
    values.push(lines[index].slice(prefix.length))
  }
  const [plant,art,asOf,spacing,nextWatering,recent]=values
  const zh=locale==='zh-CN'
  const days=spacing.match(zh?/^(\d{1,3}) 天$/:/^(\d{1,3}) days?$/)
  if(!days)return null
  return {
    plant,asOf,nextWatering,language:locale,
    illustration:illustrations[kinds(locale).indexOf(art)],
    intervalDays:Number(days[1]),
    recentWaterings:recent===(zh?'暂无记录':'None yet')?[]:recent.split(zh?'、':', ')
  }
}

export function scheduleItems(rows,asOf=today()){
  const items=[]
  const bytes=new TextEncoder()
  for(const row of rows.slice(0,100)){
    const due=next(row)
    const item={
      label:row.name,
      detail:t('Next ','下次 ')+date(due,true)+' · '+interval(row.days),
      content:scheduleText(row,asOf,due)
    }
    if(bytes.encode(JSON.stringify({items:[...items,item]})).length>60*1024)break
    items.push(item)
  }
  return items.length?{items}:{text:t('No plants yet. Add a plant in Sprout to share its schedule.','还没有植物。先在 Sprout 添加植物，再分享浇水计划。')}
}

export function readSnapshot(item) {
  if(typeof item?.content!=='string'||item.content.length>4096)return null
  try{
    const data=item.content.trimStart().startsWith('{')?JSON.parse(item.content):parseLines(item.content)
    if(!data)return null
    const kind=illustrations.indexOf(data.illustration)
    const validDate=value=>typeof value==='string'&&parseDate(value)!==null
    if(kind<0||typeof data.plant!=='string'||!data.plant.trim()||data.plant.length>32||
        !Number.isInteger(data.intervalDays)||data.intervalDays<1||data.intervalDays>365||
        !validDate(data.nextWatering)||!validDate(data.asOf)||!Array.isArray(data.recentWaterings)||
        data.recentWaterings.length>7||!data.recentWaterings.every(validDate))return null
    return {
      name:data.plant,kind,days:data.intervalDays,language:data.language,
      asOf:parseDate(data.asOf),due:parseDate(data.nextWatering),dates:data.recentWaterings.map(parseDate)
    }
  }catch{return null}
}

export function draftText(p) {
  const recent=p.dates.length?p.dates.map(isoDate).join(t(', ','、')):t('None yet','暂无记录')
  return [
    p.name+' · Sprout · '+isoDate(p.asOf),
    interval(p.days)+' · '+t('Next watering ','下次浇水 ')+isoDate(p.due),
    t('Recent waterings — ','最近浇水 ')+recent
  ].join('\n')
}
