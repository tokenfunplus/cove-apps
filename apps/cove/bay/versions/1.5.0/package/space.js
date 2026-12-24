"use strict";

// Gaps of door width split room labels and light groups only. The walker
// always uses the unmodified, measured openings in bayRoute.
function bayCompartments(layout) {
  const { w, d, partitions = [] } = layout;
  const walls = partitions.slice();
  for (const p of partitions) {
    const vertical = p.w < p.d;
    const center = vertical ? p.x + p.w / 2 : p.y + p.d / 2;
    const start = vertical ? p.y : p.x,
      end = start + (vertical ? p.d : p.w);
    let low = 0,
      high = vertical ? d : w;
    for (const q of partitions) {
      if (p === q) continue;
      const [x, y, width, depth] = vertical
        ? [q.x, q.y, q.w, q.d]
        : [q.y, q.x, q.d, q.w];
      if (center < x || center > x + width) continue;
      if (y + depth <= start) low = Math.max(low, y + depth);
      if (y >= end) high = Math.min(high, y);
    }
    for (const [a, b] of [
      [low, start],
      [end, high],
    ]) {
      if (b <= a || b - a > 120) continue;
      walls.push(
        vertical ? { ...p, y: a, d: b - a } : { ...p, x: a, w: b - a },
      );
    }
  }
  const unique = (values) => [...new Set(values)].sort((a, b) => a - b);
  const xs = unique([0, w, ...walls.flatMap((p) => [p.x, p.x + p.w])]),
    zs = unique([0, d, ...walls.flatMap((p) => [p.y, p.y + p.d])]);
  const nx = xs.length - 1,
    nz = zs.length - 1;
  const area = new Int16Array(nx * nz);
  for (const p of walls)
    for (let j = zs.indexOf(p.y); zs[j] < p.y + p.d; j++)
      area.fill(-1, j * nx + xs.indexOf(p.x), j * nx + xs.indexOf(p.x + p.w));
  const zones = [];
  for (let seed = 0; seed < area.length; seed++) {
    if (area[seed] !== 0) continue;
    const zone = {
      id: zones.length + 1,
      points: [],
      anchors: [],
      cells: [],
      size: 0,
    };
    zones.push(zone);
    const queue = [];
    const add = (i) => {
      if (area[i] === 0) {
        area[i] = zone.id;
        queue.push(i);
      }
    };
    add(seed);
    for (const i of queue) {
      const a = i % nx,
        b = Math.floor(i / nx);
      const x = (xs[a] + xs[a + 1]) / 2,
        z = (zs[b] + zs[b + 1]) / 2;
      const size = (xs[a + 1] - xs[a]) * (zs[b + 1] - zs[b]);
      zone.cells.push({ x, z, size });
      zone.size += size;
      if (a) add(i - 1);
      if (a + 1 < nx) add(i + 1);
      add(i - nx);
      add(i + nx);
    }
  }
  function at(x, z) {
    const a = xs.findIndex((v) => v > x) - 1,
      b = zs.findIndex((v) => v > z) - 1;
    if (a >= 0 && b >= 0) return zones[area[b * nx + a] - 1];
  }
  return { zones, at };
}

function bayRoomIndex(layout) {
  // Geometry and locale can both change while the same layout is open.
  const key = JSON.stringify([
    typeof bayLanguage === "undefined" ? "en" : bayLanguage,
    layout.w,
    layout.d,
    layout.partitions,
    layout.items.map((o) => [o.id, o.type, o.x, o.y, o.w, o.d, o.r]),
  ]);
  if (bayRoomIndex.last?.key === key) return bayRoomIndex.last;
  const route = bayRoute(layout),
    { zones, at } = bayCompartments(layout);
  const center = (o) => {
    const { w, d } = footprint(o);
    return { x: o.x + w / 2, z: o.y + d / 2 };
  };
  const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const names = {
    sofa: tr("Living room"),
    kitchen: tr("Kitchen area"),
    dining: tr("Dining area"),
    bed: tr("Bedroom"),
    desk: tr("Study"),
    vanity: tr("Bathroom"),
    bath: tr("Bathroom"),
  };
  for (const type of Object.keys(names)) {
    for (const item of layout.items) {
      if (item.type !== type) continue;
      const focus = center(item),
        zone = at(focus.x, focus.z);
      if (!zone) continue;
      if (type === "desk" && zone.anchors.some((a) => a.item.type === "bed"))
        continue;
      if (
        zone.anchors.some(
          (a) =>
            a.label === names[type] &&
            (type !== "bed" || distance(a.focus, focus) < 180),
        )
      )
        continue;
      zone.anchors.push({ item, focus, label: names[type] });
    }
  }
  for (let z = 23; z <= layout.d - 20; z += 21)
    for (let x = 23; x <= layout.w - 20; x += 21)
      if (route.clear(x, z)) at(x, z)?.points.push({ x, z });
  const stops = [];
  for (const zone of zones.slice().sort((a, b) => b.size - a.size)) {
    zone.cells.sort((a, b) => b.size - a.size);
    for (const { x, z } of zone.cells)
      if (route.clear(x, z)) zone.points.push({ x, z });
    if (!zone.points.length) {
      const { x, z } = zone.cells[0];
      const spot = route.find(x, z);
      if (spot && at(spot.x, spot.z) === zone) zone.points.push(spot);
    }
    if (!zone.points.length) continue;
    if (!zone.anchors.length) {
      if (zone.size < 12000 && stops.length) continue;
      const item = layout.items.find((o) => {
        const { x, z } = center(o);
        return !["rug", "lamp", "plant"].includes(o.type) && at(x, z) === zone;
      });
      zone.anchors.push({
        item,
        focus: item ? center(item) : zone.cells[0],
        label: tr("Room"),
      });
    }
    for (const { item, focus, label } of zone.anchors) {
      const front = item?.r || 0,
        dx = [0, -1, 0, 1][front],
        dz = [1, 0, -1, 0][front];
      const ideal = item
        ? range(Math.max(item.w, item.d) * 1.36, 195, 320)
        : 240;
      const { x, z } = focus;
      let pos,
        cost = Infinity;
      for (const spot of zone.points) {
        const length = distance(focus, spot);
        if (length < 12 || bayWallBetween(spot, focus, layout.partitions))
          continue;
        const dot = (dx * (spot.x - x) + dz * (spot.z - z)) / length;
        let score = Math.abs(length - ideal) * (length < ideal ? 1.4 : 0.8);
        // Favor a three-quarter angle facing the usable side, not a
        // close-up of a headboard or the side of a kitchen counter.
        if (item && !["dining", "bath"].includes(item.type))
          score += Math.abs(dot - 0.83) * 118;
        score += stops.some((s) => distance(s.pos, spot) < 65) ? 45 : 0;
        if (score < cost) {
          cost = score;
          pos = spot;
        }
      }
      if (!pos) continue;
      const height =
        !item || ["kitchen", "desk", "vanity"].includes(item.type) ? 96 : 69;
      const id = item ? "piece-" + item.id : "space-" + zone.id;
      stops.push({
        zone,
        focus,
        label,
        id,
        pos,
        yaw: Math.atan2(x - pos.x, pos.z - z),
        pitch: -range(
          Math.atan2(144 - height, distance(focus, pos)),
          0.16,
          0.54,
        ),
      });
    }
  }
  if (!stops.length) {
    const pos = route.find();
    if (pos)
      stops.push({
        id: "entry",
        label: tr("Room"),
        pos,
        focus: pos,
        yaw: Math.atan2(layout.w / 2 - pos.x, pos.z - layout.d / 2),
        pitch: -0.26,
      });
  }
  const counts = new Map();
  for (const s of stops) {
    const i = 1 + (counts.get(s.label) || 0);
    counts.set(s.label, i);
    const name = stops.some((other) => other !== s && s.label === other.label)
      ? s.label + " " + i
      : s.label;
    s.entry = { id: s.id, name, pos: s.pos, yaw: s.yaw, pitch: s.pitch };
  }
  function group(x, z) {
    const zone = at(x, z),
      p = { x, z };
    let room,
      cost = Infinity;
    for (const s of stops) {
      const score =
        distance(p, s.focus) +
        (s.zone === zone ? 0 : 5000) +
        (bayWallBetween(p, s.focus, layout.partitions) ? 2000 : 0);
      if (score < cost) {
        cost = score;
        room = s.entry;
      }
    }
    return room || null;
  }
  return (bayRoomIndex.last = { key, rooms: stops.map((s) => s.entry), group });
}

// Intersect a finite sightline with the wall slabs, including thin walls.
function bayWallBetween(a, b, walls = []) {
  return walls.some((p) => {
    let low = 0,
      high = 1;
    for (const [v, delta, start, end] of [
      [a.x, b.x - a.x, p.x, p.x + p.w],
      [a.z, b.z - a.z, p.y, p.y + p.d],
    ]) {
      if (!delta) {
        if (v < start || v > end) return false;
      } else {
        const i = (start - v) / delta,
          j = (end - v) / delta;
        low = Math.max(low, Math.min(i, j));
        high = Math.min(high, Math.max(i, j));
        if (high < low) return false;
      }
    }
    return true;
  });
}
function bayRooms(layout) {
  return bayRoomIndex(layout).rooms;
}
function bayRoomAt(layout, x, z) {
  return bayRoomIndex(layout).group(x, z);
}

// Measure clear space between opposed edges. Split their common span at
// intervening footprints so a gap can never be drawn through a third object.
// Small installation setbacks are excluded unless they obstruct a usable face.
function bayClearances(layout, min = 60) {
  const boxes = [
    ...layout.items
      .filter((o) => o.type !== "rug")
      .map((o) => ({
        ...o,
        ...footprint(o),
      })),
    ...(layout.partitions || []).map((p) => ({ ...p, name: tr("Partition") })),
    { x: 0, y: 0, w: 0, d: layout.d, name: tr("Left wall") },
    { x: layout.w, y: 0, w: 0, d: layout.d, name: tr("Right wall") },
    { x: 0, y: 0, w: layout.w, d: 0, name: tr("Back wall") },
    { x: 0, y: layout.d, w: layout.w, d: 0, name: tr("Front wall") },
  ];
  const gaps = [];
  const exposed = (o, side, width, span) => {
    if (!o.type || ["lamp", "plant"].includes(o.type)) return false;
    const face = (side + 4 - o.r) % 4;
    if (o.type === "dining") return true;
    if (["desk", "kitchen", "vanity", "shelf"].includes(o.type))
      return face === 0;
    if (o.type === "bed") return face !== 2 && (width >= 20 || span >= 70);
    return (
      width >= 20 && (face !== 2 || ["box", "table", "bath"].includes(o.type))
    );
  };
  for (const horizontal of [true, false]) {
    const point = (u, v) => (horizontal ? { x: u, z: v } : { x: v, z: u });
    const edges = boxes.map((o) => {
      const [l, t, w, d] = horizontal
        ? [o.x, o.y, o.w, o.d]
        : [o.y, o.x, o.d, o.w];
      return { o, l, r: l + w, t, b: t + d };
    });
    for (const left of edges)
      for (const right of edges) {
        const from = left.r,
          to = right.l,
          width = to - from;
        if (width <= 0 || width >= min) continue;
        const a = left.o,
          b = right.o;
        const low = Math.max(left.t, right.t),
          high = Math.min(left.b, right.b);
        const span = high - low,
          opening = !a.id && !b.id;
        if (span <= 0 || (!opening && span < 20)) continue;
        if (
          !opening &&
          !exposed(a, horizontal ? 3 : 0, width, span) &&
          !exposed(b, horizontal ? 1 : 2, width, span)
        )
          continue;
        let available = [[low, high]];
        for (const cover of edges) {
          if (
            cover.l >= to ||
            cover.r <= from ||
            cover.b <= low ||
            cover.t >= high
          )
            continue;
          const next = [];
          for (const [start, end] of available) {
            if (start < cover.t) next.push([start, Math.min(end, cover.t)]);
            if (end > cover.b) next.push([Math.max(start, cover.b), end]);
          }
          available = next;
          if (!available.length) break;
        }
        const free = available.sort(([l, r], [s, t]) => t - s - (r - l))[0];
        if (!free || (!opening && free[1] - free[0] < 20)) continue;
        const middle = (free[0] + free[1]) / 2;
        gaps.push({
          ids: [a.id, b.id].filter(Boolean),
          names: [a.name, b.name],
          width,
          from: point(from, middle),
          to: point(to, middle),
        });
      }
  }
  if (layout.door && layout.door < min) {
    gaps.push({
      ids: [],
      names: [tr("Entrance"), tr("Door width")],
      width: layout.door,
      from: { x: layout.offset, z: layout.d },
      to: { x: layout.offset + layout.door, z: layout.d },
    });
  }
  return gaps.sort((a, b) => a.width - b.width);
}

// This overlay is a view preference. It never changes the layout, its
// overlap checks, or the ability to undo a move.
const bayGapView = { open: false, min: 60, active: 0 };
function installClearance() {
  const state = bayGapView;
  if (iso) state.open = false;
  const gaps = bayClearances(room, state.min);
  state.active = range(state.active, 0, Math.max(0, gaps.length - 1));
  const active = () => gaps[state.active];
  const label = tr("Clearance");
  const count = gaps.length;
  const text =
    count === 0
      ? tr("No gaps under")
      : count === 1
        ? tr("1 gap under")
        : tr("{0} gaps under", count);
  const measure =
    '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 4v16M22 4v16M5 12h14M8 9l-3 3 3 3m8-6 3 3-3 3"/></svg>';
  const toggle = () => {
    state.open = !state.open;
    if (state.open && iso) {
      iso = false;
      resetZoom();
      paint();
    } else draw();
    if (window.matchMedia("(max-width:760px)").matches)
      $("#stage").scrollIntoView({ block: "nearest" });
  };
  const pin = $("#gapPin") || document.createElement("button");
  if (!pin.id) {
    pin.id = "gapPin";
    $("#snap").after(pin);
  }
  pin.title = pin.ariaLabel = label + " · " + text + " " + state.min + " cm";
  pin.setAttribute("aria-pressed", state.open);
  pin.innerHTML = `${measure}<span>${label}</span><b>${count}</b>`;
  pin.onclick = guard(toggle);
  const options = [45, 60, 75, 90]
    .map(
      (width) =>
        `<option value="${width}" ${state.min === width ? "selected" : ""}>${width} cm</option>`,
    )
    .join("");
  const panel = document.createElement("section");
  panel.id = "gapPanel";
  panel.ariaLabel = label;
  panel.innerHTML = `<div class="gapHeader">
    <button id="showGaps" aria-expanded="${state.open}" title="${label}">${measure}${text}${icon("arrow")}</button>
    <select id="gapWidth" aria-label="${tr("Minimum clearance")}">${options}</select></div>`;
  $("#report").append(panel);
  bind("#showGaps", () => {
    toggle();
    $("#showGaps").focus({ preventScroll: true });
  });
  bind(
    "#gapWidth",
    (el) => {
      state.min = Number(el.value);
      state.active = 0;
      if (!state.open) toggle();
      else draw();
      $("#gapWidth").focus({ preventScroll: true });
    },
    "change",
  );
  if (!state.open) return;
  const list = document.createElement("div");
  list.className = "gapList";
  list.innerHTML = gaps
    .map(
      (
        gap,
        i,
      ) => `<button type="button" data-gap="${i}" aria-pressed="${state.active === i}">
    <b>${i + 1}</b><span>${esc(gap.names.join(" · "))}</span><strong>${gap.width} cm</strong></button>`,
    )
    .join("");
  if (count) panel.append(list);
  panel.insertAdjacentHTML(
    "beforeend",
    `<small>${tr("Measures facing edges and openings. Check moving parts separately.")}</small>`,
  );
  const svg = $("#stage > svg");
  const p = projection(room, false);
  const paintMarks = () => {
    svg.querySelector("#gapMarks")?.remove();
    if (!count) return;
    const size = p.scale;
    const mark = (gap, index) => {
      const current = state.active === index;
      const [x, y] = p.at(gap.from.x, gap.from.z),
        [u, v] = p.at(gap.to.x, gap.to.z);
      const centerX = (x + u) / 2,
        centerY = (y + v) / 2;
      const horizontal = y === v;
      const c = current ? "#9a3617" : "#a45028";
      const band = 11 * size;
      const caps = horizontal
        ? `M${x} ${y - band}v${2 * band} M${u} ${v - band}v${2 * band}`
        : `M${x - band} ${y}h${2 * band} M${u - band} ${v}h${2 * band}`;
      const width = current ? 54 : 19;
      const caption = current ? gap.width + " cm" : index + 1;
      const dx =
        current && !horizontal ? (centerX > p.width / 2 ? -38 : 38) * size : 0;
      const dy =
        current && horizontal ? (centerY > p.height / 2 ? -21 : 21) * size : 0;
      return `<g opacity="${current ? 1 : 0.84}">
        <path stroke="${c}" stroke-opacity="${current ? 0.34 : 0.18}" stroke-width="${2 * band}" d="M${x} ${y}L${u} ${v}"/>
        <path stroke="${c}" stroke-width="${1.7 * size}" d="${caps} M${x} ${y}L${u} ${v} M${centerX} ${centerY}l${dx} ${dy}"/>
        <g transform="translate(${centerX + dx} ${centerY + dy}) scale(${size})">
          <rect x="${-width / 2}" y="-9.5" width="${width}" height="19" rx="${current ? 5 : 10}"
            fill="${current ? c : "#fffaf1"}" stroke="${current ? "#fffaf1" : c}" stroke-width="1.2"/>
          <text text-anchor="middle" font-size="11" y="3.9" font-weight="600" fill="${current ? "#fffdf9" : c}">${caption}</text>
        </g></g>`;
    };
    const marks =
      gaps.map((gap, i) => (i === state.active ? "" : mark(gap, i))).join("") +
      mark(active(), state.active);
    svg.insertAdjacentHTML(
      "beforeend",
      `<g id="gapMarks" pointer-events="none" aria-hidden="true">${marks}</g>`,
    );
  };
  bind("[data-gap]", (button) => {
    state.active = Number(button.dataset.gap);
    for (const row of list.children)
      row.setAttribute("aria-pressed", row === button);
    const { from, to } = active();
    if (view.scale > 1) {
      const [x, y] = p.at((from.x + to.x) / 2, (from.z + to.z) / 2);
      view.x = x - p.width / 2;
      view.y = y - p.height / 2;
      zoom(view.scale);
    }
    paintMarks();
    svg.scrollIntoView({ block: "nearest" });
  });
  if (count) {
    const chosen = list.children[state.active];
    list.scrollTop =
      chosen.offsetTop - (list.clientHeight - chosen.offsetHeight) / 2;
  }
  paintMarks();
}
