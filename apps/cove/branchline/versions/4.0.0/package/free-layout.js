// Positions are world coordinates relative to the map root, never viewport
// pixels. Zoom, focus, the minimap and label width can all change independently.
const finite = (n) => Number.isFinite(n) && Math.abs(n) <= 1000000;
export const usablePosition = (p) => p && finite(p.x) && finite(p.y);
export const itemOf = (map, n) =>
  n.part === "branch" ? map.routes[n.i] : n.part === "idea" ? map.routes[n.i].stops[n.j] : null;

export function positionTree(scene, map) {
  const { nodes, paths } = scene;
  const root = nodes[0];
  const originX = root.x + root.w / 2,
    originY = root.y;
  // Reserve every saved card first so new siblings can settle in free space
  // without moving any prior work, including positions outside the viewport.
  const occupied = [{ x: 0, y: 0, w: root.w, h: root.h }];
  for (const n of nodes) {
    const point = itemOf(map, n)?.position;
    if (usablePosition(point)) occupied.push({ ...point, w: n.w, h: n.h });
  }
  // Subtopic headings are virtual. Their position follows the children's
  // center so dragging the whole group does not detach its heading.
  const headings = new Map();
  for (const n of nodes) {
    if (n.parent?.part !== "group") continue;
    const point = itemOf(map, n)?.position;
    if (!usablePosition(point)) continue;
    const box = headings.get(n.parent) || { minX: Infinity, minY: Infinity, maxY: -Infinity };
    box.minX = Math.min(box.minX, point.x - n.w / 2);
    box.minY = Math.min(box.minY, point.y - n.h / 2);
    box.maxY = Math.max(box.maxY, point.y + n.h / 2);
    headings.set(n.parent, box);
  }
  // Apply a parent's displacement to newly inserted, unplaced descendants.
  // Explicit placements stay stable across title edits and branch folding.
  for (const n of nodes) {
    const point = itemOf(map, n)?.position;
    const autoX = n.x + n.w / 2 - originX,
      autoY = n.y - originY;
    const box = headings.get(n);
    const x = usablePosition(point)
      ? point.x
      : box
        ? box.minX - 42 - n.w / 2
        : autoX + (n.parent?.shiftX || 0);
    let y = usablePosition(point)
      ? point.y
      : box
        ? (box.minY + box.maxY) / 2
        : autoY + (n.parent?.shiftY || 0);
    if (n !== root && !usablePosition(point)) {
      const column = occupied
        .filter((card) => Math.abs(x - card.x) < (card.w + n.w) / 2)
        .sort((a, b) => a.y - a.h / 2 - (b.y - b.h / 2));
      for (const card of column) {
        if (Math.abs(card.y - y) < (card.h + n.h) / 2) y = card.y + (card.h + n.h) / 2;
      }
      occupied.push({ x, y, w: n.w, h: n.h });
    }
    n.shiftX = x - autoX;
    n.shiftY = y - autoY;
    n.x = x - n.w / 2;
    n.y = y;
  }
  const left = 12 - Math.min(...nodes.map((n) => n.x));
  const top = 12 - Math.min(...nodes.map((n) => n.y - (n.h || 50) / 2));
  for (const n of nodes) {
    n.x += left;
    n.y += top;
  }
  scene.w = Math.max(...nodes.map((n) => n.x + n.w)) + 12;
  scene.h = Math.max(...nodes.map((n) => n.y + (n.h || 50) / 2)) + 12;
  scene.offset = 0;
  for (const path of paths) {
    const b = path.node,
      a = b.parent;
    const dx = b.x + b.w / 2 - a.x - a.w / 2;
    b.left = dx < 0;
    b.halfBand = 0;
    // Side ports switch to vertical ports for stacked notes.
    if (Math.abs(dx) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) > Math.max(48, (a.h + b.h) / 2)) {
      const sign = b.y > a.y ? 1 : -1;
      const ax = a.x + a.w / 2,
        bx = b.x + b.w / 2;
      const ay = a.y + sign * (a.part === "source" ? 53 : a.h / 2 - 6),
        by = b.y - sign * (b.h / 2 - 6);
      const mid = (ay + by) / 2;
      path.d = "M" + ax + " " + ay + " C" + ax + " " + mid + " " + bx + " " + mid + " " + bx + " " + by;
    } else {
      const ax = a.x + (dx < 0 ? 0 : a.w),
        bx = b.x + (dx < 0 ? b.w : 0);
      const mid = (ax + bx) / 2;
      path.d =
        "M" + ax + " " + a.y + " C" + mid + " " + a.y + " " + mid + " " + b.y + " " + bx + " " + b.y;
    }
  }
  return scene;
}

export function origin(scene) {
  const n = scene.nodes.find((n) => n.part === "source");
  return n ? { x: n.x + n.w / 2, y: n.y } : { x: 0, y: 0 };
}
export function center(scene, n) {
  const o = origin(scene);
  return { x: n.x + n.w / 2 - o.x, y: n.y - o.y };
}
export function descendants(scene, node) {
  const moving = new Set([node]);
  for (const n of scene.nodes) if (moving.has(n.parent)) moving.add(n);
  return moving;
}

export function magnet(scene, node, moving, delta, threshold) {
  // Snap to nearby alignment axes first, then to the canvas grid.
  const x = node.x + node.w / 2 + delta.x,
    y = node.y + delta.y;
  let sx, sy;
  for (const n of scene.nodes) {
    if (moving.has(n)) continue;
    const tx = n.x + n.w / 2,
      ty = n.y;
    if (Math.abs(tx - x) < threshold && (sx == null || Math.abs(tx - x) < Math.abs(sx - x))) sx = tx;
    if (Math.abs(ty - y) < threshold && (sy == null || Math.abs(ty - y) < Math.abs(sy - y))) sy = ty;
  }
  const o = origin(scene),
    round = (p, start) => Math.round((p - start) / 10) * 10 + start;
  return { dx: (sx ?? round(x, o.x)) - x + delta.x, dy: (sy ?? round(y, o.y)) - y + delta.y, sx, sy };
}

// Capture the visible scene in one immutable edit. The source and virtual
// subtopic headings have no separate data record and cannot steal a UID.
export function place(map, scene, moving, dx, dy, pin) {
  const routes = map.routes.map((r) => ({ ...r, stops: r.stops.slice() }));
  const o = origin(scene);
  for (const n of scene.nodes) {
    const record = itemOf(map, n);
    if (!record) continue;
    const shift = moving.has(n) && !record.pinned;
    const position = { x: n.x + n.w / 2 - o.x + (shift ? dx : 0), y: n.y - o.y + (shift ? dy : 0) };
    if (!usablePosition(position)) throw Error("Position outside the workspace.");
    const next = { position };
    if (pin !== undefined && moving.has(n)) next.pinned = !!pin;
    if (n.part === "branch") Object.assign(routes[n.i], next);
    else routes[n.i].stops[n.j] = { ...record, ...next };
  }
  // Folding a branch only hides its children. Keep manually placed, hidden
  // descendants attached to that branch when it is moved while collapsed.
  for (const n of moving) {
    if (n.part !== "branch" || map.routes[n.i].pinned || (!dx && !dy)) continue;
    const route = routes[n.i];
    for (const [index, stop] of route.stops.entries()) {
      if (stop !== map.routes[n.i].stops[index] || stop.pinned || !usablePosition(stop.position))
        continue;
      const position = { x: stop.position.x + dx, y: stop.position.y + dy };
      if (!usablePosition(position)) throw Error("Position outside the workspace.");
      route.stops[index] = { ...stop, position };
    }
  }
  return { ...map, routes };
}
