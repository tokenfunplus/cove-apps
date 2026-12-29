import { headline } from "./maps.js";
import { addExcerpts, unusedExcerpts } from "./sources.js";
import { changeNodes, locateUid, points, fresh } from "./model.js";

const truncate = (text, n) => Array.from(text).slice(0, n).join("");

// Include uncovered excerpts only in the explicit check workflow. Keep
// the temporary IDs out of saved citations until an excerpt is adopted.
export function auditRows(map, entries) {
  const remaining = unusedExcerpts(map);
  const pending = remaining.map((row) => {
    const doc = map.sources.findIndex((s) => s.id === row.sourceId);
    return {
      pending: row.id,
      document: "D" + (doc + 1),
      title: map.sources[doc].title,
      branch: row.group || map.sources[doc].title,
      idea: {
        uid: "unmapped@" + row.id,
        quote: row.quote,
        label: headline(row.quote),
        sourceId: row.sourceId,
      },
    };
  });
  const result = [];
  for (let i = 0; i < Math.max(pending.length, entries.length); i++) {
    if (entries[i]) result.push(entries[i]);
    if (pending[i]) result.push(pending[i]);
  }
  return result;
}

const checkTypes = ["omission", "dependency", "conflict", "gap"];
export function validFinding(type, refs) {
  if (!checkTypes.includes(type) || !refs.length) return false;
  if (type === "omission") return refs.length === 1 && !!refs[0].pending;
  if (refs.some((r) => r.pending)) return false;
  return type === "gap" || refs.length === 2;
}

function dependencyGraph(map) {
  const edges = new Map();
  for (const e of map?.relations || []) {
    if (e.type !== "depends") continue;
    if (!edges.has(e.from)) edges.set(e.from, []);
    edges.get(e.from).push(e.to);
  }
  return edges;
}
function reaches(edges, from, to) {
  const queue = [from],
    seen = new Set();
  while (queue.length) {
    const id = queue.pop();
    if (id === to) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    queue.push(...(edges.get(id) || []));
  }
  return false;
}

// Only make claims about recorded relationships or clear textual signals.
// Unspecified conditions are questions rather than inferred dependencies.
export function inspectMap(map, rows, w, contrast) {
  const visible = rows.filter((r) => !r.pending);
  const byId = new Map(visible.map((r) => [r.idea.uid, r]));
  const edges = dependencyGraph(map);
  const checks = [],
    omissions = [],
    conditions = [];
  const seen = new Set();
  for (const [id, targets] of edges) {
    const a = byId.get(id);
    if (!a) continue;
    for (const target of targets) {
      const b = byId.get(target);
      if (!b) continue;
      if (reaches(edges, target, id)) {
        if (seen.has(id) || seen.has(target)) continue;
        seen.add(id);
        seen.add(target);
        checks.push({
          type: "cycle",
          label: w("Circular dependency. Review the order.", "\u4f9d\u8d56\u5f62\u6210\u5faa\u73af\uff0c\u8bf7\u91cd\u65b0\u6838\u5bf9\u5148\u540e\u987a\u5e8f\u3002"),
          refs: [a, b],
        });
      } else if (a.idea.due && b.idea.due && a.idea.due < b.idea.due) {
        checks.push({
          type: "timing",
          label:
            w("The prerequisite is due later.", "\u524d\u7f6e\u4e8b\u9879\u7684\u622a\u6b62\u65e5\u671f\u66f4\u665a\u3002") +
            " " +
            a.idea.due +
            " → " +
            b.idea.due,
          refs: [a, b],
        });
      } else if (a.idea.status === "done" && ["todo", "doing"].includes(b.idea.status)) {
        checks.push({
          type: "timing",
          label: w(
            "A completed task still has an open prerequisite.",
            "\u5df2\u5b8c\u6210\u7684\u4efb\u52a1\u4ecd\u6709\u672a\u5b8c\u6210\u7684\u524d\u7f6e\u4e8b\u9879\u3002",
          ),
          refs: [a, b],
        });
      }
    }
  }
  const text = (r) => r.idea.quote || r.idea.note || r.idea.label;
  for (let i = 0; i < visible.length; i++) {
    const a = visible[i];
    for (const b of visible.slice(i + 1)) {
      const warning = contrast(text(a), text(b), w);
      if (warning?.type === "conflict") checks.push({ ...warning, refs: [a, b] });
    }
    if (
      !edges.has(a.idea.uid) &&
      /\b(?:requires?|depends? on|until|only if|unless|pending|after)\b|\u9700\u8981|\u4e4b\u540e|\u624d\u80fd|\u4f9d\u8d56|\u9664\u975e|\u9700\u5148|\u83b7\u6279/iu.test(
        text(a),
      )
    ) {
      conditions.push({
        type: "gap",
        label: w("Which prerequisite belongs to this idea?", "\u8fd9\u4e2a\u8282\u70b9\u6709\u54ea\u4e9b\u524d\u7f6e\u6761\u4ef6\uff1f"),
        refs: [a],
      });
    }
  }
  for (const row of rows.filter((r) => r.pending)) {
    omissions.push({ type: "omission", label: row.idea.label, refs: [row] });
  }
  return [...checks.slice(0, 12), ...omissions, ...conditions.slice(0, 6)];
}

export function adoptFinding(map, item) {
  if (item.type === "gap" || !validFinding(item.type, item.refs)) throw Error("stale");
  const [a, b] = item.refs;
  if (item.type === "omission") {
    const row = unusedExcerpts(map).find((r) => r.id === a.pending);
    if (!row || row.quote !== a.idea.quote || row.sourceId !== a.idea.sourceId) throw Error("stale");
    const update = addExcerpts(map, [row.id]);
    const added = update.map.routes[update.route].stops[update.stop];
    const label = item.label.trim();
    if (!label) throw Error("empty");
    added.label = truncate(label, 80);
    if (item.ai) added.aiLabel = true;
    return update;
  }
  if (!b || a.idea.uid === b.idea.uid) throw Error("stale");
  const from = a.idea.uid,
    to = b.idea.uid,
    type = item.type === "dependency" ? "depends" : "opposes";
  const ids = new Set(points(map).map((n) => n.uid));
  if (!ids.has(from) || !ids.has(to)) throw Error("stale");
  const existing = map.relations || [];
  if (
    existing.some(
      (e) =>
        e.type === type &&
        ((e.from === from && e.to === to) || (type === "opposes" && e.from === to && e.to === from)),
    )
  )
    throw Error("linked");
  if (type === "depends" && reaches(dependencyGraph(map), to, from)) throw Error("cycle");
  const edge = { from, to, type, ...(item.ai && { ai: true }) };
  return locateUid({ ...map, relations: [...existing, edge] }, from);
}

export const lookNames = {
  cards: ["Cards", "\u5361\u7247"],
  minimal: ["Minimal", "\u6781\u7b80"],
  sketch: ["Sketch", "\u624b\u7ed8"],
  editorial: ["Editorial", "\u6742\u5fd7"],
  neon: ["Neon", "\u9713\u8679"],
  forest: ["Forest", "\u68ee\u6797"],
  blueprint: ["Blueprint", "\u84dd\u56fe"],
  sticky: ["Sticky notes", "\u4fbf\u5229\u8d34"],
  studio: ["Studio", "\u7ecf\u5178"],
  tidal: ["Tide", "\u6d77\u5cb8"],
  garden: ["Garden", "\u82b1\u56ed"],
  sunset: ["Sunset", "\u843d\u65e5"],
  tree: ["Tree", "\u6811\u72b6"],
  outline: ["Outline", "\u5927\u7eb2"],
  split: ["Split", "\u53cc\u5411"],
  grid: ["Grid", "\u7f51\u683c"],
  plain: ["Plain", "\u7559\u767d"],
  dots: ["Dots", "\u70b9\u9635"],
};
export const lookRules = {
  style: ["cards", "minimal", "sketch", "editorial", "neon", "forest", "blueprint", "sticky"],
  palette: ["studio", "tidal", "garden", "sunset"],
  layout: ["tree", "split", "outline"],
  pattern: ["plain", "dots", "grid"],
};
export const lookColors = {
  studio: ["#6853ce", "#0c8477", "#c85f1b"],
  tidal: ["#265fbd", "#087e94", "#5748ac"],
  garden: ["#397741", "#c14373", "#a96b11"],
  sunset: ["#bc4256", "#b76122", "#8b4ba5"],
};
const symbols = ["📍", "🎙️", "📚", "🎨", "🛠️", "💡", "📅", "🔬", "🎯", "🌱", "💰", "📝"];
export const styleRequest =
  "Choose one workspace look. Reply LOOK | style | palette | layout | pattern | short reason. " +
  Object.entries(lookRules)
    .map(([label, values]) => label + " = " + values.join(", "))
    .join(". ") +
  ". Optionally add up to four lines ICON | S0 | emoji using only " +
  symbols.join(" ") +
  ".";
const motifs = [
  [/\b(venue|hall|city|location|hotel|trip|travel)\b|\u5730\u70b9|\u65c5\u884c|\u65c5\u6e38|\u573a\u5730|\u9152\u5e97|\u897f\u5385|\u5730\u5740/iu, 0],
  [/\b(meeting|interview|camera|mic|live|livestream|audio|session)\b|\u4f1a\u8bae|\u8bdd\u7b52|\u76f4\u64ad|\u91c7\u8bbf|\u5f55\u97f3/iu, 1],
  [/\b(read|books?|reading|library|chapters?)\b|\u9605\u8bfb|\u8bfb\u4e66|\u4e66\u5c55|\u56fe\u4e66|\u7ae0\u8282/iu, 2],
  [/\b(draw|art|design|illustration)\b|\u7ed8\u753b|\u8bbe\u8ba1|\u63d2\u753b/iu, 3],
  [
    /\b(plan|architecture|engineer|build|code|api|software|system|sprint|database)\b|\u67b6\u6784|\u8f6f\u4ef6|\u7cfb\u7edf|\u63a5\u53e3|\u4ee3\u7801|\u90e8\u7f72/iu,
    4,
  ],
  [/\b(idea|notes?|suggestions?|brainstorm)\b|\u5934\u8111\u98ce\u66b4|\u521b\u610f|\u60f3\u6cd5|\u7075\u611f/iu, 5],
  [
    /\b(date|due|schedule|deadline|agenda|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b|\u5468[\u4e00\u4e8c\u4e09\u56db\u4e94\u516d\u65e5]|\u65e5\u671f|\u622a\u6b62|\u4ea4\u7a3f|\u65e5\u7a0b/iu,
    6,
  ],
  [/\b(research|experiment|lab|science|study|course)\b|\u7814\u7a76|\u5b9e\u9a8c|\u79d1\u7814|\u5b66\u4e60|\u8bba\u6587/iu, 7],
  [/\b(goals?|target|milestone|launch)\b|\u76ee\u6807|\u53d1\u5e03|\u91cc\u7a0b\u7891/iu, 8],
  [/\b(garden|plants?|forest|nature|environment)\b|\u82b1\u56ed|\u690d\u7269|\u68ee\u6797|\u73af\u5883|\u81ea\u7136/iu, 9],
  [/\b(price|budget|cost|money|finance|deposit)\b|\u82b1\u8d39|\u6210\u672c|\u9884\u7b97|\u62bc\u91d1|\u4ef7\u683c/iu, 10],
];
function motif(value) {
  return motifs.find(([test]) => test.test(value))?.[1];
}
export function lookPreview(rows, w) {
  const icons = [],
    tests = [];
  for (const { idea, branch } of rows) {
    const index = motif(idea.label) ?? motif(idea.quote || idea.note || "") ?? motif(branch);
    if (index === undefined) continue;
    tests.push(index);
    if (!idea.style?.icon && icons.length < 4) icons.push({ id: idea.uid, icon: symbols[index] });
  }
  const tech = tests.includes(4),
    nature = tests.includes(9),
    reading = tests.includes(2) || tests.includes(7);
  const style = tech
    ? "blueprint"
    : nature
      ? "forest"
      : reading
        ? "editorial"
        : tests.includes(5)
          ? "sticky"
          : tests.includes(0)
            ? "sketch"
            : rows.length > 16
              ? "minimal"
              : "cards";
  const palette = tech ? "tidal" : nature ? "garden" : style === "sticky" ? "sunset" : "studio";
  const pattern = tech ? "grid" : reading ? "plain" : "dots";
  const layout =
    rows.length > 20 ? "outline" : new Set(rows.map((r) => r.branch)).size >= 4 ? "split" : "tree";
  const label = tech
    ? w("A grid keeps technical steps aligned.", "\u7528\u7f51\u683c\u5bf9\u9f50\u6280\u672f\u6b65\u9aa4\u3002")
    : reading
      ? w("An editorial layout gives source text more room.", "\u6742\u5fd7\u98ce\u683c\u4e3a\u539f\u6587\u7559\u51fa\u66f4\u591a\u7a7a\u95f4\u3002")
      : nature
        ? w("A quiet green palette for nature topics.", "\u81ea\u7136\u4e3b\u9898\u9002\u5408\u67d4\u548c\u7684\u7eff\u8272\u3002")
        : w(
            "Keep related ideas together with a consistent branch color.",
            "\u7528\u76f8\u540c\u5206\u652f\u914d\u8272\u805a\u5408\u76f8\u5173\u60f3\u6cd5\u3002",
          );
  return { style, palette, pattern, layout, icons, label, type: "look", refs: [] };
}
export function parseLook(reply, rows) {
  if (typeof reply !== "string") return [];
  let look;
  const icons = new Map();
  for (const line of reply.slice(0, 16000).split(/\r?\n/)) {
    const [key, ...values] = line
      .trim()
      .replace(/^\||\|$/g, "")
      .split("|")
      .map((x) => x.trim());
    if (
      key === "LOOK" &&
      !look &&
      values.length === 5 &&
      values[4] &&
      !/[<>]/u.test(values[4]) &&
      Object.keys(lookRules).every((k, i) => lookRules[k].includes(values[i]))
    ) {
      const [style, palette, layout, pattern, label] = values;
      look = {
        type: "look",
        ai: true,
        style,
        palette,
        layout,
        pattern,
        label: truncate(label, 180),
        refs: [],
      };
    } else if (
      key === "ICON" &&
      values.length === 2 &&
      icons.size < 4 &&
      symbols.includes(values[1]) &&
      /^S\d+$/.test(values[0])
    ) {
      const item = rows[Number(values[0].slice(1))]?.idea;
      if (item && !item.style?.icon) icons.set(item.uid, values[1]);
    }
  }
  return look ? [{ ...look, icons: Array.from(icons, ([id, icon]) => ({ id, icon })) }] : [];
}
export function iconChange(map, icons) {
  const values = new Map(icons.map((i) => [i.id, i.icon]));
  return changeNodes(map, values.keys(), (s) => ({
    ...s,
    style: { ...s.style, icon: s.style?.icon || values.get(s.uid) },
  }));
}

export function practiceQuestion(cards, index) {
  const card = cards[index];
  const choices = [card.note];
  for (let i = 1; i < cards.length && choices.length < 4; i++) {
    const answer = cards[(index + i) % cards.length].note;
    if (!choices.includes(answer)) choices.push(answer);
  }
  const target = (index * 7 + 1) % choices.length;
  choices.unshift(...choices.splice(choices.length - target, target));
  return { label: card.label, choices, target };
}
export function reviewCalendar(cards, w, now = new Date()) {
  const uids = [...new Set(cards.flatMap((c) => c.refs.map((r) => r.idea.uid)))];
  if (!uids.length) return [];
  return [
    [0, w("Read and recall", "\u9605\u8bfb\u5e76\u56de\u5fc6")],
    [2, w("Practice without notes", "\u8131\u7a3f\u7ec3\u4e60")],
    [7, w("Review difficult cards", "\u590d\u4e60\u6613\u9519\u9898")],
  ].map(([offset, label]) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const pad = (v) => String(v).padStart(2, "0");
    const due = [day.getFullYear(), pad(day.getMonth() + 1), pad(day.getDate())].join("-");
    return { label, due, refs: uids };
  });
}
export function scheduleReview(map, calendar, w) {
  const ids = new Set(points(map).map((s) => s.uid));
  if (!calendar.length || calendar.some((item) => !item.refs.every((id) => ids.has(id))))
    throw Error("stale");
  const stops = calendar.map(({ label, due, refs }) => ({
    ...fresh(label, "task"),
    due,
    status: "todo",
    refs: [...refs],
  }));
  const name = w("Study plan", "\u5b66\u4e60\u8ba1\u5212");
  return {
    map: { ...map, routes: [...map.routes, { name, stops }] },
    route: map.routes.length,
    stop: 0,
  };
}
