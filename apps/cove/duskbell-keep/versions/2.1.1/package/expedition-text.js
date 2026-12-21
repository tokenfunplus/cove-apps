import en from "./watch-en.js";
import ja from "./watch-ja.js";
import zh from "./watch-zh-CN.js";
import es from "./watch-es.js";
import ko from "./watch-ko.js";
import ru from "./watch-ru.js";

export const guides = { en, ja, "zh-CN": zh, es, ko, ru };

export function soldier(guide, name) {
  const [first, suffix] = name.split(" ");
  return [guide.soldiers[en.soldiers.indexOf(first)] ?? first, suffix].filter(Boolean).join(" ");
}

export function watchReport(meeting, guide, t) {
  if (!meeting) return "";
  const { castle, kills, fallen, last, kind, result } = meeting;
  return [
    guide.SITES[castle].name,
    t("slain", { n: kills }),
    fallen ? t("lostTroops", { n: fallen, name: soldier(guide, last) }) : t("allBack"),
    result ? t(result, { name: guide.PEOPLE[kind][0] }) : "",
  ]
    .filter(Boolean)
    .join(" · ");
}
