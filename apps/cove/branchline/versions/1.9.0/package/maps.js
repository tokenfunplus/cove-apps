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
export function passages(text, keepOutline = false) {
  const segments = new Intl.Segmenter(undefined, { granularity: "sentence" });
  const groups = [];
  let group = { name: "", level: 0, quotes: [] };
  const flush = () => {
    if (group.quotes.length || (keepOutline && group.level)) groups.push(group);
    group = { name: "", level: 0, quotes: [] };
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
        !/[:：]\s*\S/u.test(clean) &&
        !/^(?:[-*•]|\d+[.)]\s)/u.test(clean));
    if (heading) {
      if (!keepOutline && group.name && !group.quotes.length)
        group.quotes.push(group.name);
      flush();
      group.name = clean.replace(/^#+\s*/u, "");
      group.level = clean.match(/^#+(?=\s)/u)?.[0].length || 0;
      continue;
    }
    for (const { segment } of segments.segment(clean)) {
      const s = segment.trim();
      if (s) group.quotes.push(s);
    }
  }
  if (!keepOutline && group.name && !group.quotes.length)
    group.quotes.push(group.name);
  flush();
  return groups;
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
export function makeMap(input, nested = false) {
  const source = selection(input);
  let groups = passages(source.text, nested);
  if (groups.length === 1 && !groups[0].name && groups[0].quotes.length > 2) {
    const quotes = groups[0].quotes,
      size = Math.ceil(
        quotes.length /
          (quotes.length <= 10
            ? Math.ceil(quotes.length / 2)
            : Math.min(
                MAX_BRANCHES,
                Math.max(5, Math.ceil(quotes.length / 5)),
              )),
      );
    groups = Array.from(
      { length: Math.ceil(quotes.length / size) },
      (_, i) => ({ name: "", quotes: quotes.slice(i * size, (i + 1) * size) }),
    );
  }
  let rootHeading = groups.find((group) => group.level)?.level;
  // A leading document title can sit above both topic headings and subheadings.
  if (
    rootHeading === 1 &&
    groups.some((group) => group.level >= 3) &&
    groups.filter((group) => group.level === 1).length === 1
  )
    rootHeading = 2;
  const branches = [];
  for (const group of groups) {
    const current = branches.at(-1);
    if (
      nested &&
      current &&
      group.level > rootHeading &&
      current.level === rootHeading
    ) {
      current.ideas.push(
        ...group.quotes.map((quote) => ({
          quote,
          subtopic: headline(group.name),
        })),
      );
    } else {
      branches.push({
        name: headline(
          group.name || group.quotes[0].split(/[,;:，；：–—]/u)[0],
        ),
        level: group.level,
        ideas: group.quotes.map((quote) => ({ quote })),
      });
    }
  }
  if (!branches.some((branch) => branch.ideas.length) && nested)
    return makeMap(input);
  const routes = spread(
    branches.filter((branch) => branch.ideas.length),
    MAX_BRANCHES,
  ).map(({ name, ideas }) => ({
    name,
    stops: spread(ideas, MAX_BRANCH_IDEAS).map(({ quote, subtopic }) => ({
      label: headline(quote.split(/[:：]/u)[0] || quote),
      quote: Array.from(quote).slice(0, 240).join(""),
      ...(subtopic ? { subtopic } : {}),
    })),
  }));
  return {
    ...source,
    title: source.title || headline(source.text.split(/\n/u)[0]),
    routes,
  };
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
      "S" + id + " " + (group ? group + " — " : "") + quote,
  );
  const data = numbered.join("\n");
  const sourceLetters = rows.map((row) => row.quote).join("");
  const han =
    (sourceLetters.match(/\p{Script=Han}/gu)?.length || 0) >
      (sourceLetters.match(/\p{Letter}/gu)?.length || 0) / 2 &&
    !/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(
      sourceLetters,
    );
  if (nested) {
    const request = han
      ? "Write a detailed Chinese mind map with themes and subtopics. For every note, copy its topic tag if supplied or infer a shared theme. Split each theme into 2 named subtopics, with closely related notes sharing one subtopic. Summarize each note in a very short Chinese label. Keep every source ID exactly once. Preserve quantities and pending decisions."
      : "Organize the notes into a four-level mind map in the source language. Reuse any supplied topics or infer common themes. Group related ideas within a topic under a shared subtopic. Give each idea a brief label that preserves important conditions. Keep every source ID exactly once.";
    const columns = han
      ? "ID | 主分支 | 子分支 | 节点名"
      : "ID | topic | subtopic | idea label";
    return [
      request,
      data,
      "Output a four-column Markdown table: " + columns + ".",
    ].join("\n\n");
  }
  if (rows.length > 18) {
    const request = han
      ? "Write extremely brief Chinese labels for a mind map, one for every source row. Keep the original topic in each row. Use at most EIGHT Chinese characters for each label, like a button on a small screen. Preserve numbers or conditions if they are essential. Do not just copy the full note. If the input has no topic tags, assign recurring topics."
      : "Create a detailed mind map in the source language. Keep each distinct excerpt as a concise idea. Reuse supplied topic tags or group related passages under the same topic name. Preserve quantities, conditions and open questions. Use only the supplied facts.";
    const format = han
      ? "Return the complete table in Chinese: ID | 主题 | 八字以内的节点名."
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
    const idea = { label: short(label, 32), quote: rows[id].quote };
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
    if (leading && trailing && Number(leading[1]) !== Number(trailing[1]))
      continue;
    const id = Number((leading || trailing)[1]);
    if (!rows[id] || used.has(id)) continue;
    const phrase = bullet
      .slice(leading?.[0].length || 0, trailing ? trailing.index : undefined)
      .trim();
    addIdea(id, name, phrase, section);
  }
  if (!used.size) throw Error("source");
  if (
    nested &&
    ![...routes.values()].some((stops) => stops.some((stop) => stop.subtopic))
  )
    throw Error("subtopics");
  return {
    ...input,
    title: input.title || headline(input.text.split(/\n/u)[0]),
    evidenceCount: rows.length,
    routes: [...routes].map(([name, stops]) => ({ name, stops })),
  };
}

// Edits change the organization of a map. Quoted source text always travels with its idea.
export function editMap(
  map,
  { part, route, stop, destination, name, subtopic },
) {
  const label = name.trim();
  if (!label || label.length > 80) throw Error("invalidName");
  if (!Number.isInteger(destination) || !map.routes[destination])
    throw Error("invalidDestination");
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
    moving.forEach((idea) => { idea.subtopic = label; });
    if (route !== destination) {
      const target = routes[destination];
      if (target.stops.length + moving.length > 96) throw Error("shareLimit");
      const selectedOffset = moving.indexOf(item);
      const remaining = branch.stops.filter((idea) => !moving.includes(idea));
      stop = target.stops.length + selectedOffset;
      target.stops.push(...moving);
      if (remaining.length) branch.stops = remaining;
      else routes.splice(route, 1);
      destination = routes.indexOf(target);
    }
  } else throw Error("invalidDestination");
  const updated = { ...map, routes };
  const bytes = new TextEncoder().encode(
    JSON.stringify({ items: [record(updated, destination, "zh")] }),
  ).length;
  if (bytes > 16 * 1024) throw Error("shareLimit");
  return { map: updated, route: destination, stop };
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

// Each panel document receives at most one chat handoff. Resizes replay its context.
export function panelPassageReader() {
  let read = false;
  return (context) => {
    const source = context.suggestedText;
    if (read || context.surface !== "panel" || context.readOnly || context.mindMap ||
        (source?.origin !== "passage" && source?.origin !== "answer") ||
        typeof source.text !== "string" || !source.text.trim()) return;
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
  const route =
    Number.isInteger(source.branch) && routes[source.branch]
      ? source.branch
      : 0;
  const stop =
    Number.isInteger(source.stop) && routes[route].stops[source.stop]
      ? source.stop
      : 0;
  const mapped = routes.flatMap((r) => r.stops.map((s) => s.quote));
  const excerpts = source.scope === "answer" && Array.isArray(source.excerpts)
    ? source.excerpts.slice(0, 48).filter((excerpt) => typeof excerpt === "string" && excerpt.trim() && excerpt.length <= 960)
    : [];
  const sourceExcerpts = [...new Set(excerpts.length ? [...excerpts, ...mapped] : mapped)];
  return {
    map: {
      title: value.title,
      text: sourceExcerpts.join("\n"),
      sourceExcerpts,
      sourceLimited: !excerpts.length || value.total_excerpts > excerpts.length,
      routes,
      url: "",
      ...(typeof value.source_name === "string"
        ? { byline: value.source_name }
        : {}),
      ...(Number.isInteger(value.total_excerpts)
        ? { evidenceCount: value.total_excerpts }
        : {}),
    },
    route,
    stop,
    kind: source.scope === "answer" ? "answerSnapshot" : "sharedSnapshot",
  };
}
