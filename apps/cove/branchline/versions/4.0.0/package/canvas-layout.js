import { positionTree } from "./free-layout.js";
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

function ideaWidth(stop, measure) {
  const style = stop.style || {};
  const status = ["todo", "doing", "done"].includes(stop.status);
  const extra =
    Number(!!style.icon) +
    Number(!!style.important) +
    Number(!!stop.kind || status || !!stop.note) +
    Number(status && stop.kind === "ai");
  const scale = style.size === "large" ? 1.16 : style.size === "small" ? 0.9 : 1;
  return Math.max(
    extraHeight(stop) ? 186 : 0,
    Math.ceil(measure(stop.label) * scale + 40 + extra * 22 + Number(!!stop.sourceId) * 18),
  );
}
export function previewText(stop) {
  if (stop.foldText === false || stop.format === "code" || stop.format === "formula")
    return stop.note || stop.quote || "";
  return "";
}
export const isCover = (value) =>
  typeof value === "string" && /^data:image\/(png|webp|jpeg);base64,/i.test(value);
export function extraHeight(stop) {
  return (
    (isCover(stop.cover) ? 76 : 0) +
    (stop.tags?.length || stop.due || Number.isFinite(stop.progress) ? 27 : 0) +
    (previewText(stop) ? 60 : 0)
  );
}

// Keep the source address separate from visual order. A child can precede
// its parent in storage, and subtopics group the roots of each forest.
function forest(stops, measure) {
  const ideas = stops.map((stop, index) => ({
    stop,
    index,
    width: ideaWidth(stop, measure),
    children: [],
  }));
  const byId = new Map(ideas.filter((n) => n.stop.uid).map((n) => [n.stop.uid, n]));
  const groups = new Map();
  for (const n of ideas) {
    const parent = byId.get(n.stop.parentId);
    if (parent && parent !== n) parent.children.push(n);
  }
  const visited = new Set();
  function visit(n, depth) {
    if (visited.has(n)) return false;
    visited.add(n);
    n.depth = depth;
    n.children = n.children.filter((child) => visit(child, depth + 1));
    n.rows = n.children.reduce((sum, child) => sum + child.rows, 0) || 1;
    return true;
  }
  function root(n) {
    if (!visit(n, 0)) return;
    const name = n.stop.subtopic || "";
    if (!groups.has(name)) groups.set(name, { name, entries: [], rows: 0 });
    const group = groups.get(name);
    group.entries.push(n);
    group.rows += n.rows;
  }
  for (const n of ideas) if (!byId.has(n.stop.parentId)) root(n);
  // Malformed imported cycles should still be visible and editable.
  for (const n of ideas) if (!visited.has(n)) root(n);
  const pitch = Math.max(
    50,
    ...ideas.map((n) => (n.width > 238 ? 62 : 50) + (n.stop.style?.size === "large" ? 8 : 0)),
  );
  // A large photo in one branch should not enlarge every row in the map.
  function size(entry) {
    const extra = extraHeight(entry.stop);
    entry.height = pitch + extra;
    entry.band = Math.max(
      entry.height,
      entry.children.reduce((h, n) => h + size(n), 0),
    );
    return entry.band;
  }
  for (const g of groups.values()) g.height = g.entries.reduce((h, n) => h + size(n), 0);
  return { groups: [...groups.values()], pitch };
}

// Round each turn on the spare lanes outside the tree. These stay separate
// from the solid hierarchy connectors, including across split columns.
function roundedLine(points) {
  const toward = (a, b) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1];
    const k = Math.min(0.5, 13 / Math.max(1, Math.hypot(dx, dy)));
    return [a[0] + k * dx, a[1] + k * dy];
  };
  let path = "M" + points[0];
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i];
    path += " L" + toward(p, points[i - 1]) + " Q" + p + " " + toward(p, points[i + 1]);
  }
  return path + " L" + points.at(-1);
}

const relations = ["cause", "depends", "opposes", "relates"];
function connect(scene, links) {
  const visible = new Map(scene.nodes.filter((n) => n.uid).map((n) => [n.uid, n]));
  const edges = (scene.edges = []);
  const keys = new Set();
  let padLeft = 0,
    padRight = 0,
    padTop = 0;
  for (const { from, to, type, label } of links) {
    const a = visible.get(from),
      b = visible.get(to);
    if (!a || !b || a === b || !relations.includes(type)) continue;
    const gap = 19 + (edges.length % 4) * 6;
    const lane = (n) => {
      if (n.left) {
        padLeft = Math.max(padLeft, gap);
        return -gap;
      }
      padRight = Math.max(padRight, gap);
      return scene.w + gap;
    };
    const port = (n, offset) => {
      const sign = n.left ? -1 : 1;
      const x = n.x + (n.left ? -1 : n.w + 1),
        y = n.y + offset;
      const p = [[x, y]];
      // Reach the margin along a gap between subtrees instead of crossing text.
      if (n.halfBand) {
        p.push([x + 16 * sign, y], [x + 16 * sign, n.y + n.halfBand]);
      }
      p.push([lane(n), p.at(-1)[1]]);
      return p;
    };
    const start = port(a, -5),
      end = port(b, 5);
    if (a.left !== b.left) {
      padTop = Math.max(padTop, gap);
      start.push([start.at(-1)[0], -gap], [end.at(-1)[0], -gap]);
    }
    const [x, y] = end[0];
    const dx = b.left ? -7 : 7;
    const arrow = "M" + (x + dx) + "," + (y - 4) + " L" + x + "," + y + " L" + (x + dx) + "," + (y + 4);
    edges.push({ from: a, to: b, type, label, arrow, d: roundedLine(start.concat(end.reverse())) });
    keys.add(type);
  }
  if (edges.length) {
    scene.legend = [...keys];
    scene.margin = { left: padLeft, top: padTop };
    scene.w += padLeft + padRight;
    scene.legendTop = scene.h + padTop + 4;
    scene.h = scene.legendTop + 30 * Math.ceil(edges.length / Math.max(1, Math.floor(scene.w / 120)));
    for (const n of scene.nodes) {
      n.x += padLeft;
      n.y += padTop;
    }
  }
  return scene;
}

// Nodes, paths, minimap and hit targets all use the same world coordinates.
export function layoutMap(map, { layout, collapsed, focused, route, overview, width, measure }) {
  const nodes = [],
    paths = [];
  const links = Array.isArray(map.relations) ? map.relations : [];
  const branches = map.routes.flatMap((branch, index) => {
    if (focused && route !== index) return [];
    const { groups, pitch } =
      overview || collapsed.has(index) ? { groups: [], pitch: 50 } : forest(branch.stops, measure);
    const height = groups.reduce((sum, g) => sum + g.height, 0);
    return [
      {
        branch,
        index,
        groups,
        pitch,
        height: Math.max(72, height + 10 * (groups.length - 1) + 14),
      },
    ];
  });
  function add(part, i, j, name, x, y, w, left = false, entry) {
    const node = { part, i, j, name, x: left ? x - w : x, y, w, left };
    node.h = part === "source" ? 160 : part === "branch" ? 56 : 48;
    if (entry) {
      node.h = entry.height;
      node.uid = entry.stop.uid;
      node.depth = entry.depth;
    }
    nodes.push(node);
    return node;
  }

  if (layout === "outline") {
    const span = clamp(width - 32 - (links.length ? 38 : 0), 186, 620);
    let y = 0;
    for (const { branch, index: i, groups } of branches) {
      add("branch", i, 0, branch.name, 0, y + 28, span);
      y += 56;
      for (const { name, entries } of groups) {
        if (name) {
          add("group", i, entries[0].index, name, 16, y + 23, span - 16);
          y += 46;
        }
        function row(entry, parent) {
          const { stop, index, depth } = entry;
          const indent = Math.min((name ? 34 : 16) + depth * 17, span - 142);
          const pitch = (stop.style?.size === "large" ? 62 : 52) + extraHeight(stop);
          const node = add(
            "idea",
            i,
            index,
            stop.label,
            indent,
            y + pitch / 2,
            span - indent,
            false,
            entry,
          );
          node.h = pitch;
          if (parent) {
            node.parent = parent;
            const x = node.x - 10;
            paths.push({ node, d: "M" + x + " " + parent.y + " V" + (node.y - 6) + " q0 6 6 6 h4" });
          }
          y += pitch;
          for (const child of entry.children) row(child, node);
        }
        for (const entry of entries) row(entry);
      }
      y += 6;
    }
    return connect({ nodes, paths, w: span, h: y }, links);
  }

  // Keep both columns in source order while balancing their heights.
  const total = branches.reduce((sum, b) => sum + b.height, 0);
  let split = 0,
    first = 0;
  if (layout === "split" && branches.length > 1) {
    do {
      first += branches[split++].height;
    } while (
      split < branches.length - 1 &&
      Math.abs(total / 2 - first - branches[split].height) < Math.abs(total / 2 - first)
    );
  }
  const height = Math.max(176, first, total - first);
  const root = add("source", -1, 0, map.title, -59, height / 2, 118);
  function join(a, b) {
    b.parent = a;
    const overlap = a === root ? 26 : 2;
    const from = b.left ? a.x + overlap : a.x + a.w - overlap;
    const to = b.left ? b.x + b.w : b.x;
    const middle = (from + to) / 2;
    paths.push({ node: b, d: `M${from} ${a.y} C${middle} ${a.y} ${middle} ${b.y} ${to} ${b.y}` });
  }
  const columns = [branches.slice(0, split), branches.slice(split)];
  for (const [side, column] of columns.entries()) {
    const left = side === 0;
    const sign = left ? -1 : 1;
    const gap = split ? 48 : 94;
    const origin = (split ? 116 : 185) * sign;
    const names = column.map(({ branch }) => measure(branch.name));
    const topicWidth = clamp(Math.max(...names) + 94, split ? 144 : 166, split ? 183 : 214);
    let top = (height - (left ? first : total - first)) / 2;
    for (const { branch, index: i, groups, height: band, pitch } of column) {
      const main = add("branch", i, 0, branch.name, origin, top + band / 2, topicWidth, left);
      join(root, main);
      const start = origin + sign * (topicWidth + gap);
      let cursor = top + 7;
      function grow(entry, parent, x) {
        const { band, stop, index, width, children } = entry;
        const node = add(
          "idea",
          i,
          index,
          stop.label,
          x,
          cursor + band / 2,
          clamp(width, 112, 248),
          left,
          entry,
        );
        join(parent, node);
        const end = cursor + band;
        if (children.length) {
          node.halfBand = band / 2;
          cursor += (band - children.reduce((sum, c) => sum + c.band, 0)) / 2;
          for (const child of children) grow(child, node, x + sign * (node.w + 62));
        }
        cursor = end;
      }
      for (const { name, entries, height: sectionHeight } of groups) {
        let anchor = main,
          x = start;
        if (name) {
          anchor = add(
            "group",
            i,
            entries[0].index,
            name,
            start,
            cursor + sectionHeight / 2,
            clamp(measure(name) + 28, 78, 166),
            left,
          );
          join(main, anchor);
          x += sign * (anchor.w + 42);
        }
        for (const entry of entries) grow(entry, anchor, x);
        cursor += 10;
      }
      top += band;
    }
  }
  const min = Math.min(...nodes.map((n) => n.x), -28);
  const max = Math.max(...nodes.map((n) => n.x + n.w), 28);
  for (const n of nodes) n.x -= min;
  const scene = { nodes, paths, w: max - min, h: height, offset: -min };
  return connect(layout === "free" ? positionTree(scene, map) : scene, links);
}

export function fitScale(scene, width, height) {
  return Math.max(0.001, Math.min(1.15, (width - 32) / scene.w, (height - 28) / scene.h));
}
