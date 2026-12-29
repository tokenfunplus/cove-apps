export const MAX_TEXT = 12000;
const MAX_BRANCHES = 12;
const MAX_BRANCH_IDEAS = 8;
const examples = {
  en: [
    "How seeds travel",
    "A passage on seed dispersal",
    [
      [
        "On the wind",
        ["Winged seeds", "A maple seed spins as it falls, giving the wind more time to carry it."],
        [
          "Silk parachutes",
          "A dandelion seed hangs beneath a tuft of fine hairs that catches the breeze.",
        ],
      ],
      [
        "By water",
        ["Buoyant husks", "A coconut’s fibrous husk holds air, helping the seed float."],
        ["River currents", "A stream can carry fallen seeds downstream and leave them on a muddy bank."],
      ],
      [
        "With animals",
        ["Hooked burrs", "The tiny hooks of a burr catch on fur until movement brushes the burr loose."],
        ["Buried stores", "A squirrel may leave a buried acorn behind, giving it a place to sprout."],
      ],
    ],
  ],
  zh: [
    "\u79cd\u5b50\u5982\u4f55\u8fdc\u884c",
    "\u4e00\u6bb5\u5173\u4e8e\u79cd\u5b50\u4f20\u64ad\u7684\u6587\u5b57",
    [
      [
        "\u501f\u98ce\u98de\u884c",
        ["\u5e26\u7fc5\u7684\u79cd\u5b50", "\u67ab\u6811\u7684\u79cd\u5b50\u5728\u4e0b\u843d\u65f6\u65cb\u8f6c，\u8ba9\u98ce\u6709\u66f4\u957f\u7684\u65f6\u95f4\u628a\u5b83\u5e26\u8d70。"],
        ["\u7ed2\u6bdb\u964d\u843d\u4f1e", "\u84b2\u516c\u82f1\u7684\u79cd\u5b50\u60ac\u5728\u4e00\u7c07\u7ec6\u7ed2\u6bdb\u4e0b，\u5fae\u98ce\u5c31\u80fd\u6258\u8d77\u5b83。"],
      ],
      [
        "\u968f\u6c34\u6f02\u6d41",
        ["\u6d6e\u5728\u6c34\u9762\u7684\u679c\u58f3", "\u6930\u5b50\u7684\u7ea4\u7ef4\u5916\u58f3\u91cc\u85cf\u7740\u7a7a\u6c14，\u80fd\u5e2e\u52a9\u79cd\u5b50\u6d6e\u5728\u6c34\u9762\u4e0a。"],
        ["\u987a\u6d41\u800c\u4e0b", "\u6eaa\u6d41\u4f1a\u628a\u843d\u6c34\u7684\u79cd\u5b50\u5e26\u5411\u4e0b\u6e38，\u518d\u628a\u5b83\u4eec\u7559\u5728\u6ce5\u6cde\u7684\u6cb3\u5cb8\u4e0a。"],
      ],
      [
        "\u642d\u4e58\u52a8\u7269",
        ["\u5e26\u94a9\u7684\u523a\u679c", "\u523a\u679c\u4e0a\u7684\u5c0f\u94a9\u5b50\u6302\u4f4f\u52a8\u7269\u76ae\u6bdb，\u76f4\u5230\u52a8\u7269\u6d3b\u52a8\u65f6\u628a\u5b83\u8e6d\u843d。"],
        ["\u57cb\u85cf\u7684\u8d2e\u7cae", "\u677e\u9f20\u6709\u65f6\u4f1a\u5fd8\u8bb0\u57cb\u8fc7\u7684\u6a61\u5b50，\u8ba9\u5b83\u6709\u673a\u4f1a\u5728\u571f\u4e2d\u53d1\u82bd。"],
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
    text: routes.map((r) => r.name + "\n" + r.stops.map((s) => s.quote).join(" ")).join("\n\n"),
  };
}
const tidy = (s) => s.replace(/\s+/gu, " ").trim();
export function short(s, limit) {
  const chars = Array.from(tidy(s));
  if (chars.length <= limit) return chars.join("");
  let part = chars.slice(0, limit - 1).join("");
  if (part.lastIndexOf(" ") >= limit / 2) part = part.slice(0, part.lastIndexOf(" "));
  return part + "…";
}
// Keep measurements and years. A digit prefix without list punctuation is content.
const listMarker = /^(?:[-*+•]\s+|(?:\d+[.)](?:\s+|(?=\p{Letter}))|\d+、\s*|[（(]\d+[）)]\s*))(?=\S)/u;
export function headline(s) {
  const title = s
    .replace(/^#{1,6}\s+/u, "")
    .replace(listMarker, "")
    .replace(/[.!?。！？:：]+$/u, "");
  return short(title || s, 40);
}
export function selection({ text, title = "", url = "" }) {
  if (typeof text !== "string" || !text.trim() || Array.from(text).length > MAX_TEXT)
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
// Positions are UTF-16 offsets into the unchanged local text, matching DOM Range.
export function passages(text, keepOutline = false) {
  const segments = new Intl.Segmenter(undefined, { granularity: "sentence" });
  const groups = [],
    headings = [];
  let group = { name: "", level: 0, rows: [] };
  const flush = () => {
    if (group.rows.length || (keepOutline && group.level)) groups.push(group);
    group = { name: "", level: 0, rows: [] };
  };
  const lines = text.split("\n");
  let position = 0;
  for (const [i, line] of lines.entries()) {
    const clean = line.trim();
    const start = position + line.length - line.trimStart().length;
    position += line.length + 1;
    if (!clean) {
      if (!group.name && group.rows.length) flush();
      continue;
    }
    const marker = clean.match(/^#{1,6}\s+/u)?.[0];
    const next = lines[i + 1]?.trim();
    const plainHeading =
      !marker &&
      clean.length <= 52 &&
      !listMarker.test(clean) &&
      !/^(?:\d|[-*•+])/u.test(clean) &&
      !/[.!?。！？]$/u.test(clean) &&
      !/[:：]\s*\S/u.test(clean) &&
      (!i || !lines[i - 1].trim()) &&
      next &&
      (listMarker.test(next) || /[.!?。！？:：]/u.test(next));
    if (marker || plainHeading) {
      flush();
      group.name = clean.slice(marker?.length ?? 0);
      group.level = marker?.trim().length ?? 0;
      headings.push({ quote: group.name, start: start + (marker?.length ?? 0) });
      continue;
    }
    // A list item is an editorial unit, even when its number ends in a period.
    if (listMarker.test(clean)) group.rows.push({ quote: clean, start });
    else
      for (const { segment, index } of segments.segment(clean)) {
        const quote = segment.trim();
        if (quote) group.rows.push({ quote, start: start + index + segment.indexOf(quote) });
      }
  }
  flush();
  if (!groups.some((g) => g.rows.length) && headings.length) {
    return [{ name: "", level: 0, rows: headings, quotes: headings.map((row) => row.quote) }];
  }
  for (const g of groups) g.quotes = g.rows.map((row) => row.quote);
  return groups;
}

function anchor(id, start, quote, group = "") {
  const end = start + quote.length;
  return { id: id + ":" + start + "-" + end, sourceId: id, quote, group, start, end };
}

// Snapshot excerpts are already delimited by the reviewed selection. Do not
// re-segment them or try to recover adjacent content from the local library.
export function capturedSource(id, title, quotes, url = "", byline = "") {
  const text = quotes.join("\n");
  return { id, title, text, url, byline, lengths: quotes.map((quote) => quote.length) };
}

const sourceCache = new WeakMap();
export function sourceRows(source) {
  const cached = sourceCache.get(source);
  if (cached) return cached;
  let rows;
  if (source.lengths) {
    let start = 0;
    rows = source.lengths.map((n) => {
      const row = anchor(source.id, start, source.text.slice(start, start + n));
      start += n + 1;
      return row;
    });
  } else {
    rows = passages(source.text).flatMap((g) =>
      g.rows.map((row) => anchor(source.id, row.start, row.quote, g.name)),
    );
    for (const [start, end] of source.retained || [])
      rows.push(anchor(source.id, start, source.text.slice(start, end)));
    if (source.retained) rows.sort((a, b) => a.start - b.start);
  }
  sourceCache.set(source, rows);
  return rows;
}

export function linkFor(row) {
  return { sourceId: row.sourceId, excerptId: row.id, quote: row.quote };
}

// An old outline may contain a heading as an actual edited node. Preserve
// that link on upgrade without creating heading-only nodes for new imports.
function retainOldHeadings(source, routes) {
  const rows = sourceRows(source);
  const retained = [];
  for (const { quote } of routes.flatMap((branch) => branch.stops)) {
    if (!quote || rows.some((row) => row.quote === quote)) continue;
    const start = source.text.indexOf(quote);
    if (start < 0 || start !== source.text.lastIndexOf(quote)) continue;
    const end = start + quote.length;
    if (
      rows.some((row) => row.end > start && row.start < end) ||
      retained.some(([a, b]) => b > start && a < end)
    )
      continue;
    retained.push([start, end]);
  }
  return retained.length ? { ...source, retained } : source;
}

function joinListPairs(stops, rows) {
  const result = [];
  for (let i = 0; i < stops.length; i++) {
    const item = stops[i],
      body = stops[i + 1];
    if (body && item.label === item.quote && /^\d+[.)]$/u.test(item.quote)) {
      const full = rows.find(
        (row) =>
          row.quote.startsWith(item.quote) &&
          row.quote.slice(item.quote.length).trimStart() === body.quote,
      );
      if (full) {
        result.push({ ...body, label: headline(full.quote), quote: full.quote });
        i++;
        continue;
      }
    }
    result.push(item);
  }
  return result;
}

// Version 1 maps kept only a quote string. Upgrade repeated strings in order,
// and recover a clipped 240-character quote only when it has a unique match.
export function normalizeMap(map) {
  const { text, sourceExcerpts, ...body } = map;
  let sources = map.sources;
  const legacy = !sources?.length && !sourceExcerpts && !map.routes[0]?.stops[0]?.excerptId;
  if (!sources) {
    sources = [
      sourceExcerpts
        ? capturedSource("s1", map.title, sourceExcerpts, map.url, map.byline)
        : { id: "s1", title: map.title, text: text || "", url: map.url || "", byline: map.byline || "" },
    ];
    if (legacy) sources[0] = retainOldHeadings(sources[0], map.routes);
  } else if (sources.length === 1 && map.byline && !sources[0].byline) {
    sources = [{ ...sources[0], byline: map.byline }];
  }
  const rows = sources.flatMap(sourceRows);
  const byId = new Map(rows.map((row) => [row.id, row]));
  const reserved = new Set(map.routes.flatMap((branch) => branch.stops.map((item) => item.excerptId)));
  const repairPairs = legacy && !map.customized && map.method !== "topics";
  const routes = map.routes.map((branch) => ({
    ...branch,
    stops: (repairPairs ? joinListPairs(branch.stops, rows) : branch.stops).map((item) => {
      if (item.kind) return item;
      const linked = byId.get(item.excerptId);
      if (linked && linked.quote === item.quote && linked.sourceId === item.sourceId) return item;
      const eligible = (row) =>
        !reserved.has(row.id) && (!item.sourceId || row.sourceId === item.sourceId);
      let match = rows.find((row) => eligible(row) && row.quote === item.quote);
      let label = item.label;
      if (!match && legacy && !item.excerptId) {
        // The previous parser could emit either the marker or the body
        // of a numbered list item as a whole quotation.
        const list = rows.filter((row) => {
          if (!eligible(row)) return false;
          const marker = row.quote.match(listMarker)?.[0];
          return (
            marker && (marker.trim() === item.quote || row.quote.slice(marker.length) === item.quote)
          );
        });
        if (list.length === 1) {
          match = list[0];
          if (label === item.quote && match.quote.startsWith(item.quote)) label = headline(match.quote);
        }
      }
      if (!match && Array.from(item.quote).length === 240) {
        const hits = rows.filter((row) => eligible(row) && row.quote.startsWith(item.quote));
        if (hits.length === 1) match = hits[0];
      }
      if (!match)
        return !item.sourceId && sources.length === 1 ? { ...item, sourceId: sources[0].id } : item;
      reserved.add(match.id);
      return { ...item, label, ...linkFor(match) };
    }),
  }));
  // Keep the original reader API without serializing the primary text twice.
  const result = { ...body, sources, routes, evidenceCount: rows.length };
  return Object.defineProperty(result, "text", {
    get() {
      return this.sources[0]?.text || "";
    },
  });
}
// A sub-branch groups ideas while their original branch addresses stay stable.
export function subgroups(stops) {
  const groups = new Map();
  stops.forEach((stop, index) => {
    const name = stop.subtopic || "";
    if (!groups.has(name)) groups.set(name, { name, entries: [] });
    groups.get(name).entries.push({ stop, index });
  });
  return [...groups.values()];
}
function spread(items, count) {
  if (items.length <= count) return items;
  return Array.from(
    { length: count },
    (_, i) => items[Math.round((i * (items.length - 1)) / (count - 1))],
  );
}
// Only the prompt is shortened. Both ends are retained so late qualifications
// reach the model. Records, exported text and source navigation use full quotes.
export function promptQuote(quote, limit = 240) {
  const chars = Array.from(quote);
  if (chars.length <= limit) return quote;
  const tail = Math.floor(limit / 3);
  return chars.slice(0, limit - tail - 3).join("") + " … " + chars.slice(-tail).join("");
}

export function evidence(text) {
  const rows = sourceRows({ id: "s1", text: text.trim() });
  const encoder = new TextEncoder();
  let candidates = spread(rows, 48);
  while (candidates.length > 1 && encoder.encode(groupingPrompt(candidates, true)).length > 27500)
    candidates = spread(rows, candidates.length - 1);
  return candidates;
}

export function makeMap(input, nested = false) {
  const source = selection(input);
  let groups = passages(source.text, nested);
  if (groups.length === 1 && !groups[0].name && groups[0].rows.length > 2) {
    const rows = groups[0].rows;
    const count =
      rows.length <= 10
        ? Math.ceil(rows.length / 2)
        : Math.min(MAX_BRANCHES, Math.max(5, Math.ceil(rows.length / 5)));
    const size = Math.ceil(rows.length / count);
    groups = Array.from({ length: Math.ceil(rows.length / size) }, (_, i) => ({
      name: "",
      level: 0,
      rows: rows.slice(i * size, (i + 1) * size),
    }));
  }
  let rootHeading = groups.find((group) => group.level)?.level;
  if (
    rootHeading === 1 &&
    groups.some((g) => g.level >= 3) &&
    groups.filter((g) => g.level === 1).length === 1
  )
    rootHeading = 2;
  const branches = [];
  for (const group of groups) {
    const current = branches.at(-1);
    if (nested && current && group.level > rootHeading && current.level === rootHeading) {
      current.ideas.push(...group.rows.map((row) => ({ ...row, subtopic: headline(group.name) })));
    } else {
      const first = group.rows[0]?.quote;
      branches.push({
        name: headline(group.name || first?.split(/[,;:，；：–—]/u)[0] || first || ""),
        level: group.level,
        ideas: [...group.rows],
      });
    }
  }
  const routes = spread(
    branches.filter((branch) => branch.ideas.length),
    MAX_BRANCHES,
  ).map(({ name, ideas }) => ({
    name,
    stops: spread(ideas, MAX_BRANCH_IDEAS).map(({ quote, start, subtopic }) => ({
      ...linkFor(anchor("s1", start, quote)),
      label: headline(quote),
      ...(subtopic ? { subtopic } : {}),
    })),
  }));
  return normalizeMap({
    ...source,
    title: source.title || headline(source.text.split(/\n/u)[0]),
    routes,
  });
}
export function recommendedMode(text) {
  const source = Array.from(text).slice(0, MAX_TEXT).join("").trim();
  if (!source) return "structure";
  const groups = passages(source);
  const headings = groups.filter((group) => group.name).length;
  if (headings > 1) return "structure";
  const linesWithSpeakers = source
    .split(/\r?\n/u)
    .filter((line) => /^\s*[^:：\n]{1,24}[:：]\s*\S/u.test(line)).length;
  if (headings && linesWithSpeakers < 2) return "structure";
  const count = groups.reduce((total, group) => total + group.quotes.length, 0);
  return count >= 3 ? "topics" : "structure";
}

export function groupingPrompt(rows, nested = false) {
  const numbered = rows.map(
    ({ quote, group }, id) =>
      "S" + id + " " + (group ? short(group, 45) + " — " : "") + promptQuote(quote),
  );
  const data = numbered.join("\n");
  const sourceLetters = rows.map((row) => row.quote).join("");
  const han =
    (sourceLetters.match(/\p{Script=Han}/gu)?.length || 0) >
      (sourceLetters.match(/\p{Letter}/gu)?.length || 0) / 2 &&
    !/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(sourceLetters);
  if (nested) {
    const request = han
      ? "Write a detailed Chinese mind map with themes and subtopics. For every note, copy its topic tag if supplied or infer a shared theme. Split each theme into 2 named subtopics, with closely related notes sharing one subtopic. Summarize each note in a very short Chinese label. Keep every source ID exactly once. Preserve quantities and pending decisions."
      : "Organize the notes into a four-level mind map in the source language. Reuse any supplied topics or infer common themes. Group related ideas within a topic under a shared subtopic. Give each idea a brief label that preserves important conditions. Keep every source ID exactly once.";
    const columns = han ? "ID | \u4e3b\u5206\u652f | \u5b50\u5206\u652f | \u8282\u70b9\u540d" : "ID | topic | subtopic | idea label";
    return [request, data, "Output a four-column Markdown table: " + columns + "."].join("\n\n");
  }
  if (rows.length > 18) {
    const request = han
      ? "Write extremely brief Chinese labels for a mind map, one for every source row. Keep the original topic in each row. Use at most EIGHT Chinese characters for each label, like a button on a small screen. Preserve numbers or conditions if they are essential. Do not just copy the full note. If the input has no topic tags, assign recurring topics."
      : "Create a detailed mind map in the source language. Keep each distinct excerpt as a concise idea. Reuse supplied topic tags or group related passages under the same topic name. Preserve quantities, conditions and open questions. Use only the supplied facts.";
    const format = han
      ? "Return the complete table in Chinese: ID | \u4e3b\u9898 | \u516b\u5b57\u4ee5\u5185\u7684\u8282\u70b9\u540d."
      : "Return one table row per excerpt in source order: source ID | topic | short idea name. No introduction.";
    return [request, data, format].join("\n\n");
  }
  const language = han ? "Chinese" : "source-language";
  return (
    "Read the following notes and write a CONCISE " +
    language +
    " mind map. Identify a few recurring subjects and use one heading for each. Summarize each finding or next step in a maximum of " +
    (han ? "10 Chinese characters" : "five words in the original language") +
    ". Keep the source tags after each headline. Do not invent facts.\n\n" +
    data +
    "\n\nOutput Markdown: ## topic, then one bullet per idea: - short summary (S0)."
  );
}

export function modelMap(input, rows, reply, nested = false) {
  const routes = new Map(),
    used = new Set();
  function addIdea(id, topic, label, subtopic = "") {
    if (!rows[id] || used.has(id) || !topic || !label) return;
    const name = short(topic, 45);
    if (!routes.has(name) && routes.size >= MAX_BRANCHES) return;
    const stops = routes.get(name) || [];
    if (stops.length >= MAX_BRANCH_IDEAS) return;
    used.add(id);
    const idea = { label: short(label, 32), ...linkFor(rows[id]) };
    if (nested && subtopic && subtopic !== "-" && subtopic !== topic)
      idea.subtopic = short(subtopic, 32);
    stops.push(idea);
    routes.set(name, stops);
  }
  let name = "",
    section = "";
  for (const line of reply.split(/\r?\n/u)) {
    const clean = line.trim().replace(/\*\*|__/gu, "");
    const cells = clean.match(
      /^(?:\d+[.)]\s*)?\|?\s*S(\d+)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*(?:\|\s*([^|]+?))?\s*\|?$/iu,
    );
    if (cells) {
      const [, id, topic, third, fourth] = cells.map((part) => part?.trim());
      addIdea(Number(id), topic, fourth || third, fourth ? third : "");
      continue;
    }
    const heading = clean.match(/^(#{1,6})\s*(.+)/u);
    if (heading) {
      const headingName = short(
        heading[2]
          .replace(/^\d+[.)、]\s*/u, "")
          .replace(/(\p{Script=Han})\s*\([A-Za-z][A-Za-z -]+\)$/u, "$1"),
        45,
      );
      if (nested && heading[1].length > 2 && name) section = headingName;
      else {
        name = headingName;
        section = "";
      }
      continue;
    }
    if (!name) continue;
    const bullet = clean.replace(/^(?:[-*•]|\d+[.)])\s+/u, "");
    // Providers place source identifiers before the label, after it, or in both places.
    const leading = bullet.match(/^\[?S(\d+)\]?\s*[:：–—-]?\s+/iu);
    const trailing = bullet.match(
      /\s*[(（\[]\s*(?:Source\s*:\s*)?S(\d+)(?:\s+[^()（）\[\]]{1,24})?\s*[)）\]]\s*$/iu,
    );
    if (!leading && !trailing) continue;
    if (leading && trailing && Number(leading[1]) !== Number(trailing[1])) continue;
    const id = Number((leading || trailing)[1]);
    if (!rows[id] || used.has(id)) continue;
    const phrase = bullet.slice(leading?.[0].length || 0, trailing ? trailing.index : undefined).trim();
    addIdea(id, name, phrase, section);
  }
  if (!used.size) throw Error("source");
  if (nested && ![...routes.values()].some((stops) => stops.some((stop) => stop.subtopic)))
    throw Error("subtopics");
  return normalizeMap({
    ...selection(input),
    title: input.title || headline(input.text.split(/\n/u)[0]),
    routes: [...routes].map(([name, stops]) => ({ name, stops })),
  });
}

// Edits change the organization of a map. Quoted source text always travels with its idea.
export function editMap(map, { part, route, stop, destination, name, subtopic }) {
  const label = name.trim();
  if (!label || label.length > 80) throw Error("invalidName");
  if (!Number.isInteger(destination) || !map.routes[destination]) throw Error("invalidDestination");
  const routes = structuredClone(map.routes);
  const branch = routes[route],
    item = branch.stops[stop];
  if (part === "branch") {
    branch.name = label;
    routes.splice(route, 1);
    routes.splice(destination, 0, branch);
  } else if (part === "idea") {
    item.label = label;
    if (subtopic !== undefined) {
      const group = tidy(subtopic);
      if (group.length > 40) throw Error("invalidSubtopic");
      if (group) item.subtopic = group;
      else delete item.subtopic;
    }
    if (route !== destination) {
      const target = routes[destination];
      branch.stops.splice(stop, 1);
      target.stops.push(item);
      if (!branch.stops.length) routes.splice(route, 1);
      destination = routes.indexOf(target);
      stop = target.stops.length - 1;
    }
  } else if (part === "group" && item.subtopic) {
    if (label.length > 40) throw Error("invalidSubtopic");
    const original = item.subtopic;
    const moving = branch.stops.filter((idea) => idea.subtopic === original);
    moving.forEach((idea) => {
      idea.subtopic = label;
    });
    if (route !== destination) {
      const target = routes[destination];
      const selectedOffset = moving.indexOf(item);
      const remaining = branch.stops.filter((idea) => !moving.includes(idea));
      stop = target.stops.length + selectedOffset;
      target.stops.push(...moving);
      if (remaining.length) branch.stops = remaining;
      else routes.splice(route, 1);
      destination = routes.indexOf(target);
    }
  } else throw Error("invalidDestination");
  return { map: { ...map, routes }, route: destination, stop };
}

// A shared record contains only source metadata referenced by its own stops.
// Never include the source bodies, neighboring quotes, or local record IDs.
export function record(map, index, lang, stops = map.routes[index].stops) {
  const route = map.routes[index];
  const sourceFor = (stop) =>
    stop.sourceId || (map.sources?.length === 1 ? map.sources[0].id : undefined);
  const used = new Set(stops.map(sourceFor));
  const sources = (map.sources || [])
    .filter((source) => used.has(source.id))
    .map(({ id, title, url, byline }) => ({ id, title, url, byline }));
  const content = JSON.stringify({
    title: map.title,
    url: map.sources ? (sources.length === 1 ? sources[0].url : "") : map.url,
    route: route.name,
    stops: stops.map((stop) => ({
      label: stop.label,
      quote: stop.quote,
      subtopic: stop.subtopic,
      sourceId: sourceFor(stop),
    })),
    ...(sources.length ? { sources } : {}),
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
      (r.sources === undefined ||
        (Array.isArray(r.sources) &&
          r.sources.every(
            (s) =>
              s &&
              typeof s.id === "string" &&
              typeof s.title === "string" &&
              (s.url === undefined || typeof s.url === "string"),
          ))) &&
      Array.isArray(r.stops) &&
      r.stops.length &&
      r.stops.every((s) => typeof s.label === "string" && typeof s.quote === "string")
    )
      return r;
  } catch {}
  return null;
}

// Each panel document receives at most one chat handoff. Resizes replay its context.
export function panelPassageReader() {
  let read = false;
  return (context) => {
    const source = context.suggestedText;
    if (
      read ||
      context.surface !== "panel" ||
      context.readOnly ||
      context.mindMap ||
      context.handoff ||
      (source?.origin !== "passage" && source?.origin !== "answer") ||
      typeof source.text !== "string" ||
      !source.text.trim()
    )
      return;
    read = true;
    return source.text;
  };
}

// Only material carried by the opened answer or the explicitly shared branches
// is available here. Opening a snapshot never looks up a map in the library.
export function readPanelMap(source) {
  if (!source || !["answer", "shared"].includes(source.scope)) return null;
  const value = source.map;
  if (
    value?.version !== 1 ||
    typeof value.title !== "string" ||
    !value.title.trim() ||
    !Array.isArray(value.branches) ||
    !value.branches.length ||
    value.branches.length > 12
  )
    return null;
  const routes = [];
  for (const branch of value.branches) {
    if (
      typeof branch?.label !== "string" ||
      !Array.isArray(branch.stops) ||
      !branch.stops.length ||
      branch.stops.length > 96 ||
      !branch.stops.every(
        (s) =>
          typeof s?.label === "string" &&
          typeof s.quote === "string" &&
          s.quote.trim() &&
          (s.subtopic === undefined || typeof s.subtopic === "string"),
      )
    )
      return null;
    routes.push({
      name: branch.label,
      stops: branch.stops.map(({ label, quote, subtopic }) => ({
        label,
        quote,
        ...(subtopic ? { subtopic } : {}),
      })),
    });
  }
  const route = Number.isInteger(source.branch) && routes[source.branch] ? source.branch : 0;
  const stop = Number.isInteger(source.stop) && routes[route].stops[source.stop] ? source.stop : 0;
  const mapped = routes.flatMap((r) => r.stops.map((s) => s.quote));
  const excerpts =
    source.scope === "answer" && Array.isArray(source.excerpts)
      ? source.excerpts
          .slice(0, 48)
          .filter((excerpt) => typeof excerpt === "string" && excerpt.trim() && excerpt.length <= 960)
      : [];
  const sourceExcerpts = [...excerpts];
  const matched = new Set();
  for (const quote of mapped) {
    const i = excerpts.findIndex((other, j) => other === quote && !matched.has(j));
    if (i === -1) sourceExcerpts.push(quote);
    else matched.add(i);
  }
  return {
    map: {
      title: value.title,
      text: sourceExcerpts.join("\n"),
      sourceExcerpts,
      sourceLimited: !excerpts.length || value.total_excerpts > excerpts.length,
      routes,
      url: "",
      ...(typeof value.source_name === "string" ? { byline: value.source_name } : {}),
      ...(Number.isInteger(value.total_excerpts) ? { evidenceCount: value.total_excerpts } : {}),
    },
    route,
    stop,
    kind: source.scope === "answer" ? "answerSnapshot" : "sharedSnapshot",
  };
}
