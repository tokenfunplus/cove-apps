import { html } from "./ui.js";
import { t } from "./i18n.js";
export const icons = [
  "pill",
  "bottle",
  "bandage",
  "box",
  "thermometer",
  "syringe",
  "stethoscope",
  "test-tube",
];
export const avatars = [
  "young-3",
  ...Object.entries({
    baby: 2,
    child: 4,
    teen: 2,
    young: 4,
    adult: 4,
    senior: 4,
  })
    .flatMap(([group, n]) =>
      Array.from({ length: n }, (_, i) => group + "-" + (i + 1)),
    )
    .filter((k) => k !== "young-3"),
];
export function picture(key, family = false) {
  const choices = family ? avatars : icons;
  return `<img class="art ${family ? "cat" : "item-art"}" src="art/${choices.includes(key) ? key : choices[0]}.webp" alt="" decoding="async">`;
}
export function chooser(family, selected, lang) {
  const choices = family ? avatars : icons;
  return `<fieldset class="choice-field"><legend>${t(family ? "portrait" : "artwork", lang)}</legend><div class="choices ${family ? "portraits" : ""}">${choices
    .map((key) => {
      const [group, n] = key.split("-");
      const label = family ? t(group, lang) + " " + n : t(key, lang);
      return `<label title="${html(label)}"><input type="radio" name="${family ? "avatar" : "icon"}" value="${key}" ${key === (selected || choices[0]) ? "checked" : ""} aria-label="${html(label)}"><span>${picture(key, family)}</span></label>`;
    })
    .join("")}</div></fieldset>`;
}
