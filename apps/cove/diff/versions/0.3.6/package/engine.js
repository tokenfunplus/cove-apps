// Comparison is independent of the host. Positions below are zero-based.
export const bytes = (s) => new TextEncoder().encode(s).length;
export const normalize = (s) => s.replace(/\r\n?/g, "\n");
const split = (s) => (s === "" ? [] : s.split("\n"));

// Search a narrow edit band before anchoring large spans. This avoids
// sacrificing a long repeated run to a single out-of-order anchor.
function shortPath(a, b, start, end, from, stop) {
  const m = end - start,
    n = stop - from;
  if (Math.abs(m - n) > 96) return;
  let previous = new Map([[1, 0]]);
  const trace = [];
  for (let depth = 0; depth <= 96; depth++) {
    const row = new Map();
    for (let k = -depth; k <= depth; k += 2) {
      let x =
        k === -depth ||
        (k !== depth && previous.get(k - 1) < previous.get(k + 1))
          ? previous.get(k + 1)
          : previous.get(k - 1) + 1;
      let y = x - k;
      while (x < m && y < n && a[start + x] === b[from + y]) {
        x++;
        y++;
      }
      row.set(k, x);
      if (x === m && y === n) {
        const pairs = [];
        for (let d = depth; d > 0; d--) {
          const prev = trace[d - 1],
            diagonal = x - y;
          const down =
            diagonal === -d ||
            (diagonal !== d && prev.get(diagonal - 1) < prev.get(diagonal + 1));
          const origin = diagonal + (down ? 1 : -1),
            px = prev.get(origin),
            py = px - origin;
          while (x > px && y > py) pairs.push([start + --x, from + --y]);
          x = px;
          y = py;
        }
        while (x && y) pairs.push([start + --x, from + --y]);
        return pairs.reverse();
      }
    }
    trace.push(row);
    previous = row;
  }
}

// Bound the LCS matrix. On larger spans, use ordered unique lines as anchors.
// Repeated lines fall back to occurrence order outside the matrix budget.
function matches(a, b, legacy = false) {
  const pairs = [];
  let budget = 2_000_000;
  function visit(i, end, j, stop, depth) {
    while (i < end && j < stop && a[i] === b[j]) pairs.push([i++, j++]);
    let tail = 0;
    while (i < end && j < stop && a[end - 1] === b[stop - 1]) {
      end--;
      stop--;
      tail++;
    }
    const m = end - i,
      n = stop - j;
    if (m && n && m * n <= budget && m * n <= 500_000) {
      budget -= m * n;
      const w = n + 1,
        d = new Uint32Array((m + 1) * w);
      for (let x = m - 1; x >= 0; x--)
        for (let y = n - 1; y >= 0; y--) {
          const p = x * w + y;
          d[p] =
            a[i + x] === b[j + y]
              ? 1 + d[p + w + 1]
              : Math.max(d[p + w], d[p + 1]);
        }
      for (let x = 0, y = 0; x < m && y < n; ) {
        if (a[i + x] === b[j + y]) pairs.push([i + x++, j + y++]);
        else if (d[(x + 1) * w + y] >= d[x * w + y + 1]) x++;
        else y++;
      }
    } else if (m && n && depth < 8) {
      const path =
        !legacy && m * n > 500000 && shortPath(a, b, i, end, j, stop);
      if (path) {
        for (const pair of path) pairs.push(pair);
        for (let k = 0; k < tail; k++) pairs.push([end + k, stop + k]);
        return;
      }
      const unique = (arr, l, r) => {
        const map = new Map();
        for (; l < r; l++) map.set(arr[l], map.has(arr[l]) ? -1 : l);
        return map;
      };
      const aa = unique(a, i, end),
        bb = unique(b, j, stop),
        chain = [];
      for (const [key, x] of aa) {
        const y = bb.get(key);
        if (x < 0 || y === undefined || y < 0) continue;
        let l = 0,
          r = chain.length;
        while (l < r) {
          const p = (l + r) >> 1;
          if (chain[p].y < y) l = p + 1;
          else r = p;
        }
        chain[l] = { x, y, prev: chain[l - 1] };
      }
      const anchors = [];
      for (let t = chain.at(-1); t; t = t.prev) anchors.push(t);
      for (const { x, y } of anchors.reverse()) {
        visit(i, x, j, y, depth + 1);
        pairs.push([x, y]);
        i = x + 1;
        j = y + 1;
      }
      if (anchors.length) visit(i, end, j, stop, depth + 1);
      else if (legacy !== true) {
        // Use occurrence order for repeated runs with no unique anchors.
        // Visit each position at most once, even on all-identical input.
        const positions = new Map();
        for (let y = j; y < stop; y++) {
          if (!positions.has(b[y])) positions.set(b[y], { list: [], next: 0 });
          positions.get(b[y]).list.push(y);
        }
        for (let x = i; x < end; x++) {
          const slot = positions.get(a[x]);
          if (!slot) continue;
          while (slot.list[slot.next] < j) slot.next++;
          if (slot.next === slot.list.length) continue;
          const y = slot.list[slot.next++];
          pairs.push([x, y]);
          j = y + 1;
        }
      }
    }
    for (let k = 0; k < tail; k++) pairs.push([end + k, stop + k]);
  }
  visit(0, a.length, 0, b.length, 0);
  return pairs;
}

// Sort object keys without converting number literals through IEEE 754.
// Validate syntax first, then format tokens. Duplicate keys are ambiguous.
export function jsonLines(source, leaves) {
  const s = source.replace(/^\uFEFF/, "");
  JSON.parse(s);
  const tokens = s.match(/"(?:[^"\\]|\\.)*"|[^\s,\[\]{}:]+|[,\[\]{}:]/g);
  let pos = 0;
  function read(depth, path) {
    if (depth > 64) throw Error("depth");
    const front = tokens[pos++],
      obj = front === "{";
    if (!obj && front !== "[") {
      if (leaves) leaves.set(path, front);
      return front;
    }
    const close = obj ? "}" : "]",
      items = [],
      keys = new Set();
    while (tokens[pos] !== close) {
      let key = "";
      if (obj) {
        key = JSON.parse(tokens[pos]);
        pos += 2;
        if (keys.has(key)) throw Error("duplicate");
        keys.add(key);
      }
      const next = leaves
        ? path +
          (obj
            ? /^[A-Za-z_$][\w$]*$/.test(key)
              ? "." + key
              : "[" + JSON.stringify(key) + "]"
            : "[" + items.length + "]")
        : "";
      if (next.length > 600 || leaves?.size > 30000) throw Error("path");
      const value = read(depth + 1, next);
      items.push({
        key,
        value: obj ? JSON.stringify(key) + ": " + value : value,
      });
      if (tokens[pos] === ",") pos++;
    }
    pos++;
    if (!items.length) {
      if (leaves) leaves.set(path, front + close);
      return front + close;
    }
    if (obj) items.sort((x, y) => (x.key < y.key ? -1 : x.key > y.key ? 1 : 0));
    const pad = "  ".repeat(depth),
      sep = "\n" + pad + "  ";
    return (
      front +
      sep +
      items.map((t) => t.value).join("," + sep) +
      "\n" +
      pad +
      close
    );
  }
  return read(0, "$");
}

const field = (line) =>
  line.match(/^\s*["']?([\p{L}_][\p{L}\p{N}_.-]*)["']?\s*[:=：]/u)?.[1];

// Only match across unchanged lines in a flat list of unique assignments.
// Do not bind repeated names from independent sections or text paragraphs.
function assignmentKeys(lines) {
  const names = new Set();
  for (const line of lines) {
    if (/^\s*(?:[#;]|$)/.test(line)) continue;
    const name = field(line);
    if (!name || names.has(name) || /^\s*[\w.-]+\s*=[=>]/.test(line)) return;
    names.add(name);
  }
  return names;
}
export function compare(
  before,
  after,
  options = {},
  legacy = false,
  legacyKeys = false,
) {
  const prepare = (s, side) => {
    s = normalize(s);
    if (bytes(s) > 1048576) throw Error("size");
    if (options.json) {
      try {
        s = jsonLines(s);
      } catch {
        throw Error("json" + side);
      }
    }
    const lines = split(s);
    if (lines.length > 30000 || s.length > 2000000) throw Error("lines");
    return lines;
  };
  const a = prepare(before, 0),
    b = prepare(after, 1);
  const key = (s) => {
    if (options.json) return s;
    if (options.space) s = s.trim().replace(/\s+/gu, " ");
    return options.fold ? s.toLowerCase() : s;
  };
  const blocks = [],
    changes = [];
  let i = 0,
    j = 0,
    added = 0,
    removed = 0;
  for (const [x, y] of [
    ...matches(a.map(key), b.map(key), legacy === 4 ? false : legacy),
    [a.length, b.length],
  ]) {
    if (i < x || j < y) {
      const c = {
        i,
        j,
        left: a.slice(i, x),
        right: b.slice(j, y),
        id: changes.length,
      };
      removed += x - i;
      added += y - j;
      blocks.push(c);
      changes.push(c);
    }
    if (x < a.length) {
      let last = blocks.at(-1);
      if (!last || last.id !== undefined) {
        last = { i: x, j: y, left: [], right: [] };
        blocks.push(last);
      }
      last.left.push(a[x]);
      last.right.push(b[y]);
    }
    i = x + 1;
    j = y + 1;
  }
  if (legacy === true) return { blocks, changes, added, removed, a, b };
  // Only link whole, nonblank runs with one unambiguous counterpart.
  const moves = new Map();
  for (const c of changes) {
    if (c.left.length && c.right.length) continue;
    const raw = [...c.left, ...c.right].join("\n");
    if (!raw.trim()) continue;
    if (!moves.has(raw)) moves.set(raw, []);
    moves.get(raw).push(c);
  }
  for (const group of moves.values()) {
    if (group.length !== 2 || !!group[0].left.length === !!group[1].left.length)
      continue;
    group[0].peer = group[1];
    group[1].peer = group[0];
  }
  const leftKeys = !options.json && assignmentKeys(a);
  const rightKeys = leftKeys && assignmentKeys(b);
  const sharedKeys =
    rightKeys && new Set([...leftKeys].filter((k) => rightKeys.has(k)));
  const flat = !legacy && !legacyKeys && sharedKeys?.size;
  const movedFields = new Map();
  const rows = [],
    edits = [];
  for (const c of blocks) {
    if (c.id === undefined) {
      rows.push(c);
      continue;
    }
    const legacyId = c.id;
    const insert = (r) => {
      // The ordinary matcher may put the old and new value of a key
      // on opposite sides of an unchanged line.
      if (flat && !r.peer && r.left.length + r.right.length === 1) {
        const key = field(r.left[0] ?? r.right[0]);
        if (sharedKeys.has(key)) {
          const peer = movedFields.get(key);
          if (peer) {
            peer.peer = r;
            r.peer = peer;
          } else movedFields.set(key, r);
        }
      }
      r.id = edits.length;
      r.group = legacyId;
      edits.push(r);
      rows.push(r);
    };
    if (c.peer) {
      insert(c);
      continue;
    }
    // A removal can offset an insertion even in an equal-length block.
    // Mode 4 preserves the indices of older saved review decisions.
    if (
      (!legacy || (legacy === 4 && c.left.length !== c.right.length)) &&
      c.left.length &&
      c.right.length
    ) {
      // In a verified flat file, comments and blank lines must not make
      // this block fall back to positional pairing of unrelated keys.
      const label = flat ? (line) => field(line) ?? "" : field;
      const l = c.left.map(label),
        r = c.right.map(label);
      if (
        flat ||
        (l.every(Boolean) &&
          r.every(Boolean) &&
          new Set(l).size === l.length &&
          new Set(r).size === r.length)
      ) {
        const anchors = matches(l, r);
        if (
          anchors.length ||
          (flat && [...l, ...r].some((k) => sharedKeys.has(k)))
        ) {
          let x = 0,
            y = 0;
          const displaced = new Map();
          const pair = (takeLeft, takeRight) => {
            const name = takeLeft ? l[x] : r[y];
            const row = {
              i: c.i + x,
              j: c.j + y,
              left: takeLeft ? [c.left[x++]] : [],
              right: takeRight ? [c.right[y++]] : [],
            };
            insert(row);
            // If keys cross, both ends must use the same baseline.
            if (!flat && !legacy && takeLeft !== takeRight) {
              const peer = displaced.get(name);
              if (peer) {
                peer.peer = row;
                row.peer = peer;
              } else displaced.set(name, row);
            }
          };
          for (const [u, v] of [...anchors, [l.length, r.length]]) {
            if (legacy) {
              while (x < u || y < v) pair(x < u, y < v);
            } else {
              while (x < u) pair(true, false);
              while (y < v) pair(false, true);
            }
            if (x < l.length) pair(true, true);
          }
          continue;
        }
      }
    }
    for (let k = 0; k < Math.max(c.left.length, c.right.length); k++) {
      insert({
        i: c.i + Math.min(k, c.left.length),
        j: c.j + Math.min(k, c.right.length),
        left: c.left.slice(k, k + 1),
        right: c.right.slice(k, k + 1),
      });
    }
  }
  for (const c of edits)
    if (c.peer) {
      c.link = c.peer.id;
      delete c.peer;
    }
  return { blocks: rows, changes: edits, added, removed, a, b, sharedKeys };
}

export function invalidAssignment(diff, text) {
  if (!diff.sharedKeys?.size) return false;
  const seen = new Set();
  for (const line of text.split("\n")) {
    const name = field(line);
    if (!diff.sharedKeys.has(name)) continue;
    if (seen.has(name)) return true;
    seen.add(name);
  }
  return seen.size !== diff.sharedKeys.size;
}

export function merged(diff, original) {
  return diff.blocks
    .flatMap((c) => (original.has(c.id) ? c.left : c.right))
    .join("\n");
}

const diagram = /(?:(?!\p{Script=Han})[\p{L}\p{N}\p{M}_])+|\s+|./gu;
// Keep punctuation separate, and segment CJK even when spaces are absent.
export function highlights(a, b) {
  if (a === undefined || b === undefined || a.length + b.length > 4000)
    return [[[a, false]], [[b, false]]];
  const aa = a.match(diagram) ?? [],
    bb = b.match(diagram) ?? [];
  const common = matches(aa, bb);
  function paint(tokens, side) {
    const keep = new Set(common.map((pair) => pair[side])),
      runs = [];
    tokens.forEach((token, i) => {
      const marked = !keep.has(i);
      if (runs.at(-1)?.[1] === marked) runs.at(-1)[0] += token;
      else runs.push([token, marked]);
    });
    return runs;
  }
  return [paint(aa, 0), paint(bb, 1)];
}

export function excerpt(c) {
  return [
    ...c.left.map((v) => "- " + v.replaceAll("\n", "\n- ")),
    ...c.right.map((v) => "+ " + v.replaceAll("\n", "\n+ ")),
  ].join("\n");
}
export function parseItem(item) {
  if (
    !item ||
    typeof item.content !== "string" ||
    typeof item.label !== "string" ||
    bytes(item.content) > 16384
  )
    return null;
  const left = [],
    right = [];
  for (const line of item.content.split("\n")) {
    if (line.startsWith("- ") && !right.length) left.push(line.slice(2));
    else if (line.startsWith("+ ")) right.push(line.slice(2));
    else return null;
  }
  const detail = typeof item.detail === "string" ? item.detail : "";
  // A frozen table summary travels with its selected record. Inline views
  // have no access to the live table, including its column names.
  if (/^(?:Record |记录 |记录顺序)/.test(detail)) {
    const [range, summary] = detail.split("\n");
    return {
      left,
      right,
      label: item.label,
      detail: range,
      record: summary || range,
    };
  }
  return { left, right, label: item.label, detail };
}
export const chatLimit = 100,
  chatBudget = 60000;
export function candidateSize(item) {
  // Go can escape HTML-sensitive characters when serializing the selection.
  const size =
    bytes(JSON.stringify(item).replace(/[<>&\u2028\u2029]/g, "\\u0000")) + 1;
  return size > 15000 ? Infinity : size;
}
// Include the active block first. Keep records intact, even near a budget.
export function candidates(changes, start, describe) {
  const items = [];
  let remaining = chatBudget;
  for (let k = 0; k < Math.min(chatLimit, changes.length); k++) {
    const c = changes[(start + k) % changes.length];
    const item = { ...describe(c), content: excerpt(c) };
    const size = candidateSize(item);
    if (!Number.isFinite(size) || c.left.length + c.right.length > 3900) {
      if (!items.length) throw Error("large");
      break;
    }
    if (size > remaining) break;
    remaining -= size;
    items.push(item);
  }
  return { items };
}
