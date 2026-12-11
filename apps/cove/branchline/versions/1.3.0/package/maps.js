export const MAX_TEXT = 12000;
const examples = {
  en: [
    "How seeds travel",
    "A passage on seed dispersal",
    [
      [
        "On the wind",
        [
          "Winged seeds",
          "A maple seed spins as it falls, giving the wind more time to carry it.",
        ],
        [
          "Silk parachutes",
          "A dandelion seed hangs beneath a tuft of fine hairs that catches the breeze.",
        ],
      ],
      [
        "By water",
        [
          "Buoyant husks",
          "A coconut’s fibrous husk holds air, helping the seed float.",
        ],
        [
          "River currents",
          "A stream can carry fallen seeds downstream and leave them on a muddy bank.",
        ],
      ],
      [
        "With animals",
        [
          "Hooked burrs",
          "The tiny hooks of a burr catch on fur until movement brushes the burr loose.",
        ],
        [
          "Buried stores",
          "A squirrel may leave a buried acorn behind, giving it a place to sprout.",
        ],
      ],
    ],
  ],
  zh: [
    "种子如何远行",
    "一段关于种子传播的文字",
    [
      [
        "借风飞行",
        ["带翅的种子", "枫树的种子在下落时旋转，让风有更长的时间把它带走。"],
        ["绒毛降落伞", "蒲公英的种子悬在一簇细绒毛下，微风就能托起它。"],
      ],
      [
        "随水漂流",
        ["浮在水面的果壳", "椰子的纤维外壳里藏着空气，能帮助种子浮在水面上。"],
        ["顺流而下", "溪流会把落水的种子带向下游，再把它们留在泥泞的河岸上。"],
      ],
      [
        "搭乘动物",
        ["带钩的刺果", "刺果上的小钩子挂住动物皮毛，直到动物活动时把它蹭落。"],
        ["埋藏的贮粮", "松鼠有时会忘记埋过的橡子，让它有机会在土中发芽。"],
      ],
    ],
  ],
};
export function sample(lang) {
  const [title, byline, raw] = examples[lang];
  const routes = raw.map(([name, ...rows]) => ({
    name,
    stops: rows.map(([label, quote]) => ({ label, quote })),
  }));
  return {
    title,
    byline,
    url: "",
    routes,
    text: routes
      .map((r) => r.name + "\n" + r.stops.map((s) => s.quote).join(" "))
      .join("\n\n"),
  };
}
const tidy = (s) => s.replace(/\s+/gu, " ").trim();
export function short(s, limit) {
  const chars = Array.from(tidy(s));
  if (chars.length <= limit) return chars.join("");
  let part = chars.slice(0, limit - 1).join("");
  if (part.includes(" ")) part = part.slice(0, part.lastIndexOf(" "));
  return part + "…";
}
function headline(s) {
  return (
    short(
      s.replace(/^[-*•#\d.)\s]+/u, "").replace(/[.!?。！？:：]+$/u, ""),
      40,
    ) || short(s, 40)
  );
}
export function selection({ text, title = "", url = "" }) {
  if (typeof text !== "string" || !text.trim() || text.length > MAX_TEXT)
    throw Error("selection");
  let address = "";
  if (url) {
    const link = new URL(url);
    if (
      !["http:", "https:"].includes(link.protocol) ||
      link.username ||
      link.password ||
      link.href.length > 1500
    )
      throw Error("url");
    address = link.href;
  }
  return { text: text.trim(), title: short(title, 90), url: address };
}
export function passages(text) {
  const segments = new Intl.Segmenter(undefined, { granularity: "sentence" });
  const groups = [];
  let group = { name: "", quotes: [] };
  const flush = () => {
    if (group.quotes.length) groups.push(group);
    group = { name: "", quotes: [] };
  };
  const lines = text.trim().split(/\r?\n/);
  for (const [i, line] of lines.entries()) {
    const clean = line.trim();
    if (!clean) {
      if (!group.name || group.quotes.length) flush();
      continue;
    }
    const heading =
      /^#{1,6}\s/u.test(clean) ||
      (clean.length <= 52 &&
        lines[i + 1]?.trim() &&
        !/[.!?。！？]$/u.test(clean) &&
        !/^(?:[-*•]|\d+[.)]\s)/u.test(clean));
    if (heading) {
      if (group.name && !group.quotes.length) group.quotes.push(group.name);
      flush();
      group.name = clean.replace(/^#+\s*/u, "");
      continue;
    }
    for (const { segment } of segments.segment(clean)) {
      const s = segment.trim();
      if (s) group.quotes.push(s);
    }
  }
  if (group.name && !group.quotes.length) group.quotes.push(group.name);
  flush();
  return groups;
}
function spread(items, count) {
  if (items.length <= count) return items;
  return Array.from(
    { length: count },
    (_, i) => items[Math.round((i * (items.length - 1)) / (count - 1))],
  );
}
export function evidence(text) {
  const groups = passages(text);
  const rows = groups.flatMap((g) =>
    g.quotes.map((quote) => ({
      group: short(g.name, 45),
      quote: Array.from(quote).slice(0, 240).join(""),
    })),
  );
  // Keep a full multilingual prompt below the host’s 32 KiB byte limit.
  const encoder = new TextEncoder();
  let candidates = spread(rows, 48);
  while (
    candidates.length > 1 &&
    encoder.encode(JSON.stringify(candidates)).length > 27500
  ) {
    candidates = spread(rows, candidates.length - 1);
  }
  return candidates;
}
export function makeMap(input) {
  const source = selection(input);
  let groups = passages(source.text);
  if (groups.length === 1 && !groups[0].name && groups[0].quotes.length > 2) {
    const quotes = groups[0].quotes,
      size = Math.ceil(
        quotes.length / Math.min(5, Math.ceil(quotes.length / 2)),
      );
    groups = Array.from(
      { length: Math.ceil(quotes.length / size) },
      (_, i) => ({ name: "", quotes: quotes.slice(i * size, (i + 1) * size) }),
    );
  }
  const routes = spread(groups, 6).map(({ name, quotes }) => ({
    name: headline(name || quotes[0].split(/[,;:，；：–—]/u)[0]),
    stops: spread(quotes, 3).map((s) => ({
      label: headline(s.split(/[:：]/u)[0] || s),
      quote: Array.from(s).slice(0, 240).join(""),
    })),
  }));
  return {
    ...source,
    title: source.title || headline(source.text.split(/\n/u)[0]),
    routes,
  };
}
export function modelMap(input, rows, reply) {
  const routes = new Map(),
    used = new Set();
  let title = input.title,
    pendingTopic = "";
  for (const line of reply.split(/\r?\n/u)) {
    const clean = line.trim().replace(/^[-*#\s]+|[|*\s]+$/gu, "");
    if (/^title\s*\|/iu.test(clean)) {
      if (!title) title = short(clean.slice(clean.indexOf("|") + 1), 90);
      continue;
    }
    const columns = clean
      .split(/[|:：]/u)
      .map((value) => value.trim())
      .filter(Boolean);
    const numbers = (columns.at(-1) || "").replace(/^\[|\]$/gu, "");
    if (!/^\d{1,2}(?:[\s,，]+\d{1,2})*$/u.test(numbers)) {
      pendingTopic = columns.length > 1 ? short(columns[0], 45) : "";
      continue;
    }
    const name =
      columns.length > 1
        ? short(columns.slice(0, -1).join(" / "), 45)
        : pendingTopic;
    if (!name || (!routes.has(name) && routes.size >= 6)) continue;
    const stops = routes.get(name)?.stops ?? [];
    for (const value of numbers.match(/\d+/gu)) {
      const id = Number(value);
      if (!rows[id] || used.has(id) || stops.length >= 3) continue;
      used.add(id);
      const quote = rows[id].quote;
      stops.push({ label: headline(quote.split(/[:：]/u)[0] || quote), quote });
    }
    if (stops.length) routes.set(name, { name, stops });
  }
  if (!used.size) throw Error("source");
  return {
    ...input,
    title: title || headline(input.text),
    routes: [...routes.values()],
  };
}
export function record(map, index, lang) {
  const route = map.routes[index];
  const content = JSON.stringify({
    title: map.title,
    url: map.url,
    route: route.name,
    stops: route.stops,
    line: index + 1,
    language: lang,
  });
  return { label: route.name, detail: map.title, content };
}
export function readRecord(item) {
  try {
    const r = JSON.parse(item.content);
    if (
      typeof r.title === "string" &&
      typeof r.route === "string" &&
      Array.isArray(r.stops) &&
      r.stops.length &&
      r.stops.every(
        (s) => typeof s.label === "string" && typeof s.quote === "string",
      )
    )
      return r;
  } catch {}
  return null;
}
