import {tr,zh,locale} from "./language.js"
const MINUTE = 60000
const DAY = 86400000
export const pad = n => String(n).padStart(2, "0")
export const localZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"

const formatters = new Map()
function clock(zone) {
  if (!formatters.has(zone)) {
    const f = new Intl.DateTimeFormat("en-CA", {
      timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit",
      hourCycle: "h23", hour: "2-digit", minute: "2-digit", second: "2-digit"
    })
    if (formatters.size >= 64) formatters.clear()
    formatters.set(zone, f)
  }
  return formatters.get(zone)
}

export function wall(ms, zone) {
  const v = {}
  for (const { type, value } of clock(zone).formatToParts(ms)) v[type] = value
  return {date: v.year + "-" + v.month + "-" + v.day, time: v.hour + ":" + v.minute, second: v.second}
}
function asUTC(date, time, second = "00") {
  return Date.parse(date + "T" + time + ":" + second + "Z")
}
function valid(date, time) {
  if (!/^\d{4}-\d\d-\d\d$/.test(date) || !/^\d\d:\d\d$/.test(time)) return false
  const n = asUTC(date, time)
  return Number.isFinite(n) && date >= "1000-01-01" && new Date(n).toISOString().slice(0, 16) === date + "T" + time
}

// Try the offsets on either side of a transition. Match the wall clock again
// to distinguish missing local times from times that occur twice.
export function resolve(date, time, zone) {
  if (!valid(date, time)) throw new Error(tr("Enter a real date and time between years 1000 and 9999."))
  const t = asUTC(date, time)
  const offsets = new Set()
  for (const d of [-2, 0, 2]) {
    const sample = t + d * DAY
    const p = wall(sample, zone)
    offsets.add(asUTC(p.date.padStart(10, "0"), p.time, p.second) - sample)
  }
  const guesses = Array.from(offsets, offset => t - offset).sort((a, b) => a - b)
  const matches = guesses.filter(n => {
    const p = wall(n, zone)
    return p.date === date && p.time === time && p.second === "00"
  })
  return {matches, forward: guesses.at(-1)}
}

function occurrence(m, date, initial) {
  const {matches, forward} = resolve(date, m.time, m.zone)
  if (initial && !matches.length) {
    const p = wall(forward, m.zone)
    throw new Error(tr("Clocks skip that time in this zone. Try ") + p.date + (locale==="en"?" at ":" ") + p.time + (zh||locale==="ja"?"。":"."))
  }
  const ms = (m.later ? matches.at(-1) : matches[0]) ?? forward
  return { ms, ...wall(ms, m.zone), shifted: !matches.length }
}

export function schedule(m, now = Date.now()) {
  const first = occurrence(m, m.date, true)
  let target = first
  if (m.yearly && now >= first.ms + MINUTE) {
    let year = Math.max(+m.date.slice(0, 4), +wall(now, m.zone).date.slice(0, 4))
    for (; year <= 9999; year++) {
      let date = year + m.date.slice(4)
      if (date.endsWith("02-29") && !valid(date, m.time)) date = year + "-02-28"
      target = occurrence(m, date, false)
      if (target.ms + MINUTE > now) break
    }
  }
  return {first, target}
}

export function progress(target, now = Date.now(), mode = 0) {
  const delta = target.ms - now
  const state = delta > 0 ? "upcoming" : delta > -MINUTE ? "due" : "past"
  const sec = delta > 0 ? Math.ceil(delta / 1000) : Math.floor(-delta / 1000)
  const hrs = Math.floor(sec / 3600), min = Math.floor(sec / 60) % 60
  const days = Math.floor(hrs / 24)
  const duration = [days && days + "d", hrs % 24 && (hrs % 24) + "h", min && min + "m", !hrs && (sec % 60) + "s"].filter(Boolean).join(" ")
  const suffix={d:tr("DAYS"),h:tr("HRS"),m:tr("MIN"),s:tr("SEC")}
  const span=duration.replace(/[dhms]/g,key=>suffix[key])
  const label = state === "due" ? tr("Liftoff!") :
    locale==="ja" ? (state==="past"?"経過 ":"あと ")+span :
    locale==="ko" ? (state==="past"?"경과 ":"남은 시간 ")+span :
    zh ? (state==="past"?"已过 ":"还剩 ")+span : state === "past" ? duration + " ago" : duration + " to go"
  let values = [days, hrs % 24, min], units = [tr("DAYS"), tr("HRS"), tr("MIN")]
  if (mode === 1 || hrs === 0) {
    values = [hrs, min, sec % 60]
    units = [tr("HRS"), tr("MIN"),tr("SEC")]
  }
  if (mode === 2) {
    values = target.date.split("-")
    units = [tr("YEAR"), tr("MON"), tr("DAY")]
  }
  return {state, values: values.map(pad), units, label}
}

export function dateLabel(target) {
  return new Intl.DateTimeFormat(locale==="en"?"en-US":locale, {month:"short", day:"numeric", year:"numeric", timeZone:"UTC"})
    .format(asUTC(target.date,"12:00")) + " · " + target.time
}

export function offsetLabel(ms, zone) {
  const {date, time, second} = wall(ms, zone)
  const diff = (asUTC(date, time, second) - ms) / MINUTE
  const a = Math.round(Math.abs(diff))
  return "UTC" + (diff < 0 ? "−" : "+") + pad(Math.floor(a / 60)) + ":" + pad(Math.floor(a % 60))
}

export function shiftDay(date, days) {
  return new Date(asUTC(date, "12:00") + days * DAY).toISOString().slice(0, 10)
}

export function isoMinute(ms) {
  return new Date(ms).toISOString().replace(".000Z", "Z")
}
