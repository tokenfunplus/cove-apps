import { linkFor, normalizeMap, promptQuote, subgroups } from "./maps.js";
import { unusedExcerpts } from "./sources.js";

export function unusedQuotes(map) {
  return unusedExcerpts(map).map((row) => row.quote);
}

export function addIdea(map, route, label, quote, branchName = "", subtopic = "", excerptId) {
  label = label.trim();
  branchName = branchName.trim();
  subtopic = subtopic.trim();
  const base = normalizeMap(map);
  const row = unusedExcerpts(base).find(
    (row) => row.quote === quote && (!excerptId || row.id === excerptId),
  );
  if (!label || label.length > 80 || branchName.length > 80 || subtopic.length > 40 || !row)
    throw new Error("invalidNewIdea");
  const routes = structuredClone(base.routes);
  if (branchName) {
    route = routes.length;
    routes.push({ name: branchName, stops: [] });
  }
  const branch = routes[route];
  if (!branch) throw Error("invalidDestination");
  branch.stops.push({ label, ...linkFor(row), ...(subtopic && { subtopic }) });
  return { map: normalizeMap({ ...base, routes }), route, stop: branch.stops.length - 1 };
}

export function removeIdea(map, route, stop) {
  const routes = structuredClone(map.routes);
  if (routes.length === 1 && routes[0].stops.length === 1) return null;
  routes[route].stops.splice(stop, 1);
  if (!routes[route].stops.length) {
    routes.splice(route, 1);
    route = Math.min(route, routes.length - 1);
    stop = 0;
  }
  return { map: { ...map, routes }, route, stop: Math.min(stop, routes[route].stops.length - 1) };
}

export function removeBranch(map, route) {
  if (map.routes.length < 2) return null;
  const routes = map.routes.filter((_, i) => i !== route);
  return { map: { ...map, routes }, route: Math.min(route, routes.length - 1), stop: 0 };
}

export function findIdeas(map, value) {
  const query = value.trim().normalize().toLowerCase();
  if (!query) return [];
  return map.routes.flatMap((branch, route) =>
    branch.stops.flatMap((idea, stop) => {
      const path = [branch.name, idea.subtopic, idea.label].filter(Boolean).join(" / ");
      const source = map.sources?.find((row) => row.id === idea.sourceId);
      return [
        path,
        idea.quote,
        idea.note,
        ...(idea.tags || []),
        idea.due,
        source?.title,
        source?.url,
        source?.byline,
      ].some((text) => text?.normalize().toLowerCase().includes(query))
        ? [{ path, route, stop }]
        : [];
    }),
  );
}

function escapeMarkdown(text) {
  return text
    .replace(/[\\`*_{}\[\]()<>#+.!|]/g, "\\$&")
    .replace(/\s+/g, " ")
    .trim();
}

export function markdownOutline(map) {
  const itemLine = (name, level) => "    ".repeat(level) + "- " + escapeMarkdown(name);
  const lines = ["# " + escapeMarkdown(map.title), ""];
  const sources = map.sources || [];
  const references = new Map();
  for (const branch of map.routes) {
    lines.push(itemLine(branch.name, 0));
    for (const group of subgroups(branch.stops)) {
      let level = 1;
      if (group.name) {
        lines.push(itemLine(group.name, 1));
        level++;
      }
      for (const { stop } of group.entries) {
        const flags = [
          stop.kind,
          stop.status,
          stop.due,
          Number.isFinite(stop.progress) ? stop.progress + "%" : "",
          ...(stop.tags || []).map((tag) => "#" + tag),
        ]
          .filter(Boolean)
          .join(" · ");
        lines.push(itemLine(stop.label + (flags ? " (" + flags + ")" : ""), level));
        if (stop.note) lines.push(itemLine(stop.note, level + 1));
        if (!stop.quote) continue;
        for (const line of stop.quote.split(/\r?\n/))
          lines.push("    ".repeat(level + 1) + "> " + line.replace(/[\\`*_{}\[\]()<>]/g, "\\$&"));
        const source = sources.find((row) => row.id === stop.sourceId);
        if (source && sources.length > 1) {
          if (!references.has(source)) references.set(source, references.size + 1);
          lines.push("    ".repeat(level + 1) + "Source " + references.get(source));
        }
      }
    }
  }
  const named = new Map(map.routes.flatMap((r) => r.stops.map((s) => [s.uid, s.label])));
  const links = [
    ...(map.relations || []),
    ...map.routes.flatMap((r) =>
      r.stops.filter((s) => s.parentId).map((s) => ({ from: s.parentId, to: s.uid, type: "parent" })),
    ),
  ];
  if (links.length) {
    lines.push("", "## Connections", "");
    for (const e of links)
      lines.push(
        itemLine(
          [named.get(e.from), e.label ? e.type + " · " + e.label : e.type, named.get(e.to)].join(" → "),
          0,
        ),
      );
  }
  if (references.size) {
    lines.push("", "## Sources", "");
    for (const [source, n] of references) {
      lines.push(
        n +
          ". " +
          escapeMarkdown(source.title) +
          (source.byline ? " · " + escapeMarkdown(source.byline) : "") +
          (source.url ? " <" + source.url + ">" : ""),
      );
    }
  } else if (map.url) lines.push("", map.url);
  return lines.join("\n") + "\n";
}

export function branchPrompt(ideas) {
  return [
    "Refine these ideas into short labels in the language of the excerpts. Use subtopics to group related ideas. Keep qualifications and numbers.",
    "Write one line per idea: S0 | subtopic or - | short label. Use only the supplied IDs and do not add facts.",
    ...ideas.map((idea, i) => "S" + i + " " + promptQuote(idea.quote.replace(/\s+/g, " "), 160)),
  ].join("\n");
}

export function branchRevision(ideas, reply) {
  const used = new Set();
  const next = [];
  for (const line of reply.split(/\r?\n/)) {
    const cells = line.match(
      /^\s*(?:[-*]|\d+[.)])?\s*\|?\s*S(\d+)\s*\|\s*([^|]+?)(?:\s*\|\s*([^|]+?))?\s*\|?\s*$/i,
    );
    if (!cells) continue;
    const id = Number(cells[1]),
      original = ideas[id],
      label = (cells[3] ?? cells[2]).trim();
    if (!original || used.has(id) || !label || /[<>]|\]\(/.test(label)) continue;
    const subtopic = cells[3] ? cells[2].trim() : original.subtopic;
    used.add(id);
    const revised = { ...original, label: Array.from(label).slice(0, 60).join("") };
    if (subtopic && subtopic !== "-") revised.subtopic = Array.from(subtopic).slice(0, 40).join("");
    else delete revised.subtopic;
    next.push(revised);
  }
  if (!next.length) return null;
  return [...next, ...ideas.filter((_, id) => !used.has(id))];
}
