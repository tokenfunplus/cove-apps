import {
  boundedItems,
  dailyPlan,
  filterMedicines,
  stockFlags,
} from "./model.js";
import { t } from "./i18n.js";

export function reviewItems(data, lang, query = null) {
  const { medicines, marks, date } = data;
  const entries = [];
  const pack = (kind, med, extra = {}) => {
    const record = {
      kind,
      date,
      lang,
      name: med.name,
      icon: med.icon,
      unit: med.unit,
      ...(kind === "dose"
        ? {
            person: data.profile.name || t("self", lang),
            avatar: data.profile.avatar,
          }
        : {}),
      location: med.place || t("defaultPlace", lang),
      stock: med.stock,
      expiry: med.expiry,
      flags: stockFlags(med, data.expiryDay),
      ...extra,
    };
    const label = kind === "dose" ? `${extra.time} · ${med.name}` : med.name;
    const detail =
      kind === "dose"
        ? `${record.person} · ${extra.directions} · ${t(extra.taken ? "taken" : "pending", lang)}`
        : [t("inventoryLabel", lang), med.place].filter(Boolean).join(" · ");
    return { label, detail, content: JSON.stringify(record) };
  };
  if (query === null) {
    for (const { med, time, taken } of dailyPlan(medicines, marks, date)) {
      entries.push(pack("dose", med, { time, directions: med.dose, taken }));
    }
    if (!entries.length)
      entries.push({
        label: t("noPlan", lang),
        detail: date,
        content: JSON.stringify({
          kind: "empty",
          person: data.profile.name || t("self", lang),
          avatar: data.profile.avatar,
          date,
          lang,
          text: t("shareEmpty", lang),
        }),
      });
  }
  for (const med of query === null
    ? medicines
    : filterMedicines(
        medicines.map((m) =>
          m.place ? m : { ...m, place: t("defaultPlace", lang) },
        ),
        query,
      )) {
    entries.push(pack("inventory", med));
  }
  return boundedItems(entries);
}
