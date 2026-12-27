import {themesJa,themesKo} from "./journeys.js"
import {themesZh} from "./stories.js"
import {chooseText,tr} from "./language.js"
import {localZone, pad, wall, schedule, progress, isoMinute, dateLabel} from "./clock.js"

export const missions = [
  ["Anniversary", "Our anniversary", "♥", 0, true, "Revisit the place it all began.", "What detail from that day do you still remember?", "Together, another orbit!"],
  ["Birthday", "Birthday wishes", "★", -32, true, "Write one wish to open next year.", "What would you like to carry into this year?", "One more trip around the Sun!"],
  ["Travel", "Our next escape", "✈", 157, false, "Pick the first stop after landing.", "Where are you headed, and who is coming?", "Bon voyage!"],
  ["Wedding", "The big day", "❦", -17, false, "Save a minute for a private toast.", "How did you meet?", "To the two of you!"],
  ["New home", "Moving day", "⌂", 38, false, "Choose a first meal in the new kitchen.", "What do you hope this place will feel like?", "Welcome home!"],
  ["Project", "Launch day", "✦", 190, false, "Make a list of the people to thank.", "What did it take to get here?", "Cleared for launch!"],
  ["Family", "Family reunion", "☀", 24, true, "Recreate an old photograph.", "Which tradition will you bring back?", "All crew aboard!"],
  ["Graduation", "Graduation day", "✧", 224, false, "Send a thank-you to an early believer.", "What surprised you most along the way?", "On to the next frontier!"],
  ["Friendship", "Friends forever", "∞", 87, true, "Bring back a joke only you two get.", "Which adventure deserves a sequel?", "Here’s to old friends!"],
  ["Firsts", "Our first date", "♡", -54, true, "Play a song from the day you met.", "What do you remember about the first five minutes?", "Back where it began!"],
  ["Milestone", "A fresh start", "◆", 124, false, "Take a picture of today’s view.", "What small step made the biggest difference?", "You made it!"],
  ["Holiday", "New Year’s Eve", "✴", 251, true, "Write down three things you want to keep.", "What will you leave behind?", "Let the festivities begin!"]
].map(([name, title, glyph, hue, yearly, idea, prompt, cheer], id) => ({
  id, glyph, hue, yearly, code:name,
  get name(){return chooseText(name,themesZh[id][0],themesJa[id][0],themesKo[id][0])},
  get title(){return chooseText(title,themesZh[id][1],themesJa[id][1],themesKo[id][1])},
  get idea(){return chooseText(idea,themesZh[id][2],themesJa[id][2],themesKo[id][2])},
  get prompt(){return chooseText(prompt,themesZh[id][3],themesJa[id][3],themesKo[id][3])},
  get cheer(){return chooseText(cheer,themesZh[id][4],themesJa[id][4],themesKo[id][4])}
}))

export function samples(now = Date.now()) {
  const zone = localZone()
  return [[0, 12 * 1440 + 526], [2, 2 * 1440 + 107], [1, 36 * 1440 + 743], [5, 45], [10, -100 * 1440 - 63]].map(([theme, minutes]) => {
    const {date,time} = wall(now + minutes*60000, zone)
    return {id: "sample-" + theme, title: missions[theme].title, theme, date, time, zone, yearly: missions[theme].yearly, sample: true, note: ""}
  })
}

export function cleanTitle(text) {
  return Array.from(String(text).replace(/[\x00-\x1f\x7f]/g," ").trim()).slice(0,80).join("")
}

const months = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"]
const iso = /(?<!\d)(\d{4})[-/.\u5e74년]\s*(\d{1,2})[-/.\u6708월]\s*(\d{1,2})[日일]?(?!\d)/u
const monthDate = /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th)?[\s,]+(\d{4})\b/i
const zonePattern = /\b(?:UTC|GMT|(?:[A-Za-z_+-]+\/){1,2}[A-Za-z_+\-\d]+)\b/
const namedClocks={"한국시간":"Asia/Seoul","한국표준시":"Asia/Seoul","서울시간":"Asia/Seoul","일본시간":"Asia/Tokyo","일본 표준시":"Asia/Tokyo","韓国標準時":"Asia/Seoul","日本時間":"Asia/Tokyo","日本標準時":"Asia/Tokyo","東京時間":"Asia/Tokyo","韓国時間":"Asia/Seoul","한국 시간":"Asia/Seoul","한국 표준시":"Asia/Seoul","서울 시간":"Asia/Seoul","일본 시간":"Asia/Tokyo","뉴욕 시간":"America/New_York","ニューヨーク時間":"America/New_York","北京时间":"Asia/Shanghai","上海时间":"Asia/Shanghai","东京时间":"Asia/Tokyo","香港时间":"Asia/Hong_Kong","纽约时间":"America/New_York","伦敦时间":"Europe/London","巴黎时间":"Europe/Paris","洛杉矶时间":"America/Los_Angeles","悉尼时间":"Australia/Sydney","新加坡时间":"Asia/Singapore"}
const timePattern = /(?:^|(?<!\d)|T)([01]?\d|2[0-3]):([0-5]\d)(?::\d{2})?\s*(am|pm)?(?:\s*(Z|[+-]\d\d:?\d\d))?(?!\d)/i

// Read the prefix before looking for a clock. Otherwise UTC+05:30 alone
// becomes a 05:30 event. Etc/GMT+5 is an IANA zone with the opposite sign.
const offsetPattern = /(?<![a-z_/])(?:UTC|GMT)\s*([+\-\u2212])\s*(\d+(?::\d*)?)(?![\d:-])/i
function readOffset(value) {
  const parts = value.match(/^([+\-\u2212])(\d{1,2})(?::?(\d{2}))?$/)
  if (!parts) return null
  const [, sign, hour, minute = "00"] = parts
  if (+minute > 59 || +hour > 14 || (+hour === 14 && +minute > 0)) return null
  return (sign === "+" ? "+" : "-") + pad(hour) + ":" + minute
}

export function readSuggestion(text, defaultZone = localZone()) {
  const source = text.trim().slice(0,12000)
    .replace(/\b(JST|KST)\b/g,zone=>zone==="JST"?" Asia/Tokyo ":" Asia/Seoul ")
    .replace(new RegExp(Object.keys(namedClocks).join("|"),"g"),name=>" "+namedClocks[name]+" ")
    .replace(/(?<!\d)([01]?\d|2[0-3])\s*(?:点|时|時|시)(?:\s*(半|반|[0-5]?\d)\s*[分분]?)?/g,(_,h,m)=>h+":"+pad(m==="半"||m==="반"?30:m||0))
    .replace(/(凌晨|上午|中午|下午|晚上|午前|午後|오전|오후)\s*(\d{1,2})[:：](\d{2})/g, (_,part,h,min)=>{
      const pm=part==="下午"||part==="晚上"||part==="中午"||part==="午後"||part==="오후"
      return " "+pad(+h>12?+h:+h%12+(pm?12:0))+":"+min
    })
    .replace(/(\d)：(\d\d)/g,"$1:$2")
  const prefix = source.match(offsetPattern)
  const line = prefix ? source.replace(offsetPattern," ").replace(/\(\s*\)/g," ") : source
  const hit = line.match(iso) || line.match(monthDate)
  const theme = missions.find(m => line.toLowerCase().includes(m.code.toLowerCase()) || [themesZh,themesJa,themesKo].some(labels=>line.includes(labels[m.id][0])))?.id ?? 10
  let date = ""
  if (hit) {
    const [, a, b, c] = hit
    date = /^\d+$/.test(a) ? a + "-" + pad(b) + "-" + pad(c) :
      c + "-" + pad(months.indexOf(a.slice(0,3).toLowerCase())+1) + "-" + pad(b)
  }
  const t = line.match(timePattern)
  let time = ""
  if (t) {
    let hour = +t[1]
    if (t[3]) hour = hour % 12 + (t[3].toLowerCase() === "pm" ? 12 : 0)
    time = pad(hour) + ":" + t[2]
  }
  const namedZone = line.match(zonePattern)?.[0]
  const offset = prefix ? readOffset(prefix[1] + prefix[2]) :
    t?.[4]?.toUpperCase() === "Z" ? "Z" : t?.[4] && readOffset(t[4])
  let zone = namedZone || (offset ? "UTC" : defaultZone)
  // Short zone names can map to multiple regions. Ask for review.
  let unknownZone = /\b(?:[ECMP][SD]T|[ECPM]T|IST|BST|CET|CEST|JST|HKT|SGT|AEST|AEDT)\b/.test(line) && !offset && !namedZone
  if (offset === null || (prefix && (t?.[4] || !time || !date || offsetPattern.test(line)))) unknownZone = true
  try { wall(0, zone) } catch { zone = defaultZone; unknownZone = true }
  if (offset && date && time && !unknownZone) {
    const instant = Date.parse(date + "T" + time + offset)
    if (Number.isFinite(instant)) ({date, time} = wall(instant, zone))
    else unknownZone = true
  }
  const name = line.replace(hit?.[0] || "", " ").replace(t?.[0] || "", " ")
    .replace(zonePattern, " ").replace(/每年(?:重复)?|毎年(?:繰り返し)?|매년(?:\s*반복)?/g," ").replace(/\b(annually|every year|yearly|on|at|in|for)\b/gi," ")
    .replace(/^[\s#>*:–—-]*(?:create (?:a )?countdown |count down )?/i,"")
    .replace(/^[\s:,.·|–—-]+|[\s:,.·|–—-]+$/g, "").replace(/\s+/g, " ")
  return {title: cleanTitle(name), theme, date, time, zone, unknownZone, yearly:/每年|毎年|매년|\b(yearly|every year|annually)\b/i.test(line), note:""}
}

export function suggestions(text) {
  if (typeof text !== "string") return []
  const lines = text.slice(0,12000).split(/\r?\n/).filter(line => iso.test(line) || monthDate.test(line))
  return (lines.length ? lines : [text]).slice(0,32).map(source => ({...readSuggestion(source), source}))
}

export function sharedRecord(m, now = Date.now()) {
  const {target} = schedule(m, now)
  const {label} = progress(target, now)
  return {
    label: m.title, detail: label + "\n" + dateLabel(target) + " · " + m.zone,
    content: [
      m.title,
      "Target " + target.date + " " + target.time + " " + m.zone + " (" + isoMinute(target.ms) + ")",
      (m.yearly ? "Yearly from " : "Once on ") + m.date + " " + m.time + (m.later ? " (later offset)" : ""),
      "Theme " + missions[m.theme].code,
      label + " as of " + isoMinute(Math.floor(now/1000)*1000)
    ].join("\n")
  }
}

export function readRecord(item) {
  if (typeof item?.content !== "string" || item.content.length > 1500) return null
  const [title, dateLine, repeatLine, themeLine, status] = item.content.split("\n")
  const target = /^Target (\d{4}-\d\d-\d\d) (\d\d:\d\d) ([\w+/-]+) \(([^)]+)\)$/.exec(dateLine)
  const first = /^(Yearly from|Once on) (\d{4}-\d\d-\d\d) (\d\d:\d\d)( \(later offset\))?$/.exec(repeatLine)
  const theme = missions.find(m => "Theme " + m.code === themeLine)
  const at = Date.parse(status?.split(" as of ").at(1))
  if (!title || !first || !target || !theme || !Number.isFinite(at)) return null
  const m = {title:cleanTitle(title), theme:theme.id, date:first[2], time:first[3], zone:target[3], yearly:first[1]==="Yearly from", later:!!first[4], note:""}
  try {
    const check = schedule(m, at).target
    if (check.date !== target[1] || check.time !== target[2] || isoMinute(check.ms) !== target[4]) return null
    return {mission:m, at, target:check}
  } catch { return null }
}

function foldLine(line) {
  let count = 0, result = ""
  const utf8 = new TextEncoder()
  for (const char of line) {
    const bytes = utf8.encode(char).length
    if (count + bytes > 75) { result += "\r\n "; count = 1 }
    count += bytes
    result += char
  }
  return result
}

export function calendar(m, target, now = Date.now()) {
  const stamp = ms => isoMinute(Math.floor(ms/1000)*1000).replace(/[-:]/g,"")
  const escape = s => s.replace(/\\/g,"\\\\").replace(/\r\n|\r|\n/g,"\\n").replace(/[,;]/g,"\\$&")
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Cove//Liftoff//EN", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT", "UID:" + m.id + "-" + target.date + "@liftoff.local",
    "DTSTAMP:" + stamp(now), "DTSTART:" + stamp(target.ms), "DURATION:PT1H",
    "SUMMARY:" + escape(m.title), "DESCRIPTION:" + escape(dateLabel(target) + " · " + m.zone + (m.yearly ? tr(" · Single anniversary occurrence") : "")),
    "TRANSP:TRANSPARENT", "END:VEVENT","END:VCALENDAR",""
  ].map(foldLine).join("\r\n")
}
