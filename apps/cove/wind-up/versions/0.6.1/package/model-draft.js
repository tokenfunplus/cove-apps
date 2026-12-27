// Run only on a fresh model response. Edits, Chat handoffs and imported
// text stay verbatim. Recognition is deliberately separate from validation.
import {themeId,themeName} from './playtext.js';

const act=/^(?:(?:act|scene|round|part)\s*(?:[0-9]{1,2}|[ivx]+|one|two|three)\b|(?:第|제)?\s*[一二三四五六七八九十\d]+\s*[幕场轮막장])\s*[:：.、—–-]?\s*/iu;
const list=/^(?:\d{1,2}[.)、]\s*|[-•+*]\s+)(?:\[[xX ]\]\s*)?/u;
const duration=/(?:[（(]\s*)?(\d{1,3})\s*(?:minutes?\b|mins?\b\.?|m\b|分钟|分|분)\s*[）)]?/iu;
const timeField=/^(?:duration|time|minutes?|时长|时间|分钟数|所要時間|分数|소요 시간|시간|분)\s*[:：]\s*/iu;
const themeField=/^(?:theme|category|主题|类别|テーマ|주제)\s*[:：]\s*/iu;
const titleField=/^(?:title|name|标题|名称|題名|タイトル|제목)\s*[:：]\s*/iu;
const directions=/^(?:activity|actions?|instructions?|task|how to play|description|play|操作说明|活动|玩法|任务|动作|说明|手順|説明|遊び方|설명|방법|활동)\s*[:：]\s*/iu;
const unwrap=s=>s.trim().replace(/^(?:"(.*)"|“(.*)”|「(.*)」)$/u,'$1$2$3');
const strip=s=>s.replace(/^(?:>\s*)+/,'').replace(/^#{1,6}\s*/,'').replace(/\*\*|__|\x60/g,'').replace(list,'').trim();
const cells=s=>s.replace(/^\|\s*/,'').replace(/\s*\|$/,'').split('|').map(s=>unwrap(s.trim().replace(/^\*([^*]+)\*$/,'$1')));
const divider=s=>/^[:\-|\s]+$/.test(s) || /^(?:minutes?|time|duration|分钟数?|时长|分数|所要時間|시간|분)\s*\|/iu.test(s.replace(/^\|\s*/,''));
const rowStart=s=>/^\|?\s*\d+(?:\s*(?:minutes?|mins?\.?|m|分钟|分|분))?\s*\|/iu.test(s);

function readGroup([first,...rest]) {
  const header=first.replace(act,'').replace(titleField,'');
  let minutes;
  const instructions=[];
  let title,theme;
  if (rowStart(header)) {
    const fields=cells(header);
    if (fields.length!==4 && !(fields.length===3 && rest.length)) return;
    minutes=fields[0].match(duration)?.[1] ?? fields[0];
    [,theme,title]=fields;
    if (fields[3]) instructions.push(fields[3]);
  } else {
    // A scene name and a separate activity title often flank the theme.
    minutes=header.match(duration)?.[1];
    const fields=cells(header.replace(duration,' ').trim());
    const i=fields.findIndex(v=>themeId(v)>=0);
    if (i>=0 && fields.length>1) {
      [theme]=fields.splice(i,1);
      if (i===0 && fields.length===2) instructions.push(fields.pop());
    }
    if (fields.length>2 || (fields.length>1 && !theme)) return;
    title=fields.filter(Boolean).join(' · ');
    const inline=title.match(/^(.+?)(?:[:：]\s*|\s+[—–-]\s+)(.+)$/u);
    if (inline && !rest.length) {
      title=inline[1];
      instructions.push(inline[2]);
    }
  }
  for (const line of rest) {
    if (timeField.test(line)) minutes=line.match(duration)?.[1] ?? line.replace(timeField,'');
    else if (themeField.test(line)) theme=line.replace(themeField,'');
    else if (titleField.test(line)) title=line.replace(titleField,'');
    else instructions.push(line.replace(directions,''));
  }
  const tip=instructions.join(' ').trim();
  if ((!title && !tip) || (theme!==undefined && themeId(theme)<0)) return;
  if (minutes!==undefined && !/^[1-9]\d{0,2}$/.test(minutes)) return;
  return {title,tip,theme,minutes:Number(minutes)||0};
}

export function arrangeDraft(text,prefs) {
  const raw={text};
  if (text.length>12000) return raw;
  const lines=text.replaceAll('｜','|').split(/\r?\n/).map(s=>s.trim())
    .filter(s=>s && !/^(?:\x60{3}|~~~)/.test(s))
    .map(s=>({s:strip(s),bullet:list.test(s),heading:s.match(/^#{1,6}(?=\s)/)?.[0].length || (/^\*\*.+\*\*$/.test(s)?7:0)}))
    .filter(({s})=>s && !divider(s));
  const explicit=lines.some(({s})=>act.test(s));
  const rows=lines.some(({s})=>rowStart(s.replace(act,'')));
  const numbered=lines.some(({s,bullet})=>bullet && !timeField.test(s) && !themeField.test(s) && !directions.test(s));
  const headings=lines.filter(line=>line.heading);
  const level=headings[0]?.heading;
  const omitCover=headings.length>1 && level<headings[1].heading;
  if (!rows && !explicit && !numbered && headings.length<2) {
    if (headings.length===1 && headings[0]===lines[0] && lines.length>2) {
      return {text:lines.slice(1).map(line=>line.s).join('\n'),original:text};
    }
    return raw;
  }
  const groups=[];
  for (const {s,bullet,heading} of lines) {
    const start=explicit ? act.test(s) : rows ? rowStart(s) : numbered ?
      bullet && ![timeField,themeField,directions,titleField].some(re=>re.test(s)) : heading && (!omitCover || heading>level);
    if (start) groups.push([s]);
    else if (groups.length) groups.at(-1).push(s);
  }
  if (!groups.length || groups.length>12) return raw;
  const acts=groups.map(readGroup);
  if (acts.includes(undefined)) return raw;
  const given=acts.reduce((n,a)=>n+a.minutes,0);
  const missing=acts.filter(a=>!a.minutes).length;
  // For free-form scenes, fit suggested times to the selected total. Never
  // change a structured four-column budget or anything the player has typed.
  const resize=!rows && given+missing>prefs.minutes && acts.length<=prefs.minutes;
  let left=prefs.minutes-(resize?0:given);
  let count=resize?acts.length:missing;
  const result=acts.map(({title,theme,tip,minutes},i)=>{
    if (!tip || !title) return title || tip;
    if (!minutes || resize) {
      minutes=Math.max(1,Math.ceil(left/count--));
      left-=minutes;
    }
    const name=theme || themeName(prefs.theme==='any'?[2,1,5][i%3]:Number(prefs.theme));
    return [minutes,name,title,tip].join(' | ');
  }).join('\n');
  if (result===text || result.length>12000) return raw;
  return {text:result,original:text,resize};
}
