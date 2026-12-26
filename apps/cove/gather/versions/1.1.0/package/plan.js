"use strict";
const uid = () => crypto.randomUUID().replaceAll("-", "").slice(0, 14),
  copy = (x) => structuredClone(x),
  clamp = (x, a, b) => Math.min(b, Math.max(a, x)),
  pad = (n) => String(n).padStart(2, "0");
const themes = ["Garden", "Seaside", "Gallery", "Supper"],
  types = {
    dance: ["Dance floor", 174, 178, "Music2"],
    stage: ["Stage", 250, 85, "Piano"],
    bar: ["Bar", 138, 58, "Wine"],
    cake: ["Cake", 62, 62, "Cake"],
    flower: ["Flowers", 62, 62, "Flower2"],
    entry: ["Entrance", 132, 44, "DoorOpen"],
  };
const guest = (name, group = "", rsvp = "Yes", meal = "") => ({
  id: uid(),
  name,
  group,
  rsvp,
  meal,
  lock: false,
  near: false,
  arrived: false,
});
const table = (name, x, y, n = 8, kind = "round", angle = 0) => ({
  id: uid(),
  name,
  x,
  y,
  angle,
  kind,
  seats: Array(n).fill(""),
});
const prop = (kind, x, y) => ({ id: uid(), kind, x, y, angle: 0, name: types[kind][0] });
const blank = (name = "New gathering", theme = 0) => ({
  id: uid(),
  name,
  day: "",
  theme,
  w: 1100,
  h: 700,
  tables: [],
  guests: [],
  links: [],
  props: [prop("entry", 550, 665)],
  received: [],
});
function example() {
  const p = blank("Clara & James");
  p.day = "2027-06-12";
  p.sample = true;
  p.w = 1200;
  p.props[0].x = 600;
  p.props.push(prop("dance", 600, 379), prop("cake", 600, 220));
  p.tables.push(table("Head table", 600, 102, 4, "long"));
  for (let y of [230, 486])
    for (let x of [153, 394, 806, 1047]) p.tables.push(table("Table " + pad(p.tables.length), x, y, 8));
  const groups = ["Family", "Friends", "Colleagues", "Wedding party", "Neighbours"];
  const names =
    "Clara Stone,James Hill,Maya Reed,Leo Ellis,Ava Stone,Noah Stone,Ivy Wells,Cole Moss,Elena Hall,Lydia Finch,Isaac Yu,Jon Hart,Lily Kent,Ruby Kim,Bea Park,Drew White,Mina Khan,Henry Hall,Dean West,Felix Moore,Mae Cole,Ezra Wood,Zoe King,Dana Yang,Nina Chan,Oliver Cox,Ada Kelly,Luca Bell,Ben Hill,Rose Hill,Silas Gray,Lucy Baker,Liam Chen,Sofia Diaz,Mila Lane,Jasper Frost,Owen Ellis,Theo Finch,Eva Wilde,Anna Ray,Emma Snow,Lee Hart,Jack Green,Mia Sage,Evelyn Shore,Kim West,Alma Shaw,Lara Day,Rio Lane,Ari Ross,Eli Stein,Vera Reed,Alice Young,Max Young,Chloe Tran,Oscar Liu".split(
      ",",
    );
  names.forEach((n, i) => {
    let k = i < 4 ? 0 : 1 + Math.floor((i - 4) / 6),
      g = guest(
        n,
        groups[[3, 0, 1, 1, 0, 4, 2, 3, 4, 0][k]],
        i > 53 ? "Pending" : "Yes",
        i % 7 === 2 ? "Vegetarian" : i % 11 === 1 ? "Fish" : "",
      );
    p.guests.push(g);
    if (k < 9)
      p.tables[k].seats[k === 0 ? i : (((i - 4) % 6) + [0, 0, 1, 1, 2, 2][(i - 4) % 6] + k) % 8] = g.id;
    g.lock = k === 0;
  });
  // Leave a neighboring pair of chairs for the last family in the demo.
  const seats = p.tables[1].seats;
  [seats[4], seats[6]] = [seats[6], seats[4]];
  p.links = [{ a: p.guests[52].id, b: p.guests[53].id, type: "together" }];
  p.guests[54].near = true;
  return p;
}
function indexPlan(p) {
  const seated = new Map(),
    by = new Map(p.guests.map((g) => [g.id, g])),
    groups = [...new Set(p.guests.map((g) => g.group).filter(Boolean))];
  let capacity = 0;
  p.tables.forEach((t, i) => {
    capacity += t.seats.length;
    t.seats.forEach((id, j) => {
      if (id) seated.set(id, { t, i, j });
    });
  });
  const going = p.guests.filter((g) => g.rsvp !== "No"),
    left = going.filter((g) => !seated.has(g.id)),
    arrived = going.filter((g) => g.arrived);
  return { seated, by, groups, going, left, arrived, capacity };
}
function sizes(t) {
  if (types[t.kind]) return types[t.kind].slice(1, 3);
  let n = t.seats.length,
    d = 128 + Math.max(0, n - 8) * 11;
  return t.kind === "round" ? [d, d] : [Math.max(136, Math.ceil(n / 2) * 49), 82];
}
function chairs(t) {
  const n = t.seats.length,
    [w, h] = sizes(t);
  return t.seats.map((_, i) => {
    if (t.kind === "round") {
      let a = (i / n) * 2 * Math.PI;
      return [Math.sin(a) * (w / 2 + 22), -Math.cos(a) * (w / 2 + 22), a];
    }
    const k = Math.ceil(n / 2),
      top = i < k,
      count = top ? k : n - k;
    return [
      ((top ? i : n - 1 - i) - (count - 1) / 2) * (w / count),
      top ? -h / 2 - 22 : h / 2 + 22,
      top ? 0 : Math.PI,
    ];
  });
}
function localAt(t, x, y) {
  let a = (t.angle * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a);
  return [(x - t.x) * c + (y - t.y) * s, (y - t.y) * c - (x - t.x) * s];
}
function limits(t) {
  let [w, h] = sizes(t),
    a = (t.angle * Math.PI) / 180,
    c = Math.abs(Math.cos(a)),
    s = Math.abs(Math.sin(a));
  if (t.kind === "round") return [w / 2 + 40, h / 2 + 40];
  if (t.seats) h += 80;
  return [(w * c + h * s) / 2, (w * s + h * c) / 2];
}
function bounds(p, t) {
  const [w, h] = limits(t);
  t.x = Math.round(clamp(t.x, w, p.w - w));
  t.y = Math.round(clamp(t.y, h, p.h - h));
}
function overlaps(a, b) {
  const [aw, ah] = limits(a),
    [bw, bh] = limits(b),
    dx = Math.abs(b.x - a.x),
    dy = Math.abs(b.y - a.y);
  if (a.kind === "round" && b.kind === "round") return Math.hypot(dx, dy) < aw + bw - 1;
  if (b.kind === "round") return overlaps(b, a);
  if (a.kind === "round") return Math.hypot(Math.max(0, dx - bw), Math.max(0, dy - bh)) < aw - 1;
  return dx < aw + bw - 1 && dy < ah + bh - 1;
}
function freeSpot(p, item) {
  let used = [...p.tables, ...p.props],
    [w, h] = limits(item),
    best = Infinity,
    spot;
  const distance = (a, b) => Math.hypot(a - p.w / 2, b - p.h / 2);
  for (let y = h; y <= p.h - h; y += 15)
    for (let x = w; x <= p.w - w; x += 15) {
      if (distance(x, y) >= best) continue;
      item.x = x;
      item.y = y;
      if (!used.some((t) => overlaps(t, item))) {
        spot = [x, y];
        best = distance(x, y);
      }
    }
  if (spot) {
    item.x = spot[0];
    item.y = spot[1];
  }
  return !!spot;
}
function issues(p) {
  const { by, seated, going, capacity } = indexPlan(p),
    notes = [];
  if (going.length > capacity)
    notes.push("Add " + (going.length - capacity) + " more seats for everyone to fit.");
  for (let { a, b, type } of p.links) {
    let x = seated.get(a),
      y = seated.get(b);
    if (x && y && (type === "apart") === (x.i === y.i))
      notes.push(
        by.get(a).name +
          " and " +
          by.get(b).name +
          (type === "apart" ? " need separate tables." : " should sit together."),
      );
  }
  const all = [...p.tables, ...p.props];
  all.forEach((t, i) => {
    for (let b of all.slice(i + 1)) if (overlaps(t, b)) notes.push(t.name + " overlaps " + b.name + ".");
  });
  return notes;
}
function move(p, id, t, j) {
  const { by, seated } = indexPlan(p),
    g = by.get(id),
    from = seated.get(id);
  if (!g || g.rsvp === "No") throw Error("Change this guest’s RSVP before seating them.");
  if (g.lock) throw Error("Unpin this guest to change seats.");
  if (t && (!Number.isInteger(j) || j < 0 || j >= t.seats.length))
    throw Error("This table is full. Pick a seat to swap.");
  if (t && t.seats[j] && by.get(t.seats[j]).lock) throw Error("That seat is pinned.");
  if (from) from.t.seats[from.j] = t ? t.seats[j] : "";
  if (t) t.seats[j] = id;
}
// Connected components are seated as units. Locks and the keep mode
// anchor a component at a specific table before preferences are scored.
function layout(p, mode, trial = 0) {
  const q = copy(p),
    { going, by, seated } = indexPlan(q);
  const parent = new Map(going.map((g) => [g.id, g.id]));
  const get = (x) => (parent.get(x) === x ? x : get(parent.get(x)));
  let linked = new Map(going.map((g) => [g.id, new Set()]));
  for (let { a, b, type } of q.links)
    if (parent.has(a) && parent.has(b)) {
      if (type === "together") parent.set(get(a), get(b));
      else {
        linked.get(a).add(b);
        linked.get(b).add(a);
      }
    }
  const seats = new Map(),
    packs = new Map(),
    reason = new Set(),
    entry = q.props.find((t) => t.kind === "entry") || { x: q.w / 2, y: q.h };
  let cost = 0;
  for (let g of going) {
    let k = get(g.id);
    if (!packs.has(k)) packs.set(k, { ids: [], fixed: new Set(), degree: 0, near: false });
    let pack = packs.get(k);
    pack.ids.push(g.id);
    pack.degree += linked.get(g.id).size;
    pack.near ||= g.near;
    let place = seated.get(g.id);
    if (place && (g.lock || mode === "keep")) {
      seats.set(g.id, place.i);
      pack.fixed.add(place.i);
    }
  }
  for (let t of q.tables) t.seats = t.seats.map((id) => (seats.has(id) ? id : ""));
  let list = [...packs.values()].map((u, i) => ({ ...u, jit: Math.sin((i + 2) * (trial + 1) * 752) }));
  list.sort(
    (a, b) =>
      b.fixed.size - a.fixed.size ||
      b.ids.length - a.ids.length ||
      b.degree - a.degree ||
      Number(b.near) - Number(a.near) ||
      a.jit - b.jit,
  );
  for (let u of list) {
    const ids = u.ids.filter((id) => !seats.has(id));
    if (!ids.length) continue;
    let choices = [];
    if (u.fixed.size < 2 && !u.ids.some((id) => u.ids.some((b) => linked.get(id).has(b))))
      q.tables.forEach((t, i) => {
        if (u.fixed.size && !u.fixed.has(i)) return;
        let used = t.seats.filter(Boolean),
          fill = used.length;
        if (fill + ids.length > t.seats.length || used.some((y) => u.ids.some((x) => linked.get(x).has(y))))
          return;
        let dist = Math.hypot(t.x - entry.x, t.y - entry.y) / Math.max(q.w, q.h);
        let familiar = ids.reduce(
          (s, id) => s + used.filter((x) => by.get(x).group && by.get(x).group === by.get(id).group).length,
          0,
        );
        let changes = ids.filter((x) => seated.has(x) && seated.get(x).i !== i).length;
        let v =
          (u.near ? dist * 140 : 0) +
          (fill / t.seats.length) * (mode === "mix" ? 36 : 10) +
          changes * 2 +
          (mode === "mix" ? 4 : -5) * familiar;
        choices.push({ t, v, score: v + Math.cos((trial + 7) * (i + 7) * (u.jit + 9)) * trial * 0.7 });
      });
    choices.sort((a, b) => a.score - b.score);
    if (!choices.length) {
      reason.add(u.ids.map((x) => by.get(x).name).join(" + "));
      cost += ids.length * 1e5;
      continue;
    }
    const { t, v } = choices[0];
    cost += v;
    for (let id of ids) {
      let before = seated.get(id);
      let j = before?.t === t && !t.seats[before.j] ? before.j : t.seats.indexOf("");
      t.seats[j] = id;
    }
  }
  const warnings = issues(q);
  let count = indexPlan(q).seated.size;
  return { q, cost: cost + warnings.length * 1e6, warnings, reason: [...reason], count, mode };
}
// Deterministic retries explore different tie breaks without changing the preview.
function solve(p, mode) {
  let best;
  for (let n = 0; n < (p.guests.length > 120 ? 5 : 12); n++) {
    let z = layout(p, mode, n);
    if (!best || z.cost < best.cost) best = z;
  }
  return best;
}
function parseCSV(text) {
  text = text
    .replace(/^\uFEFF/, "")
    .replaceAll("\r\n", "\n")
    .replaceAll("\r", "\n");
  let delimiter = text.split("\n")[0].includes("\t") ? "\t" : ",",
    rows = [],
    row = [],
    v = "",
    quoted = false;
  for (let i = 0; i < text.length; i++) {
    let c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') {
        v += '"';
        i++;
      } else quoted = !quoted;
    } else if (!quoted && (c === delimiter || c === "\n")) {
      row.push(v.trim());
      v = "";
      if (c === "\n") {
        rows.push(row);
        row = [];
      }
    } else v += c;
  }
  if (quoted) throw Error("Close the quotation marks before importing.");
  rows.push([...row, v.trim()]);
  return rows.filter((row) => row.some(Boolean));
}
function readRoster(rows) {
  if (!rows.length) throw Error("Paste one person per row first.");
  const head = rows[0].map((s) =>
    String(s ?? "")
      .toLowerCase()
      .trim(),
  );
  const field = (...keys) => head.findIndex((n) => keys.includes(n));
  let name = field(
      "name",
      "full name",
      "guest",
      "guest name",
      "\u59d3\u540d",
      "\u5bbf\u5ba2",
      "\u5bbe\u5ba2",
    ),
    group = field("group", "party", "family", "\u5206\u7ec4"),
    rsvp = field("rsvp", "status", "\u56de\u6267"),
    meal = field("meal", "diet", "\u9910\u98df");
  if (name >= 0) rows = rows.slice(1);
  else {
    name = 0;
    group = 1;
    rsvp = 2;
    meal = 3;
  }
  if (!rows.length || rows.length > 240) throw Error("Choose between 1 and 240 guests.");
  return rows.map((row, i) => {
    let take = (k) => String(row[k] ?? "").trim();
    if (!take(name) || [name, group, meal].some((k) => take(k).length > 80))
      throw Error(
        "Check row " + (i + 1) + ". A name is required, and fields can have up to 80 characters.",
      );
    let answer = take(rsvp).toLowerCase();
    let state =
      !answer || ["yes", "attending", "confirmed", "y", "\u51fa\u5e2d"].includes(answer)
        ? "Yes"
        : ["no", "declined", "n", "\u62d2\u7edd"].includes(answer)
          ? "No"
          : "Pending";
    return guest(take(name), take(group), state, take(meal));
  });
}
function summary(p) {
  let { going, arrived, capacity, seated } = indexPlan(p);
  return [
    going.length + " planned · " + seated.size + " seated · " + capacity + " places",
    arrived.length + " arrived · " + issues(p).length + " warnings",
    ...p.tables.map(
      (t, i) => "Table " + pad(i + 1) + "   " + t.seats.filter(Boolean).length + " / " + t.seats.length,
    ),
  ].join("\n");
}

// A suggestion fills only empty chairs in the selected guest's connected party.
// A split party or an internal contradiction requires an organizer's decision.
function suggestion(plan, id) {
  const { going, seated, by } = indexPlan(plan);
  if (seated.has(id) || !going.some((g) => g.id === id)) return null;
  const active = new Set(going.map((g) => g.id));
  const party = new Set([id]);
  const edges = plan.links.filter((l) => active.has(l.a) && active.has(l.b));
  const same = edges.filter((l) => l.type === "together");
  let size = 0;
  while (size !== party.size) {
    size = party.size;
    for (const { a, b } of same)
      if (party.has(a) || party.has(b)) {
        party.add(a);
        party.add(b);
      }
  }
  const people = [...party],
    open = people.filter((k) => !seated.has(k));
  const anchors = people.filter((k) => seated.has(k)).map((k) => seated.get(k));
  const blocked = new Set();
  for (const { a, b, type } of edges)
    if (type === "apart") {
      if (party.has(a) && party.has(b)) return null;
      if (party.has(a)) blocked.add(b);
      if (party.has(b)) blocked.add(a);
    }
  const entry = plan.props.find((t) => t.kind === "entry") || { x: plan.w / 2, y: plan.h };
  const near = people.some((k) => by.get(k).near);
  const groups = new Set(people.map((k) => by.get(k).group).filter(Boolean));
  let best = null;
  for (const t of plan.tables) {
    if (anchors.some((a) => a.t !== t) || t.seats.some((k) => blocked.has(k))) continue;
    const free = t.seats.flatMap((v, j) => (v ? [] : [j]));
    if (free.length < open.length) continue;
    const friends = t.seats.filter((k) => k && !party.has(k) && groups.has(by.get(k).group)).length;
    const points = chairs(t);
    const spread = (a, b) => Math.hypot(points[a][0] - points[b][0], points[a][1] - points[b][1]);
    let choice;
    // Use each open chair as a start. Prefer neighbors, including on rotated banquet tables.
    for (const j of free) {
      const used = [j],
        fixed = anchors.map((a) => a.j);
      const cost = (k) => [...used, ...fixed].reduce((total, pos) => total + spread(k, pos), 0);
      while (used.length < open.length) {
        let score = Infinity,
          add;
        for (let k of free)
          if (!used.includes(k)) {
            const v = cost(k);
            if (v < score) {
              score = v;
              add = k;
            }
          }
        used.push(add);
      }
      const width =
        used.reduce((s, k) => s + cost(k), 0) / Math.max(1, used.length * (used.length + fixed.length - 1));
      if (!choice || width < choice.width) choice = { width, used };
    }
    const d = Math.hypot(t.x - entry.x, t.y - entry.y) / Math.max(plan.w, plan.h);
    const score = (near ? d * 140 : 0) + choice.width / 7 - friends * 3 + 1 - free.length / t.seats.length;
    if (!best || score < best.score)
      best = { t, score, ids: open, positions: choice.used, near, friends, anchored: !!anchors.length };
  }
  return best;
}
function newConflicts(p, q) {
  const before = indexPlan(p).seated,
    after = indexPlan(q).seated;
  const broken = (l, loc) =>
    loc.has(l.a) && loc.has(l.b) && (loc.get(l.a).i === loc.get(l.b).i) === (l.type === "apart");
  return p.links.filter((l) => broken(l, after) && !broken(l, before));
}
