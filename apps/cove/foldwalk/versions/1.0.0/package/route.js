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
export function example() {
  return {
    title: "沿苏州河走到外滩",
    city: "上海",
    edition: "suzhou",
    start: "13:00",
    stops: [
      {
        name: "上海邮政博物馆",
        stay: 40,
        walk: 0,
        at: "",
        note: "从河边看钟楼，沿北岸向桥走。",
        rain: "留在室内看邮政文物",
      },
      {
        name: "乍浦路桥",
        stay: 35,
        walk: 12,
        at: "",
        note: "在桥中央停一会儿，把河湾和天际线收进同一幅画。",
        rain: "到桥边咖啡馆看河景",
      },
      {
        name: "外白渡桥",
        stay: 25,
        walk: 8,
        at: "",
        note: "顺着钢桁架的方向，望向江口。",
        rain: "",
      },
      {
        name: "外滩建筑展",
        stay: 50,
        walk: 15,
        at: "15:30",
        note: "示例预约，实际入场时间以票面为准。",
        rain: "",
      },
    ],
  };
}
const sites = [
  ["沿苏州河走到外滩", "Suzhou Creek to the Bund"],
  ["上海", "Shanghai"],
  ["上海邮政博物馆", "Shanghai Postal Museum"],
  [
    "从河边看钟楼，沿北岸向桥走。",
    "Find the clock tower above the river, then follow the north bank.",
  ],
  ["留在室内看邮政文物", "Postal history galleries"],
  ["乍浦路桥", "Zhapu Road Bridge"],
  [
    "在桥中央停一会儿，把河湾和天际线收进同一幅画。",
    "Pause midspan to frame the curve of the creek against the skyline.",
  ],
  ["到桥边咖啡馆看河景", "Riverside café"],
  ["外白渡桥", "Garden Bridge"],
  [
    "顺着钢桁架的方向，望向江口。",
    "Look through the steel trusses toward the mouth of the creek.",
  ],
  ["外滩建筑展", "Bund Architecture Exhibit"],
  [
    "示例预约，实际入场时间以票面为准。",
    "Illustrative booking. Check your actual ticket for entry time.",
  ],
];
export function localExample() {
  const route = example();
  const text = (value) => {
    const pair = sites.find(([z]) => z === value);
    return pair ? tr(pair[1], pair[0]) : value;
  };
  route.title = text(route.title);
  route.city = text(route.city);
  route.stops = route.stops.map((stop) => ({
    ...stop,
    name: text(stop.name),
    note: text(stop.note),
    rain: text(stop.rain),
  }));
  return route;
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
export function stopItems(route) {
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
    ]
      .filter(Boolean)
      .join("\n"),
  }));
}
