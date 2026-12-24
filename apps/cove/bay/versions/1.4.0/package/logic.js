"use strict";
const kit = {
  sofa: ["Sofa", 202, 88, "#698d89"],
  chair: ["Lounge chair", 76, 76, "#c47748"],
  table: ["Low table", 112, 55, "#b57a4d"],
  desk: ["Writing desk", 130, 65, "#c4976c"],
  bed: ["Bed", 150, 200, "#8c98ac"],
  shelf: ["Bookcase", 108, 35, "#b28757"],
  plant: ["Plant", 42, 42, "#b66846"],
  lamp: ["Floor lamp", 34, 34, "#deb95f"],
  rug: ["Rug", 245, 165, "#d7bea0"],
  kitchen: ["Kitchen", 240, 60, "#aa805e"],
  dining: ["Dining set", 160, 180, "#bf8556"],
  bath: ["Bathtub", 160, 76, "#c9deda"],
  vanity: ["Vanity & WC", 140, 58, "#bfa383"],
  box: ["Custom", 80, 60, "#838c9f"],
};
const woods = ["#deb486", "#c58e63", "#bbada2"],
  paints = ["#eee6d5", "#adbfba", "#d1d9e1", "#e8cabb"];
const range = (n, a, b) => Math.max(a, Math.min(b, n));
const inRange = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
const footprint = (o) => (o.r % 2 ? { w: o.d, d: o.w } : { w: o.w, d: o.d });
function make(type, id, x, y, r = 0) {
  const [name, w, d, tone] = kit[type];
  return { id, type, name: tr(name), w, d, tone, x, y, r };
}
function example() {
  return {
    title: tr("Sunroom"),
    w: 420,
    d: 320,
    offset: 308,
    door: 83,
    win: 87,
    window: 150,
    wall: 0,
    floor: 0,
    items: [
      make("rug", 1, 68, 62),
      make("sofa", 2, 97, 9),
      make("chair", 3, 14, 144, 3),
      make("table", 4, 132, 142),
      make("shelf", 5, 375, 60, 1),
      make("plant", 6, 320, 18),
      make("lamp", 7, 43, 22),
    ],
  };
}
function verify(input) {
  const no = () => {
    throw Error(
      tr(
        "Check the room dimensions, opening positions and furniture measurements.",
      ),
    );
  };
  if (
    !input ||
    typeof input.title !== "string" ||
    !input.title.trim() ||
    input.title.length > 52 ||
    !inRange(input.w, 150, 1400) ||
    !inRange(input.d, 150, 1400) ||
    !inRange(input.door, 0, Math.min(180, input.d)) ||
    !inRange(input.offset, 0, input.w - input.door) ||
    !inRange(input.window, 0, input.d) ||
    !inRange(input.win, 0, input.d - input.window) ||
    !inRange(input.wall, 0, paints.length - 1) ||
    !inRange(input.floor, 0, woods.length - 1) ||
    !Array.isArray(input.items) ||
    input.items.length > 30
  )
    no();
  const { title, w, d, door, offset, window, win, wall, floor } = input;
  const seen = new Set();
  const items = input.items.map((o) => {
    if (
      !o ||
      !inRange(o.id, 1, 1000000) ||
      seen.has(o.id) ||
      typeof o.type !== "string" ||
      !Object.hasOwn(kit, o.type) ||
      typeof o.name !== "string" ||
      !o.name.trim() ||
      o.name.length > 36 ||
      !inRange(o.w, 5, 1400) ||
      !inRange(o.d, 5, 1400) ||
      !inRange(o.r, 0, 3) ||
      !inRange(o.x, 0, 1400) ||
      !inRange(o.y, 0, 1400) ||
      typeof o.tone !== "string" ||
      !/^#[a-f\d]{6}$/i.test(o.tone)
    )
      no();
    seen.add(o.id);
    const { id, type, name, w, d, x, y, r, tone } = o;
    return { id, type, name, w, d, x, y, r, tone };
  });
  const value = { title, w, d, door, offset, window, win, wall, floor, items };
  if (input.trace !== undefined) {
    if (
      typeof input.trace !== "string" ||
      input.trace.length > 125000 ||
      !/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(input.trace)
    )
      throw Error(
        tr("This plan image is invalid. Reimport the original image."),
      );
    value.trace = input.trace;
  }
  if (input.partitions !== undefined) {
    if (!Array.isArray(input.partitions) || input.partitions.length > 24) no();
    value.partitions = input.partitions.map((part) => {
      if (
        !part ||
        !inRange(part.x, 0, w) ||
        !inRange(part.y, 0, d) ||
        !inRange(part.w, 1, w - part.x) ||
        !inRange(part.d, 1, d - part.y)
      )
        throw Error(
          tr("Keep every partition inside the room. Check the dimensions."),
        );
      return { x: part.x, y: part.y, w: part.w, d: part.d };
    });
  }
  if (input.lighting !== undefined) {
    const limits = {
      time: [360, 1260],
      azimuth: [-65, 65],
      sun: [0, 200],
      fill: [0, 180],
      lamp: [0, 200],
      warmth: [2200, 6000],
      exposure: [40, 180],
      softness: [0, 100],
    };
    value.lighting = {};
    for (const [key, [a, b]] of Object.entries(limits)) {
      const v = input.lighting?.[key];
      if (!inRange(v, a, b))
        throw Error(tr("Check the lighting values in this layout."));
      value.lighting[key] = v;
    }
  }
  return value;
}
function issues(room) {
  const out = [];
  const walls = room.partitions || [];
  for (const part of walls) {
    if (
      room.door &&
      part.x + part.w > room.offset &&
      Math.max(0, part.x - room.offset) ** 2 + (room.d - part.y - part.d) ** 2 <
        room.door ** 2
    )
      out.push({ ids: [], msg: tr("A partition blocks the door swing.") });
  }
  room.items.forEach((item, i) => {
    const { w, d } = footprint(item),
      { x, y, name, id } = item;
    if (x + w > room.w || y + d > room.d)
      out.push({ ids: [id], msg: tr("{0} extends past the wall.", name) });
    if (
      walls.some(
        (o) => x < o.x + o.w && x + w > o.x && y < o.y + o.d && y + d > o.y,
      )
    )
      out.push({ ids: [id], msg: tr("{0} crosses a partition.", name) });
    if (item.type === "rug") return;
    // The nearest point of this rectangle inside the inward quarter-circle.
    if (
      room.door > 0 &&
      x + w > room.offset &&
      y < room.d &&
      Math.max(x - room.offset, 0) ** 2 + Math.max(room.d - y - d, 0) ** 2 <
        room.door ** 2
    )
      out.push({ ids: [id], msg: tr("{0} blocks the door swing.", name) });
    for (const b of room.items.slice(0, i)) {
      if (b.type === "rug") continue;
      const size = footprint(b);
      if (x < b.x + size.w && x + w > b.x && y < b.y + size.d && y + d > b.y)
        out.push({
          ids: [id, b.id],
          msg: tr("{0} overlaps {1}.", name, b.name),
        });
    }
  });
  return out;
}
function turn(o, room) {
  const before = footprint(o);
  o.r = (o.r + 1) % 4;
  const after = footprint(o);
  o.x = range(
    Math.round(o.x + (before.w - after.w) / 2),
    0,
    Math.max(0, room.w - after.w),
  );
  o.y = range(
    Math.round(o.y + (before.d - after.d) / 2),
    0,
    Math.max(0, room.d - after.d),
  );
}
// For each integer X, the front door caps the available depth. Find the
// closest Y outside every overlapping horizontal strip. Tangency is allowed.
function relocate(room, item) {
  const { w, d } = footprint(item),
    maxX = room.w - w,
    maxY = room.d - d;
  if (maxX < 0 || maxY < 0) return false;
  const solid = item.type !== "rug";
  const obstacles = (
    solid
      ? room.items.filter(
          (other) => other.id !== item.id && other.type !== "rug",
        )
      : []
  )
    .concat(room.partitions || [])
    .map((o) => {
      const size = footprint(o);
      return {
        left: o.x - w,
        right: o.x + size.w,
        start: o.y - d,
        end: o.y + size.d,
      };
    })
    .sort((a, b) => a.start - b.start);
  let nearest = null,
    cost = Infinity;
  const score = (x, y) => {
    const v = (item.x - x) ** 2 + (item.y - y) ** 2;
    if (v < cost) {
      nearest = { x, y };
      cost = v;
    }
  };
  for (let x = 0; x <= maxX; x++) {
    if ((x - item.x) ** 2 >= cost) continue;
    let bottom = maxY;
    if (
      solid &&
      room.door &&
      x + w > room.offset &&
      x < room.offset + room.door
    ) {
      const delta = Math.max(0, x - room.offset);
      bottom -= Math.ceil(Math.sqrt(room.door ** 2 - delta ** 2));
    }
    let top = 0;
    for (const o of obstacles) {
      if (top > bottom) break;
      if (x <= o.left || x >= o.right) continue;
      if (top <= o.start)
        score(x, range(item.y, top, Math.min(bottom, o.start)));
      top = Math.max(top, o.end);
    }
    if (top <= bottom) score(x, range(item.y, top, bottom));
  }
  if (nearest) Object.assign(item, nearest);
  return !!nearest;
}

function place(room, item) {
  const { w, d } = footprint(item);
  if (w > room.w || d > room.d)
    throw Error(
      tr(
        "This footprint is larger than the room. Check units or rotate the measurements.",
      ),
    );
  const blocked = room.items.filter((o) => o.type !== "rug");
  const trial = { ...room, items: [...blocked, item] };
  const xs = new Set([
    0,
    room.w - w,
    ...blocked.map((o) => o.x + footprint(o).w),
    room.offset + room.door,
  ]);
  const ys = new Set([
    0,
    room.d - d,
    ...blocked.map((o) => o.y + footprint(o).d),
  ]);
  for (const y of ys)
    for (const x of xs) {
      item.x = x;
      item.y = y;
      if (!issues(trial).some((k) => k.ids.includes(item.id))) return;
    }
  item.x = Math.round((room.w - w) / 2);
  item.y = Math.round((room.d - d) / 2);
  relocate(room, item);
}
function parseSize(text) {
  text = text
    .normalize("NFKC")
    .replace(/毫米|ミリメートル|밀리미터/g, "mm")
    .replace(/厘米|公分|センチメートル|センチ|센티미터/g, "cm")
    .replace(/英寸|インチ|인치/g, "in")
    .replace(/宽度?|寬度?|横幅|幅|너비|가로|폭/g, " width ")
    .replace(/进深|深度|奥行き?|깊이|세로/g, " depth ")
    .replace(/[、。]/g, " ");
  if (/\d,\d/.test(text) || /\d\s*\/\s*\d/.test(text)) return [];
  const unit = '(mm|cm|m|inches|inch|in|["″])?',
    n = "([0-9]+(?:[.][0-9]+)?)\\s*" + unit;
  const pair = text.match(
    new RegExp(n + "\\s*[×x*]\\s*" + n + "(?=\\s|$|[.,;]|[x×])", "i"),
  );
  const convert = (v, u) =>
    Math.round(
      Number(v) *
        {
          mm: 0.1,
          cm: 1,
          m: 100,
          in: 2.54,
          inch: 2.54,
          inches: 2.54,
          '"': 2.54,
          "″": 2.54,
        }[u?.toLowerCase()],
    );
  const read = (label) =>
    text.match(
      new RegExp("\\b" + label + "\\s*[:=]?\\s*" + n + "(?=\\s|$|[.,;])", "i"),
    );
  const w = read("width"),
    d = read("depth");
  if (w && d && w[2] && d[2]) return [convert(w[1], w[2]), convert(d[1], d[2])];
  if (
    !pair ||
    !pair[4] ||
    /^\s*[x×*]\s*\d/i.test(text.slice(pair.index + pair[0].length))
  )
    return [];
  return [convert(pair[1], pair[2] || pair[4]), convert(pair[3], pair[4])];
}
function proposed(room, answer) {
  let list;
  try {
    list = JSON.parse(
      answer.replace(/^```(?:json)?\s*/i, "").replace(/```$/, ""),
    );
  } catch {}
  if (!Array.isArray(list) || list.length !== room.items.length)
    throw Error(
      tr("The model returned an incomplete layout. Your room is unchanged."),
    );
  const draft = verify(room);
  for (const o of draft.items) {
    const p = list.find((a) => a?.id === o.id);
    if (!p)
      throw Error(tr("The proposal is missing a piece. No changes were made."));
    o.x = p.x;
    o.y = p.y;
    o.r = p.r;
  }
  verify(draft);
  const clash = issues(draft)[0];
  if (clash) throw Error(tr("Cannot apply suggestion. {0}", clash.msg));
  return draft;
}
function summary(room) {
  const checks = issues(room);
  return [
    room.title + " · " + room.w + " × " + room.d + " cm",
    room.door
      ? "Door " +
        room.door +
        " cm, hinged " +
        room.offset +
        " cm from left on front wall."
      : "No door.",
    room.window
      ? "Left window " + room.window + " cm at " + room.win + " cm from back."
      : "No window.",
    ...(room.partitions || []).map(
      (o) =>
        "Partition " + o.w + " × " + o.d + " cm at (" + o.x + ", " + o.y + ")",
    ),
    checks.length
      ? checks
          .map((k) => k.msg)
          .slice(0, 5)
          .join(" ")
      : "Footprints clear of each other and door arc.",
    ...room.items.map((o) => {
      const { w, d } = footprint(o);
      return o.name + " " + w + " × " + d + " cm at (" + o.x + ", " + o.y + ")";
    }),
  ].join("\n");
}
const mark = "\n\nBay plan v1\n";
function packRoom(room) {
  const layout = verify(room);
  // Only share measurements and finishes. Plan images stay with the local copy.
  delete layout.trace;
  return summary(layout) + mark + JSON.stringify(layout);
}
function unpackRoom(text) {
  if (!text.includes(mark)) throw Error(tr("Open a Bay plan."));
  const restored = verify(
    JSON.parse(text.slice(text.lastIndexOf(mark) + mark.length)),
  );
  delete restored.trace;
  return restored;
}
if (typeof module !== "undefined")
  module.exports = {
    kit,
    make,
    example,
    footprint,
    turn,
    verify,
    issues,
    place,
    parseSize,
    relocate,
    proposed,
    summary,
    packRoom,
    unpackRoom,
  };
