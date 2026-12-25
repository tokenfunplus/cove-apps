export const allDays = [1, 2, 3, 4, 5, 6, 0];

export function localDate(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function stockFlags(med, date) {
  const flags = [];
  if (med.expiry) {
    const days = (Date.parse(med.expiry) - Date.parse(date)) / 86400000;
    if (days < 0) flags.push("expired");
    else if (days <= 30) flags.push("expiring");
  }
  if (med.stock === 0) flags.push("emptyStock");
  if (
    med.stock !== null &&
    med.threshold !== null &&
    med.stock <= (med.threshold ?? 5)
  )
    flags.push("lowStock");
  return flags;
}

export function dailyPlan(medicines, marks, date) {
  const weekday = new Date(date + "T12:00:00").getDay();
  const plan = [];
  for (const med of medicines) {
    if (
      !med.days.includes(weekday) ||
      (med.end && med.end < date) ||
      (med.start && med.start > date)
    )
      continue;
    for (const time of med.times) {
      plan.push({ med, time, taken: marks.has(med.id + "/" + time) });
    }
  }
  return plan.sort(
    (a, b) =>
      a.time.localeCompare(b.time) || a.med.name.localeCompare(b.med.name),
  );
}

export function filterMedicines(medicines, query) {
  const needle = query.trim().toLocaleLowerCase();
  return medicines.filter((m) =>
    [m.name, m.place, m.purpose || ""].some((v) =>
      v.toLocaleLowerCase().includes(needle),
    ),
  );
}

export function boundedItems(items) {
  const result = [];
  let bytes = 0;
  const encoder = new TextEncoder();
  for (const item of items) {
    const cost = encoder.encode(JSON.stringify(item)).length + 1;
    if (result.length === 100 || bytes + cost > 60000) break;
    result.push(item);
    bytes += cost;
  }
  return { items: result };
}
