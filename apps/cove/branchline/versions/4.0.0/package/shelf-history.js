import { prepare, points } from "./model.js";
import { sourceRows, linkFor } from "./maps.js";

const edgeKey = (edge) => JSON.stringify([edge.from, edge.to, edge.type]);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const byId = (items) => new Map(items.map((item) => [item.uid, item]));

// Legacy branches had no stable identity. Prefer an unchanged name, then use
// shared ideas. Never conflate two new branches that happen to have the same name.
function alignBranches(older, current, before, after) {
  const used = new Set(after.routes.map((r) => r.uid));
  const free = new Set(after.routes.filter((r) => !before.routes.some((b) => b.uid === r.uid)));
  const missing = before.routes.filter((b) => !used.has(b.uid));
  for (const exact of [true, false]) {
    for (const branch of missing) {
      if (used.has(branch.uid)) continue;
      const ids = new Set(branch.stops.map((s) => s.uid));
      let best,
        score = 0;
      for (const row of free) {
        if (
          older.routes[before.routes.indexOf(branch)].uid &&
          current.routes[after.routes.indexOf(row)].uid
        )
          continue;
        const overlap = row.stops.filter((s) => ids.has(s.uid)).length;
        if (exact && branch.name !== row.name) continue;
        const n = overlap + Number(exact);
        if (n > score) {
          score = n;
          best = row;
        }
      }
      if (best) {
        branch.uid = best.uid;
        free.delete(best);
      }
    }
  }
}

// Find the longest run whose relative order survived. Inserts and deletions
// should not report unrelated ideas below them as moved.
function reordered(before, after) {
  const order = new Map(after.map((item, i) => [item.uid, i]));
  const common = before.filter((item) => order.has(item.uid));
  const tails = [],
    parent = new Map();
  for (const item of common) {
    let low = 0,
      high = tails.length;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (order.get(tails[mid].uid) < order.get(item.uid)) low = mid + 1;
      else high = mid;
    }
    parent.set(item, tails[low - 1]);
    tails[low] = item;
  }
  const moved = new Set(common.map((item) => item.uid));
  for (let item = tails.at(-1); item; item = parent.get(item)) moved.delete(item.uid);
  return moved;
}

function index(map) {
  const sources = new Map(map.sources.map((source) => [source.id, source]));
  const rows = new Map();
  map.routes.forEach((branch, route) =>
    branch.stops.forEach((idea, stop) => {
      rows.set(idea.uid, { idea, branch, route, stop, source: sources.get(idea.sourceId) });
    }),
  );
  return rows;
}

function content({ idea, source }) {
  const { uid, parentId, subtopic, excerptId, ...fields } = idea;
  return [fields, source?.url, source?.title, source?.byline];
}

export function versionDiff(older, current) {
  const before = prepare(older),
    after = prepare(current);
  alignBranches(older, current, before, after);
  const changes = [];
  function compare(kind, old, now, edited, moved = false) {
    const state = !old
      ? "added"
      : !now
        ? "removed"
        : edited
          ? moved
            ? "editedMoved"
            : "edited"
          : moved
            ? "moved"
            : null;
    if (state) changes.push({ kind, state, old, now });
  }
  if (before.title !== after.title) compare("title", before.title, after.title, true);
  const original = index(before),
    latest = index(after);
  const branchMoves = reordered(before.routes, after.routes);
  const target = byId(after.routes);
  for (const [route, branch] of before.routes.entries()) {
    const dest = target.get(branch.uid);
    if (dest)
      compare(
        "branch",
        { branch, route },
        { branch: dest, route: after.routes.indexOf(dest) },
        branch.name !== dest.name || !same(branch.notes, dest.notes),
        branchMoves.has(branch.uid),
      );
    const moves = reordered(branch.stops, dest?.stops || []);
    for (const { uid } of branch.stops) {
      const old = original.get(uid),
        now = latest.get(uid);
      compare(
        "idea",
        old,
        now,
        now && !same(content(old), content(now)),
        now &&
          (moves.has(uid) ||
            branch.uid !== now.branch.uid ||
            old.idea.parentId !== now.idea.parentId ||
            old.idea.subtopic !== now.idea.subtopic),
      );
    }
  }
  for (const [uid, now] of latest) if (!original.has(uid)) compare("idea", undefined, now);
  const edges = (map, idx) =>
    new Map(
      map.relations.map((edge) => [
        edgeKey(edge),
        {
          edge,
          from: idx.get(edge.from).idea.label,
          to: idx.get(edge.to).idea.label,
        },
      ]),
    );
  const left = edges(before, original),
    right = edges(after, latest);
  for (const [key, old] of left) {
    const now = right.get(key);
    compare("relation", old, now, now && (old.edge.label || "") !== (now.edge.label || ""));
  }
  for (const [key, now] of right) if (!left.has(key)) compare("relation", undefined, now);
  return { changes, before, after };
}

function insertAtOldPosition(items, item, order, position) {
  const remaining = new Set(order.slice(position + 1).map((row) => row.uid));
  const next = items.findIndex((row) => remaining.has(row.uid));
  items.splice(next < 0 ? items.length : next, 0, item);
}

// Keep the current source unchanged when its text has been revised. If a
// restored quotation needs the previous edition, preserve its title, URL,
// byline, boundaries and text in a distinct local source.
function recoverSource(row, sources) {
  const { idea, source } = row;
  const copy = structuredClone(idea);
  if (!source || !idea.excerptId) return copy;
  const old = sourceRows(source).find((r) => r.id === idea.excerptId && r.quote === idea.quote);
  if (!old) throw Error("missingSource");
  let edition = sources.find((s) => s.id === source.id && same(s, source));
  if (!edition) {
    edition = sources.find((s) => same({ ...s, id: source.id }, source));
    if (!edition) {
      edition = structuredClone(source);
      let i = sources.length;
      while (sources.some((s) => s.id === edition.id)) edition.id = "s" + ++i;
      sources.push(edition);
    }
  }
  const anchor = sourceRows(edition).find((r) => r.start === old.start && r.quote === old.quote);
  if (!anchor) throw Error("missingSource");
  return { ...copy, ...linkFor(anchor) };
}

// The caller opens the result as a preview. Neither stored version is mutated.
export function restoreSelection({ before, after }, selected) {
  const restored = structuredClone(after);
  const { routes, sources } = restored;
  const removed = new Set(),
    replacing = new Set(),
    edited = new Map();
  for (const { kind, old, now, state } of selected) {
    if (kind === "title") restored.title = old;
    if (kind === "idea" && now) {
      if (state === "edited") edited.set(now.idea.uid, recoverSource(old, sources));
      else removed.add(now.idea.uid);
    }
    if (kind === "branch") {
      if (state === "edited") {
        routes[now.route] = { ...structuredClone(old.branch), stops: routes[now.route].stops };
      } else replacing.add(old.branch.uid);
    }
    if (kind === "relation") {
      if (now) restored.relations = restored.relations.filter((e) => edgeKey(e) !== edgeKey(now.edge));
      if (old) restored.relations.push({ ...old.edge });
    }
  }
  for (const branch of routes)
    branch.stops = branch.stops
      .filter((idea) => !removed.has(idea.uid))
      .map((idea) => edited.get(idea.uid) || idea);
  // Detach all displaced branches first. Otherwise an out-of-order branch
  // could serve as the insertion anchor of another selected move.
  const branches = byId(routes);
  for (let i = routes.length - 1; i >= 0; i--) if (replacing.has(routes[i].uid)) routes.splice(i, 1);
  for (const [position, branch] of before.routes.entries()) {
    if (!replacing.has(branch.uid)) continue;
    const row = { ...structuredClone(branch), stops: branches.get(branch.uid).stops };
    insertAtOldPosition(routes, row, before.routes, position);
  }
  for (const { kind, old } of selected) {
    if (kind !== "idea" || !old || edited.has(old.idea.uid)) continue;
    let branch = routes.find((r) => r.uid === old.branch.uid);
    if (!branch) {
      branch = { ...structuredClone(old.branch), stops: [] };
      insertAtOldPosition(routes, branch, before.routes, old.route);
    }
    const idea = recoverSource(old, sources);
    insertAtOldPosition(branch.stops, idea, old.branch.stops, old.stop);
  }
  restored.routes = routes.filter((r) => r.stops.length);
  if (!restored.routes.length) throw Error("emptyRestore");
  const ids = new Set(),
    excerpts = new Set();
  for (const idea of points(restored)) {
    ids.add(idea.uid);
    if (!idea.excerptId) continue;
    if (excerpts.has(idea.excerptId)) throw Error("duplicateRestore");
    excerpts.add(idea.excerptId);
  }
  for (const { kind, old } of selected) {
    if (kind === "relation" && old && (!ids.has(old.edge.from) || !ids.has(old.edge.to)))
      throw Error("needEndpoint");
    if (kind === "idea" && old?.idea.parentId) {
      const branch = restored.routes.find((b) => b.uid === old.branch.uid);
      if (!branch.stops.some((s) => s.uid === old.idea.parentId)) throw Error("needEndpoint");
    }
  }
  // A branch note can cite a sentence by excerpt ID. Do not let a reused
  // offset in a newer edition silently point at a different quotation.
  const oldIndex = index(before),
    newIndex = index(after),
    result = index(restored);
  const oldNotes = new Set(selected.filter((c) => c.kind === "branch").map((c) => c.old.branch.uid));
  for (const branch of restored.routes) {
    if (!branch.notes?.length) continue;
    const items = oldNotes.has(branch.uid) || !branches.has(branch.uid) ? oldIndex : newIndex;
    const citations = new Map(
      [...items.values()].filter((r) => r.idea.excerptId).map((r) => [r.idea.excerptId, r.idea]),
    );
    for (const note of branch.notes) {
      note.refs = (note.refs || []).map((ref) => {
        const cited = citations.get(ref);
        if (!cited) return ref;
        const next = result.get(cited.uid)?.idea;
        return next?.quote === cited.quote ? next.excerptId : "";
      });
    }
  }
  restored.customized = true;
  if (sources.length > 1) restored.url = "";
  return prepare(restored);
}
