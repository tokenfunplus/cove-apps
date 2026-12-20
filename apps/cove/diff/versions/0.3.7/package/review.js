import { compare, merged } from "./engine.js";
import { detect, keyedDiff, sourceTable } from "./formats.js";

export const rules = (o) =>
  [o.json, o.fold, o.space].map(Boolean).join("/") +
  "/" +
  (o.purpose || "") +
  "/" +
  (o.tableMode || "auto");
function initial(doc, legacy = false) {
  // Only trust an explicit key choice for these exact inputs. A new
  // comparison never inherits this hint from its predecessor.
  if (
    !legacy &&
    (doc.options.tableMode === "keyed" ||
      Object.keys(doc.profiles ?? {}).some((key) => key.endsWith("/keyed")))
  )
    doc = { ...doc, confirmedTable: true };
  // A prior pick or restore point may refer to a pair that is now three
  // separate edits. Keep those IDs stable, including across a rule change.
  if (
    doc.legacyKeys === undefined &&
    doc.review &&
    doc.schema >= 3 &&
    (Object.keys(doc.review.decisions ?? {}).length ||
      doc.points?.length ||
      Object.keys(doc.profiles ?? {}).length)
  )
    doc = { ...doc, legacyFields: doc.legacyFields ?? true, legacyKeys: true };
  const plain = compare(
    ...doc.texts,
    doc.options,
    doc.legacyFields ? 4 : false,
    !!doc.legacyKeys,
  );
  let preview = detect({ ...doc, names: doc.names || [] }, legacy);
  // An existing v3 table is evidence of how its decisions were indexed.
  // Do not broaden detection for newly pasted code or prose.
  if (
    !legacy &&
    doc.schema === 3 &&
    doc.review &&
    !preview &&
    !doc.options.json &&
    doc.options.purpose !== "prompt"
  ) {
    const prior = sourceTable(doc, true);
    if (prior && keyedDiff(prior)) {
      doc = { ...doc, legacyTable: true };
      preview = sourceTable(doc);
    }
  }
  // Validation follows a known schema even when review is by line. It
  // must never turn an existing text profile into a keyed decision list.
  let table = preview?.kind === "table" ? preview : null;
  if (!table && !doc.options.json) {
    if (doc.confirmedTable)
      table = sourceTable({
        ...doc,
        options: { ...doc.options, tableMode: "keyed" },
      });
    else if (
      doc.options.purpose === "prompt" ||
      doc.options.tableMode === "lines"
    )
      table = sourceTable(doc);
  }
  const diff =
    (preview?.kind === "table" &&
      keyedDiff(preview, legacy ? {} : doc.options)) ||
    plain;
  if (
    !legacy &&
    doc.options.tableMode === "keyed" &&
    !doc.options.json &&
    doc.options.purpose !== "prompt" &&
    !diff.table
  )
    throw Error("table");
  return {
    doc,
    preview,
    table,
    diff,
    baseline: "new",
    decisions: {},
    active: 0,
    page: 0,
    past: [],
    future: [],
    profiles: {},
    points: [],
  };
}

// Version 3 inferred tables more broadly and used the raw record for
// case/space comparisons. Recreate its old indices before migrating picks.
function restoreState(view, state) {
  if (!state.legacyRows) {
    Object.assign(view, state);
    return;
  }
  const old = Object.assign(initial(view.doc, true), state);
  transfer(old, view, true);
  const original = output(old);
  if (original !== output(view)) view.manual = original;
}
export function prepare(doc) {
  const view = initial(doc),
    { diff } = view;
  if (doc.review) {
    if (doc.schema === 4) {
      Object.assign(view, doc.review);
      if (doc.patch) {
        const base = draftBase(view);
        const parts = draftParts(doc.patch, base.length);
        view.manual = parts
          .map((p) => (typeof p === "string" ? p : base.slice(...p)))
          .join("");
        view.doc.lastDraft = view.manual;
      }
      view.profiles = doc.profiles || {};
      view.points = doc.points || [];
    } else if (doc.schema === 3) {
      const mark = (state) => ({ ...state, legacyRows: true });
      restoreState(view, mark(doc.review));
      // Convert inactive drafts only when opened, including their old row order.
      for (const [key, state] of Object.entries(doc.profiles || {}))
        view.profiles[key + "/" + (doc.options.purpose || "") + "/auto"] =
          mark(state);
      view.points = (doc.points || []).map((p) => ({
        ...p,
        state: mark(p.state),
      }));
    } else {
      // v2 review IDs belong to the previous alignment, never to a re-sorted table.
      const old = {
        doc,
        diff: compare(...doc.texts, doc.options, 2),
        ...doc.review,
      };
      transfer(old, view, true);
      if (output(view) !== output(old)) view.manual = output(old);
    }
  }
  if (!diff.changes[view.active]) view.active = 0;
  if (doc.selected?.length && !doc.review) {
    const old = compare(...doc.texts, doc.options, true);
    const selected = new Set(doc.selected);
    for (const c of diff.changes) {
      const prev = old.changes[c.group];
      if (
        prev &&
        selected.has(prev.id) &&
        prev.i <= c.i &&
        prev.j <= c.j &&
        prev.i + prev.left.length >= c.i + c.left.length &&
        prev.j + prev.right.length >= c.j + c.right.length
      )
        decide(view, c.id, { pick: "old" });
    }
    const expected = merged(old, selected);
    if (output(view) !== expected) view.manual = expected;
  }
  return view;
}

export const current = (v) => v.diff.changes[v.active];
export const status = (v, id = v.active) => v.decisions[id] ?? {};
export const remaining = (v) =>
  v.diff.changes.filter((c) => !status(v, c.id).pick).length;
export function snapshot(v) {
  return {
    active: v.active,
    decisions: v.decisions,
    manual: v.manual,
    baseline: v.baseline || "new",
  };
}
// Callers replace records, so undo snapshots can share unchanged content.
export function checkpoint(v) {
  v.past.push(snapshot(v));
  while (
    v.past.length > 40 ||
    (v.past.length > 2 &&
      v.past.reduce(
        (n, s) =>
          n + Object.keys(s.decisions).length * 40 + (s.manual?.length || 0),
        0,
      ) > 8000000)
  )
    v.past.shift();
  v.decisions = { ...v.decisions };
  v.future = [];
}
export function undo(v, redo = false) {
  const [src, dst] = redo ? [v.future, v.past] : [v.past, v.future];
  if (!src.length) return;
  dst.push(snapshot(v));
  Object.assign(v, src.pop());
}
export function decide(v, id, fields) {
  const c = v.diff.changes[id];
  if (!c) return;
  if (c.link !== undefined && ["both", "custom"].includes(fields.pick))
    throw Error("move");
  for (const key of [id, c.link]) {
    if (key === undefined) continue;
    const d = { ...v.decisions[key], ...fields };
    if (d.pick !== "custom") delete d.text;
    if (!d.flag && !d.pick && !d.note) delete v.decisions[key];
    else v.decisions[key] = d;
  }
}
export function chosen(v, c) {
  if (c.id === undefined) return v.baseline === "old" ? c.left : c.right;
  const d = status(v, c.id);
  if (d.pick === "old") return c.left;
  if (d.pick === "both") return [...c.left, ...c.right];
  if (d.pick === "custom") return d.text === "" ? [] : d.text.split("\n");
  return c.right;
}
export function result(v) {
  if (v.manual !== undefined) return { text: v.manual };
  const { table, blocks, ordered } = v.diff;
  const old = v.baseline === "old";
  const records = table
    ? [blocks[0], ...(old ? v.diff.originalOrder : ordered)]
    : blocks;
  const lines = [];
  let position = 0,
    start = 0,
    end = 0;
  for (const block of records) {
    const text = chosen(v, block);
    if (block.id === v.active) {
      start = position;
      end = start + text.join("\n").length;
    }
    for (const line of text) {
      lines.push(line);
      position += line.length + 1;
    }
  }
  if (table && (old ? table.a : table.b).trailing) lines.push("");
  return { text: lines.join("\n"), start, end };
}
export const output = (v) => result(v).text;

// The patch is always relative to the last full revision, never to the last
// keystroke. A skipped intermediate write cannot invalidate its successor.
function draftBase(v) {
  const doc = v.doc;
  return (
    doc.review.manual ??
    (doc.baseText ??= output({ ...v, ...doc.review, manual: undefined }))
  );
}
// Older drafts store a single [prefix, suffix, replacement]. For edits
// far apart, keep ordered spans of the immutable base and literal inserts.
function draftParts(patch, size) {
  if (Array.isArray(patch)) {
    const [head, tail, text] = patch;
    if (
      !Number.isSafeInteger(head) ||
      !Number.isSafeInteger(tail) ||
      head < 0 ||
      tail < 0 ||
      head + tail > size ||
      typeof text !== "string"
    )
      throw Error("draft");
    return [[0, head], text, [size - tail, size]];
  }
  if (!Array.isArray(patch?.parts)) throw Error("draft");
  let end = 0;
  for (const p of patch.parts) {
    if (typeof p === "string") continue;
    if (
      !Array.isArray(p) ||
      p.length !== 2 ||
      !p.every(Number.isSafeInteger) ||
      p[0] < end ||
      p[0] >= p[1] ||
      p[1] > size
    )
      throw Error("draft");
    end = p[1];
  }
  return patch.parts;
}

function splice(base, text) {
  const n = Math.min(base.length, text.length);
  let head = 0,
    tail = 0;
  while (head < n && base.charCodeAt(head) === text.charCodeAt(head)) head++;
  while (
    tail < n - head &&
    base.charCodeAt(base.length - tail - 1) ===
      text.charCodeAt(text.length - tail - 1)
  )
    tail++;
  return [head, tail, text.slice(head, text.length - tail)];
}

export function draftPatch(v) {
  const { manual: text, doc } = v,
    limit = 12000;
  if (text.length <= limit) return [0, 0, text];
  const base = draftBase(v);
  const direct = splice(base, text);
  if (direct[2].length <= limit) return direct;
  if (!doc.patch || doc.lastDraft === undefined) return null;
  const [head, tail, insert] = splice(doc.lastDraft, text);
  if (insert.length > limit) return null;
  const previous = draftParts(doc.patch, base.length),
    parts = [];
  let cost = 0;
  function add(p) {
    const last = parts.at(-1);
    if (typeof p === "string") {
      if (!p.length) return;
      cost += p.length;
      if (typeof last === "string") parts[parts.length - 1] += p;
      else parts.push(p);
    } else if (Array.isArray(last) && last[1] === p[0]) last[1] = p[1];
    else {
      cost += 24;
      parts.push(p);
    }
  }
  function retain(start, end) {
    let at = 0;
    for (const p of previous) {
      const literal = typeof p === "string";
      const length = literal ? p.length : p[1] - p[0];
      const lo = Math.max(0, start - at),
        hi = Math.min(length, end - at);
      if (lo < hi) add(literal ? p.slice(lo, hi) : [p[0] + lo, p[0] + hi]);
      at += length;
      if (at >= end) break;
    }
  }
  retain(0, head);
  add(insert);
  retain(doc.lastDraft.length - tail, doc.lastDraft.length);
  return cost <= limit ? { parts } : null;
}
export function bulk(v, ids, pick, whole) {
  if (whole) v.baseline = pick;
  for (const id of ids) decide(v, id, { pick });
}

function contextual(v, c) {
  // Include nearby unchanged text on both sides when moving between inputs.
  const previous = (lines, i) => {
    for (let k = i - 1; k >= Math.max(i - 6, 0); k--)
      if (lines[k].trim()) return lines[k];
  };
  const next = v.diff.changes[c.id + 1];
  const follows =
    next && next.i === c.i + c.left.length && next.j === c.j + c.right.length;
  return [
    previous(v.diff.a, c.i),
    previous(v.diff.b, c.j),
    follows ? undefined : v.diff.a[c.i + c.left.length],
    follows ? undefined : v.diff.b[c.j + c.right.length],
  ];
}
// A repeated template can contain just one changed line, even when its
// original value occurs in several sections. Check the full source, not
// only the set of changed rows. Build each index once per re-comparison.
function identities(lines) {
  const counts = new Map(),
    sections = [],
    headings = [];
  let section = "";
  for (const line of lines) {
    const heading = line.match(/^(#{1,6})\s+(.+)|^\[([^\]]+)\]\s*$/);
    if (heading) {
      const level = heading[1]?.length || 1;
      headings.length = level - 1;
      headings.push(line.trim());
      section = headings.join("\n");
    }
    sections.push(section);
    counts.set(line, (counts.get(line) || 0) + 1);
  }
  return { counts, sections };
}
function compatibleSources(a, b) {
  if (!!a.diff.table !== !!b.diff.table) return false;
  if (!a.table || !b.table) return !a.table && !b.table;
  return (
    a.table.sep === b.table.sep &&
    ["a", "b"].every(
      (side) =>
        JSON.stringify(a.table[side].header) ===
        JSON.stringify(b.table[side].header),
    )
  );
}
export function transfer(old, next, migrating = false) {
  const same = old.doc.texts.every((text, i) => text === next.doc.texts[i]);
  const compatible = compatibleSources(old, next);
  const identical =
    compatible && same && rules(old.doc.options) === rules(next.doc.options);
  if (
    !compatible ||
    (!migrating &&
      ((old.doc.options.purpose || "") !== (next.doc.options.purpose || "") ||
        !!old.doc.options.json !== !!next.doc.options.json))
  )
    return;
  if (
    identical &&
    !migrating &&
    !!old.doc.legacyFields === !!next.doc.legacyFields &&
    !!old.doc.legacyKeys === !!next.doc.legacyKeys
  ) {
    Object.assign(next, snapshot(old));
    next.points = [...old.points];
    next.profiles = { ...old.profiles };
    return;
  }
  if (
    migrating &&
    old.diff.changes.length === next.diff.changes.length &&
    old.diff.changes.every(
      (c, i) =>
        c.link === next.diff.changes[i].link &&
        signature(c) === signature(next.diff.changes[i]),
    )
  ) {
    Object.assign(next, snapshot(old));
    return;
  }
  function signature(c) {
    return JSON.stringify([c.left, c.right, c.link !== undefined]);
  }
  const index = (v) => {
    const map = new Map();
    for (const c of v.diff.changes) {
      const key = signature(c);
      map.set(key, map.has(key) ? null : c.id);
    }
    return map;
  };
  if (!same && (old.preview?.kind === "json" || next.preview?.kind === "json"))
    return;
  const ids =
    same || old.diff.table
      ? null
      : [old, next].map((v) => [identities(v.diff.a), identities(v.diff.b)]);
  const source = index(old),
    target = index(next),
    matched = new Map();
  for (const [key, id] of target) {
    const prev = source.get(key);
    if (id == null || prev == null) continue;
    if (ids) {
      const before = old.diff.changes[prev],
        after = next.diff.changes[id];
      if (
        ["left", "right"].some((side, i) => {
          const at = i ? "j" : "i";
          return before[side].some(
            (line, k) =>
              !line.trim() ||
              ids[0][i].counts.get(line) !== 1 ||
              ids[1][i].counts.get(line) !== 1 ||
              ids[0][i].sections[before[at] + k] !==
                ids[1][i].sections[after[at] + k],
          );
        })
      )
        continue;
      const a = contextual(old, old.diff.changes[prev]),
        b = contextual(next, next.diff.changes[id]);
      if (
        a.length !== b.length ||
        a.some((x, i) => x !== undefined && b[i] !== undefined && b[i] !== x)
      )
        continue;
    }
    matched.set(id, prev);
  }
  // Moves share a single decision. Both ends must still correspond, including
  // their section and surrounding context, before either end can inherit it.
  for (const [id, prev] of matched) {
    const other = next.diff.changes[id].link;
    if (
      other !== undefined &&
      matched.get(other) !== old.diff.changes[prev].link
    )
      continue;
    if (old.decisions[prev]) decide(next, id, old.decisions[prev]);
    if (prev === old.active) next.active = id;
  }
}
export function pin(v, reason = "saved", source = v) {
  const point = {
    options: source.doc.options,
    state: snapshot(source),
    reason,
    at: Date.now(),
  };
  v.points = [point, ...v.points].slice(0, 5);
}
export function switchRules(v, options, restore) {
  const prev = rules(v.doc.options),
    key = rules(options);
  const next = initial({ ...v.doc, options, selected: [], review: undefined });
  const profiles = { ...v.profiles, [prev]: snapshot(v) };
  const saved = restore ?? profiles[key];
  if (saved) restoreState(next, saved);
  else transfer(v, next);
  delete profiles[key];
  next.profiles = profiles;
  next.points = v.points;
  pin(next, restore ? "restore" : "rules", v);
  return next;
}
