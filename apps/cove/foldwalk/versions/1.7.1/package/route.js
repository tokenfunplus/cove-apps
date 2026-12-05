import { tr, t } from "./i18n.js";
export const limit = 10;
export function minutes(clock) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(clock))
    throw Error(t("请填写有效的时间。"));
  return Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
}
export function clock(value) {
  const n = value % 1440;
  return (
    (value >= 1440 ? tr("+1d ", "次日 ") : "") +
    [Math.floor(n / 60), n % 60]
      .map((x) => String(x).padStart(2, "0"))
      .join(":")
  );
}
export function schedule(route) {
  let cursor = minutes(route.start);
  return route.stops.map((stop, index) => {
    const arrive = cursor + (index ? stop.walk : 0);
    const fixed = stop.at ? minutes(stop.at) : null;
    const begin = Math.max(arrive, fixed ?? 0);
    cursor = begin + stop.stay;
    return {
      ...stop,
      arrive,
      begin,
      end: cursor,
      late: fixed === null ? 0 : Math.max(0, arrive - fixed),
      wait: begin - arrive,
    };
  });
}
// Walking minutes belong to a pair of stops, even when the walk is reversed.
// Old folios acquire local stop keys the first time their order changes.
export function changeStopOrder(route, index, destination) {
  let nextKey = Math.max(0, ...route.stops.map((s) => s.key ?? 0)) + 1;
  const stops = route.stops.map((stop) => ({
    ...stop,
    key: stop.key ?? nextKey++,
  }));
  const pair = (a, b) =>
    [Math.min(a.key, b.key), Math.max(a.key, b.key)].join("-");
  const legs = { ...route.legs };
  for (let i = 1; i < stops.length; i++)
    legs[pair(stops[i - 1], stops[i])] = stops[i].walk;
  const [moved] = stops.splice(index, 1);
  if (destination !== null) stops.splice(destination, 0, moved);
  const keys = new Set(stops.map((s) => s.key));
  for (const key of Object.keys(legs))
    if (!key.split("-").every((n) => keys.has(Number(n)))) delete legs[key];
  const missing = [];
  stops.forEach((stop, i) => {
    const value = i ? legs[pair(stops[i - 1], stop)] : 0;
    stop.walk =
      Number.isInteger(value) && value >= 0 && value <= 180 ? value : null;
    if (stop.walk === null) missing.push(i);
  });
  return { route: { ...route, stops, legs }, missing };
}

export function routeDuration(route) {
  const rows = schedule(route);
  return {
    total: rows.length ? rows.at(-1).end - minutes(route.start) : 0,
    walk: rows.slice(1).reduce((sum, r) => sum + r.walk, 0),
  };
}
export function durationLabel(minutes) {
  if (minutes < 60) return tr(minutes + " min", minutes + " 分钟");
  const h = Math.floor(minutes / 60),
    m = minutes % 60;
  return tr(
    h + " h" + (m ? " " + m + " min" : ""),
    h + " 小时" + (m ? " " + m + " 分钟" : ""),
  );
}
export function emptyStop() {
  return { name: "", stay: 30, walk: 10, at: "", note: "", rain: "" };
}
export function checked(route) {
  const field = (value, max, required = false) =>
    typeof value === "string" &&
    value.length <= max &&
    (!required || value.trim().length > 0) &&
    !/[\r\n]/.test(value);
  if (!field(route.title, 36, true) || !field(route.city, 24, true))
    throw Error(t("请填写城市和手册名称。"));
  minutes(route.start);
  if (!Array.isArray(route.stops) || route.stops.length > limit)
    throw Error(t("每本半日手册最多安排十站。"));
  for (const stop of route.stops) {
    if (
      !field(stop.name, 36, true) ||
      !field(stop.note, 100) ||
      !field(stop.rain, 70)
    )
      throw Error(t("请补全站名并检查文字长度。"));
    if (
      ![stop.stay, stop.walk].every(Number.isInteger) ||
      stop.stay < 1 ||
      stop.stay > 240 ||
      stop.walk < 0 ||
      stop.walk > 180
    )
      throw Error(t("停留可设为 1–240 分钟，步行可设为 0–180 分钟。"));
    if (stop.at) minutes(stop.at);
  }
  const rows = schedule(route);
  if (rows.length && rows.at(-1).end - minutes(route.start) > 720)
    throw Error(t("半日折页最多可安排 12 小时，请调整停留或预约时间。"));
  return route;
}
export function ticketDraft(text) {
  const lines = text
    .split(/[\r\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const timed = lines.find(
    (s) =>
      /入场|预约时间|入馆|開始|entry|admission/i.test(s) && /\d[:：]\d/.test(s),
  );
  const time = (timed || lines.join(" ")).match(
    /(?:^|\D)([01]?\d|2[0-3])[:：]([0-5]\d)(?!\d)/,
  );
  const venue = lines.find((s) =>
    /^(场馆|地点|场地|venue|location)\s*[:：]/i.test(s),
  );
  return {
    at: time ? time[1].padStart(2, "0") + ":" + time[2] : "",
    name: venue?.replace(/^[^:：]+[:：]\s*/, "").slice(0, 36) || "",
  };
}
export function stopItems(route, printedTitle) {
  return schedule(route).map((s, i) => ({
    label: String(i + 1).padStart(2, "0") + " · " + s.name,
    detail: route.title,
    content: [
      route.city,
      clock(s.begin) + " · " + s.name,
      tr(s.stay + " min here", "停留 " + s.stay + " 分钟") +
        (s.at ? tr(" · Booked ", " · 预约 ") + s.at : "") +
        (s.late
          ? tr(" · " + s.late + " min late", " · 晚到 " + s.late + " 分钟")
          : ""),
      s.note && tr("Note: ", "笔记：") + s.note,
      s.rain && tr("Rain: ", "雨备：") + s.rain,
      printedTitle &&
        printedTitle !== route.title &&
        tr("Atlas edition: ", "图集原版：") + printedTitle,
    ]
      .filter(Boolean)
      .join("\n"),
  }));
}
