export const MAX_TEXT = 12000;
const examples = {
  en: [
    "Sunset on Paloma Bay",
    "Field notes from the waterfront",
    [
      [
        "Ocean Drive",
        [
          "Palm shadows",
          "Palm shadows stretch across the boulevard as the last buses leave the beach.",
        ],
        [
          "Motel signs",
          "The motel signs come on one by one before the sky turns violet.",
        ],
      ],
      [
        "Across the bay",
        [
          "The causeway",
          "From the causeway, the last strip of sunlight runs straight across the bay.",
        ],
        [
          "Tide line",
          "At low tide, a ribbon of pale sand links the two mangrove islands.",
        ],
      ],
      [
        "After dark",
        [
          "Dock lights",
          "Dock lights pull silvery schools of baitfish toward the surface.",
        ],
        [
          "Last ferry",
          "The last ferry crosses the inlet just as the music on the pier winds down.",
        ],
      ],
    ],
  ],
  zh: [
    "帕洛玛湾的日落",
    "海滨漫步的沿途笔记",
    [
      [
        "滨海大道",
        ["棕榈树影", "末班公交驶离海滩时，棕榈树的影子已经横过了整条大道。"],
        ["旅馆招牌", "在天色转紫之前，旅馆的招牌一盏接一盏地亮了起来。"],
      ],
      [
        "横穿海湾",
        ["跨海堤道", "站在跨海堤道上，可以看见最后一线夕阳横贯整个海湾。"],
        ["潮线", "退潮时，一条浅色沙带把两座红树林小岛连了起来。"],
      ],
      [
        "入夜以后",
        ["码头灯火", "码头的灯光把一群群银色的小鱼引向水面。"],
        ["末班渡轮", "栈桥上的音乐渐渐散去时，末班渡轮正好驶过湾口。"],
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
