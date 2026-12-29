import { normalizeMap, sourceRows, linkFor, headline } from "./maps.js";
const id = () => crypto.randomUUID();
export const kinds = ["note", "task", "ai"];
export const linkTypes = ["relates", "cause", "depends", "opposes"];
export const points = (map) => map.routes.flatMap((r) => r.stops);
export const fresh = (label, kind = "note") => ({ uid: id(), kind, label, quote: "" });
export const blank = (title, branch, label) => ({
  title,
  sources: [],
  routes: [{ name: branch, stops: [fresh(label)] }],
  url: "",
});
export function locateUid(map, uid) {
  for (const [route, b] of map.routes.entries()) {
    const stop = b.stops.findIndex((s) => s.uid === uid);
    if (stop >= 0) return { map, route, stop };
  }
  return { map, route: 0, stop: 0 };
}

// Keep positions separate from identity. After any edit only live nodes may
// be parents or edge endpoints. A personal annotation is never a quotation.
export function prepare(value) {
  const base = normalizeMap(value);
  const seen = new Set();
  for (const r of base.routes) {
    r.uid ||= id();
    r.stops = r.stops.map((old) => {
      let uid = old.uid || (old.excerptId && "q@" + old.excerptId);
      if (!uid || seen.has(uid)) uid = id();
      seen.add(uid);
      const s = { ...old, uid };
      if (kinds.includes(s.kind)) {
        s.quote = "";
        delete s.sourceId;
        delete s.excerptId;
      }
      return s;
    });
    const members = new Map(r.stops.map((s) => [s.uid, s]));
    for (const s of r.stops) {
      if (!s.parentId) continue;
      const chain = new Set([s.uid]);
      let parent = s.parentId;
      while (parent) {
        if (!members.has(parent) || chain.has(parent)) {
          delete s.parentId;
          break;
        }
        chain.add(parent);
        parent = members.get(parent).parentId;
      }
    }
  }
  const edges = new Set();
  base.relations = (base.relations || []).filter((e) => {
    const k = [e.from, e.to, e.type].join("/");
    if (
      !seen.has(e.from) ||
      !seen.has(e.to) ||
      e.from === e.to ||
      !linkTypes.includes(e.type) ||
      edges.has(k)
    )
      return false;
    edges.add(k);
    return true;
  });
  return base;
}
export function insert(map, route, stop, action, label) {
  const routes = structuredClone(map.routes);
  const b = routes[route],
    current = b.stops[stop],
    idea = fresh(label);
  if (action === "branch") {
    routes.splice(route + 1, 0, { uid: id(), name: label, stops: [idea] });
    return { map: { ...map, routes }, route: route + 1, stop: 0 };
  }
  const parent = action === "child" ? current.uid : current.parentId;
  if (parent) idea.parentId = parent;
  if (current.subtopic) idea.subtopic = current.subtopic;
  b.stops.splice(stop + 1, 0, idea);
  return { map: { ...map, routes }, route, stop: stop + 1 };
}
export function changeNodes(map, ids, fn) {
  const selected = new Set(ids);
  const routes = map.routes.map((r) => ({
    ...r,
    stops: r.stops.map((s) => (selected.has(s.uid) ? fn({ ...s }) : s)),
  }));
  return { ...map, routes };
}
export function batch(map, ids, to) {
  const group = new Set(ids);
  if (to !== null) {
    const nodes = points(map);
    for (let size = -1; size !== group.size; ) {
      size = group.size;
      for (const s of nodes) if (s.parentId && group.has(s.parentId)) group.add(s.uid);
    }
  }
  const moved = points(map).filter((s) => group.has(s.uid));
  if (!moved.length) throw Error("Select an idea first.");
  const carried =
    to === null
      ? []
      : map.routes.flatMap((r, i) =>
          i !== to && r.stops.every((s) => group.has(s.uid)) ? r.notes || [] : [],
        );
  const routes = map.routes
    .map((r, i) => ({
      ...r,
      ...(carried.length && i === to ? { notes: [...(r.notes || []), ...carried] } : {}),
      stops: [...r.stops.filter((s) => !group.has(s.uid)), ...(i === to ? moved : [])],
    }))
    .filter((r) => r.stops.length);
  if (!routes.length) throw Error("Keep at least one idea in the map.");
  if (to !== null && !map.routes[to]) throw Error("Choose a destination.");
  return locateUid({ ...map, routes }, moved[0].uid);
}
export function paste(map, clip, route, stop) {
  const ids = new Map(clip.nodes.map((s) => [s.uid, id()]));
  const copies = clip.nodes.map((s) => {
    const next = { ...s, uid: ids.get(s.uid) };
    delete next.position;
    delete next.pinned;
    // A duplicate statement is a new thought. Do not claim the same
    // source span twice or import excerpts from an unrelated document.
    if (!s.kind) {
      next.kind = "note";
      next.note = [s.note, s.quote].filter(Boolean).join("\n");
      next.quote = "";
      delete next.sourceId;
      delete next.excerptId;
    }
    if (s.refs) next.refs = s.refs.map((k) => ids.get(k)).filter(Boolean);
    if (ids.has(s.parentId)) next.parentId = ids.get(s.parentId);
    else delete next.parentId;
    return next;
  });
  const routes = structuredClone(map.routes);
  routes[route].stops.splice(stop + 1, 0, ...copies);
  const relations = [
    ...(map.relations || []),
    ...clip.edges.map((e) => ({ ...e, from: ids.get(e.from), to: ids.get(e.to) })),
  ];
  return { map: { ...map, routes, relations }, route, stop: stop + 1 };
}

// Match identical sentences by occurrence, then pair revisions only within
// corresponding gaps. Every change is shown before the user accepts it.
export function revisionPlan(old, next) {
  const before = sourceRows(old),
    after = sourceRows(next);
  const positions = new Map(),
    used = new Set(),
    pairs = [],
    removed = [],
    added = [];
  for (const row of after) {
    if (!positions.has(row.quote)) positions.set(row.quote, []);
    positions.get(row.quote).push(row);
  }
  for (const row of before) {
    const matched = positions.get(row.quote)?.shift();
    if (matched) {
      pairs.push({ old: row, next: matched });
      used.add(matched.id);
    } else removed.push(row);
  }
  for (const row of after) if (!used.has(row.id)) added.push(row);
  const changes = [];
  const adjacent = (rows, stable) => {
    const groups = new Map();
    let prev = "";
    for (const row of rows) {
      if (stable.has(row.id)) {
        prev = stable.get(row.id);
        continue;
      }
      const key = JSON.stringify([prev, row.group]);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row);
    }
    return groups;
  };
  const left = adjacent(before, new Map(pairs.map((p) => [p.old.id, p.old.id])));
  const right = adjacent(after, new Map(pairs.map((p) => [p.next.id, p.old.id])));
  for (const [key, items] of left) {
    const values = right.get(key) || [];
    if (!values.length || items.length * values.length > 16000) continue;
    const grams = (r) => {
      const chars = Array.from(
        r.quote
          .normalize("NFKC")
          .toLowerCase()
          .replace(/[^\p{Letter}\p{Number}]/gu, ""),
      );
      return new Set(chars.slice(1).map((c, i) => chars[i] + c));
    };
    const candidates = values.map((r) => ({ row: r, set: grams(r) }));
    const matched = new Set();
    for (const row of items) {
      const tokens = grams(row);
      let best = 0.46,
        match;
      for (const c of candidates) {
        if (matched.has(c.row)) continue;
        const n = [...tokens].filter((g) => c.set.has(g)).length;
        const score = (2 * n) / (c.set.size + tokens.size || 1);
        if (score > best) {
          match = c.row;
          best = score;
        } else if (score === best) match = undefined;
      }
      if (match) {
        changes.push({ old: row, next: match });
        matched.add(match);
      }
    }
  }
  const revisedOld = new Set(changes.map((p) => p.old.id)),
    revisedNext = new Set(changes.map((p) => p.next.id));
  return {
    pairs,
    changes,
    removed: removed.filter((r) => !revisedOld.has(r.id)),
    added: added.filter((r) => !revisedNext.has(r.id)),
  };
}
export function replaceSource(map, source, next, plan) {
  const match = new Map([...plan.pairs, ...plan.changes].map((p) => [p.old.id, p.next]));
  const sources = map.sources.map((s) => (s.id === source.id ? next : s));
  const routes = map.routes.map((b) => ({
    ...b,
    stops: b.stops.map((s) => {
      if (s.sourceId !== source.id) return s;
      const row = match.get(s.excerptId);
      if (row)
        return {
          ...s,
          ...linkFor(row),
          label: s.label === headline(s.quote) ? headline(row.quote) : s.label,
        };
      const note = {
        ...s,
        kind: "note",
        note: [s.note, source.title + " · " + s.quote].filter(Boolean).join("\n"),
        quote: "",
      };
      delete note.excerptId;
      delete note.sourceId;
      return note;
    }),
    ...(b.notes && {
      notes: b.notes.map((note) => ({
        ...note,
        refs: note.refs.map((k) => match.get(k)?.id || (k.startsWith(source.id + ":") ? "" : k)),
      })),
    }),
  }));
  return { ...map, routes, sources, url: sources.length === 1 ? next.url || "" : "" };
}
