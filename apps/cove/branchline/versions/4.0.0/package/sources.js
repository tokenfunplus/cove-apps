import {
  capturedSource,
  headline,
  linkFor,
  normalizeMap,
  readRecord,
  record,
  short,
  sourceRows,
} from "./maps.js";

export { normalizeMap };

export function excerpts(map) {
  return (map.sources || normalizeMap(map).sources).flatMap(sourceRows);
}

export function unusedExcerpts(map) {
  const base = map.sources ? map : normalizeMap(map);
  const used = new Set(base.routes.flatMap((route) => route.stops.map((stop) => stop.excerptId)));
  return excerpts(base).filter((row) => !used.has(row.id));
}

function comparable(value) {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, " ")
    .trim();
}

// Prefer an existing neighbor, including one the reader has renamed or moved.
// Otherwise use the original heading or create a new branch for that source.
function destinationFor(row, rows, routes, sources) {
  let closest,
    distance = Infinity;
  for (const branch of routes) {
    for (const idea of branch.stops) {
      const other = rows.get(idea.excerptId);
      if (!other || other.sourceId !== row.sourceId || other.group !== row.group) continue;
      const gap = Math.abs(other.start - row.start);
      if (gap < distance) {
        distance = gap;
        closest = { branch, subtopic: idea.subtopic };
      }
    }
  }
  if (closest) return closest;
  const name = headline(row.group || sources.find((s) => s.id === row.sourceId).title || row.quote);
  const existing = routes.find((r) => comparable(r.name) === comparable(name));
  if (existing) return { branch: existing };
  const branch = { name, stops: [] };
  routes.push(branch);
  return { branch };
}

export function addExcerpts(map, ids, route = "auto") {
  const base = normalizeMap(map);
  const selected = new Set(ids);
  const rows = new Map(excerpts(base).map((row) => [row.id, row]));
  const additions = unusedExcerpts(base).filter((row) => selected.has(row.id));
  if (!selected.size || selected.size !== additions.length) throw Error("invalidNewIdea");
  const routes = structuredClone(base.routes);
  if (route !== "auto" && (!Number.isInteger(route) || !routes[route]))
    throw Error("invalidDestination");
  let first;
  for (const row of additions) {
    const { branch, subtopic } =
      route === "auto" ? destinationFor(row, rows, routes, base.sources) : { branch: routes[route] };
    const item = { label: headline(row.quote), ...linkFor(row), ...(subtopic && { subtopic }) };
    // Insert new material in source order without reordering existing labels.
    const next = branch.stops.findIndex(
      (idea) => idea.sourceId === row.sourceId && rows.get(idea.excerptId)?.start > row.start,
    );
    branch.stops.splice(next < 0 ? branch.stops.length : next, 0, item);
    first ??= { branch, item };
  }
  return {
    map: normalizeMap({ ...base, routes }),
    route: routes.indexOf(first.branch),
    stop: first.branch.stops.indexOf(first.item),
  };
}

export function moveNode(map, { part, route, stop = 0, destination, before, subtopic, parentId }) {
  const routes = structuredClone(map.routes);
  const from = routes[route],
    to = routes[destination];
  if (
    !Number.isInteger(route) ||
    !Number.isInteger(destination) ||
    !from ||
    !to ||
    !Number.isInteger(stop) ||
    !from.stops[stop]
  )
    throw Error("invalidDestination");
  if (part === "branch") {
    routes.splice(route, 1);
    routes.splice(destination, 0, from);
  } else {
    if (before === undefined) before = to.stops.length;
    if (!Number.isInteger(before) || before < 0 || before > to.stops.length)
      throw Error("invalidDestination");
    const item = from.stops[stop];
    const moving = new Set();
    if (part === "idea") {
      if (subtopic !== undefined) {
        if (typeof subtopic !== "string" || subtopic.trim().length > 40) throw Error("invalidSubtopic");
        if (subtopic.trim()) item.subtopic = subtopic.trim();
        else delete item.subtopic;
      }
      moving.add(item);
    } else if (part === "group" && item.subtopic) {
      for (const idea of from.stops) if (idea.subtopic === item.subtopic) moving.add(idea);
    } else throw Error("invalidDestination");
    // A tree is moved as a unit even when both endpoints share a branch.
    {
      const ids = new Set([...moving].map((s) => s.uid).filter(Boolean));
      for (let count = -1; count !== moving.size; ) {
        count = moving.size;
        for (const idea of from.stops)
          if (idea.parentId && ids.has(idea.parentId)) {
            moving.add(idea);
            ids.add(idea.uid);
          }
      }
    }
    if (part === "idea" && parentId !== undefined) {
      if (parentId) {
        const parent = to.stops.find((s) => s.uid === parentId);
        if (!parent || moving.has(parent)) throw Error("invalidDestination");
        item.parentId = parentId;
      } else delete item.parentId;
    }
    // Crossing a branch boundary detaches any parents left behind.
    if (from !== to) {
      const ids = new Set([...moving].map((s) => s.uid));
      for (const node of moving)
        if (node.parentId && !ids.has(node.parentId) && !to.stops.some((s) => s.uid === node.parentId))
          delete node.parentId;
    }
    const moved = from.stops.filter((s) => moving.has(s));
    const insertion = to.stops.slice(0, before).filter((idea) => !moving.has(idea)).length;
    from.stops = from.stops.filter((idea) => !moving.has(idea));
    to.stops.splice(insertion, 0, ...moved);
    if (!from.stops.length) {
      if (from.notes?.length) to.notes = [...(to.notes || []), ...from.notes];
      routes.splice(route, 1);
    }
    destination = routes.indexOf(to);
    stop = to.stops.indexOf(item);
  }
  return { map: normalizeMap({ ...map, routes }), route: destination, stop };
}

// Suggestions are local and deterministic. The proposed mapping is always
// editable before it is applied, and weak or tied matches stay separate.
function keywords(name) {
  const words = new Set();
  for (const word of new Intl.Segmenter(undefined, { granularity: "word" }).segment(comparable(name))) {
    if (
      word.isWordLike &&
      word.segment.length > 1 &&
      !/^(the|and|for|with|from|to|of|in)$/u.test(word.segment)
    )
      words.add(word.segment);
  }
  return words;
}

export function mergePlan(map, incoming) {
  const originals = map.routes.map((r) => ({ name: comparable(r.name), words: keywords(r.name) }));
  return incoming.routes.map((branch) => {
    const name = comparable(branch.name),
      words = keywords(name);
    let best = 0,
      match = -1;
    originals.forEach((other, i) => {
      const shared = [...words].filter((word) => other.words.has(word)).length;
      const score =
        name && name === other.name ? 2 : shared / Math.max(1, words.size + other.words.size - shared);
      if (score < 0.5 || score < best) return;
      match = score === best ? -1 : i;
      best = score;
    });
    return match;
  });
}

export function mergeMaps(map, incoming, plan = mergePlan(map, incoming)) {
  const base = normalizeMap(map),
    extra = normalizeMap(incoming);
  if (!Array.isArray(plan) || plan.length !== extra.routes.length) throw Error("invalidDestination");
  const sources = [...base.sources];
  const routes = structuredClone(base.routes);
  const remap = new Map();
  let nextId = sources.length + 1;
  for (const source of extra.sources) {
    while (sources.some((s) => s.id === "s" + nextId)) nextId++;
    const copy = { ...source, id: "s" + nextId++ };
    const newRows = sourceRows(copy);
    sourceRows(source).forEach((row, i) => remap.set(row.id, newRows[i]));
    sources.push(copy);
  }
  let first;
  extra.routes.forEach((branch, i) => {
    const index = plan[i];
    if (!Number.isInteger(index) || (index !== -1 && !base.routes[index]))
      throw Error("invalidDestination");
    const route = index === -1 ? routes.push({ name: branch.name, stops: [] }) - 1 : index;
    const target = routes[route];
    first ??= { route, stop: target.stops.length };
    for (const item of branch.stops) {
      const row = remap.get(item.excerptId);
      if (!row) throw Error("invalidNewIdea");
      target.stops.push({ ...item, ...linkFor(row) });
    }
  });
  return {
    map: normalizeMap({
      ...base,
      routes,
      sources,
      customized: true,
      sourceLimited: Boolean(base.sourceLimited || extra.sourceLimited),
    }),
    ...first,
  };
}

function checkedURL(value) {
  if (!value) return "";
  if (typeof value !== "string" || value.length > 1500) throw Error("url");
  const url = new URL(value);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) throw Error("url");
  return url.href;
}

// Reconstruct only the reviewed records. Each stays independent of the installed
// database, including when the latest saved map has the same name.
export function readHandoff(handoff) {
  const items = handoff?.snapshot?.items;
  if (!Array.isArray(items) || !items.length || items.length > 100) return null;
  try {
    const records = items.map(readRecord);
    const title = records[0].title;
    if (!title.trim()) return null;
    const collected = new Map(),
      routes = [];
    for (const r of records) {
      if (!r || r.title !== title || !r.route.trim() || (r.sources && !Array.isArray(r.sources)))
        return null;
      const stops = [];
      for (const stop of r.stops) {
        if (
          !stop.label.trim() ||
          !stop.quote.trim() ||
          (stop.subtopic !== undefined && typeof stop.subtopic !== "string")
        )
          return null;
        const meta = r.sources?.find((source) => source.id === stop.sourceId);
        if (r.sources && stop.sourceId && !meta) return null;
        const url = checkedURL(meta ? meta.url : r.sources ? "" : r.url);
        const name = typeof meta?.title === "string" && meta.title.trim() ? meta.title : title;
        const byline = typeof meta?.byline === "string" ? meta.byline : "";
        const key = JSON.stringify([meta?.id, name, url, byline]);
        if (!collected.has(key))
          collected.set(key, { id: "s" + (collected.size + 1), name, url, byline, quotes: [] });
        const target = collected.get(key);
        target.quotes.push(stop.quote);
        stops.push({
          label: stop.label,
          quote: stop.quote,
          sourceId: target.id,
          ...(stop.subtopic && { subtopic: stop.subtopic }),
        });
      }
      routes.push({ name: r.route, stops });
    }
    const sources = [...collected.values()].map((s) =>
      capturedSource(s.id, s.name, s.quotes, s.url, s.byline),
    );
    const map = normalizeMap({
      title,
      routes,
      sources,
      sourceLimited: true,
      url: sources.length === 1 ? sources[0].url : "",
    });
    // A click on the inline card can only select a position in these records.
    let route = 0,
      stop = 0;
    if (typeof handoff.text === "string") {
      try {
        const target = JSON.parse(handoff.text);
        if (
          target?.version === 1 &&
          Number.isInteger(target.route) &&
          Number.isInteger(target.stop) &&
          routes[target.route]?.stops[target.stop]
        ) {
          route = target.route;
          stop = target.stop;
        }
      } catch {
        // A stale card may pass an earlier format. Keep the captured selection.
      }
    }
    return { map, route, stop, kind: "sharedSnapshot" };
  } catch {
    return null;
  }
}

// Cove encodes the final selection with Go's default JSON HTML escaping.
const encoder = new TextEncoder();
function bytes(items) {
  const json = JSON.stringify({ items });
  const escaped = json.replace(/[<>&\u2028\u2029]/gu, "\\u0000");
  return encoder.encode(escaped).length;
}
const SELECTION = 15 * 1024;
const CANDIDATES = 60 * 1024;

// A single quote exceeding the budget is shared as explicitly labeled, exact
// contiguous fragments. Never cut off the end and present it as a complete idea.
function splitQuote(map, index, lang, item) {
  const parts = [];
  let chars = Array.from(item.quote);
  while (chars.length) {
    let low = 1,
      high = chars.length,
      count = 0;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const piece = { ...item, quote: chars.slice(0, mid).join("") };
      if (bytes([record(map, index, lang, [piece])]) <= SELECTION - 256) {
        count = mid;
        low = mid + 1;
      } else high = mid - 1;
    }
    if (!count) throw Error("shareLimit");
    parts.push(chars.splice(0, count).join(""));
  }
  return parts.map((quote, i) => ({
    ...item,
    quote,
    label: short(item.label, 58) + " (excerpt " + (i + 1) + "/" + parts.length + ")",
  }));
}

function branchItems(map, index, lang) {
  const chunks = [];
  let pending = [];
  for (const stop of map.routes[index].stops) {
    if (stop.kind || !stop.quote) continue;
    const merged = [...pending, stop];
    if (bytes([record(map, index, lang, merged)]) <= SELECTION) {
      pending = merged;
      continue;
    }
    if (pending.length) chunks.push(pending);
    pending = [];
    if (bytes([record(map, index, lang, [stop])]) <= SELECTION) pending = [stop];
    else for (const piece of splitQuote(map, index, lang, stop)) chunks.push([piece]);
  }
  if (pending.length) chunks.push(pending);
  return chunks.map((stops, i) => {
    const item = record(map, index, lang, stops);
    if (chunks.length > 1) {
      const suffix = " (" + (i + 1) + "/" + chunks.length + ")";
      item.label = short(item.label, 78) + suffix;
      const body = JSON.parse(item.content);
      body.route = item.label;
      item.content = JSON.stringify(body);
    }
    return item;
  });
}

export function sharePages(map, lang, indices = map.routes.map((_, i) => i)) {
  const pages = [];
  let page = [];
  for (const index of new Set(indices)) {
    if (!Number.isInteger(index) || !map.routes[index]) throw Error("invalidDestination");
    for (const item of branchItems(map, index, lang)) {
      if (page.length >= 100 || bytes([...page, item]) > CANDIDATES) {
        pages.push(page);
        page = [];
      }
      page.push(item);
    }
  }
  if (page.length) pages.push(page);
  return pages;
}

export function shareItems(map, lang, indices, page = 0) {
  return sharePages(map, lang, indices)[page] || [];
}
