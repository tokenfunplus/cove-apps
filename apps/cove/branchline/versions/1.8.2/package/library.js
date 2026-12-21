import { passages, record, subgroups } from "./maps.js";

export function unusedQuotes(map) {
  const used = new Set(map.routes.flatMap((branch) => branch.stops.map((item) => item.quote)));
  const candidates = map.sourceExcerpts ?? passages(map.text).flatMap((section) => section.quotes);
  return [...new Set(candidates)].filter((quote) => !used.has(quote));
}

export function addIdea(map, route, label, quote, branchName = "", subtopic = "") {
  label = label.trim();
  branchName = branchName.trim();
  subtopic = subtopic.trim();
  if (!label || label.length > 80 ||
      branchName.length > 80 || subtopic.length > 40 ||
      !unusedQuotes(map).includes(quote)) throw new Error("invalidNewIdea");
  const routes = structuredClone(map.routes);
  if (branchName) {
    if (routes.length >= 12) throw new Error("branchLimit");
    route = routes.length;
    routes.push({ name: branchName, stops: [] });
  }
  const branch = routes[route];
  if (branch.stops.length >= 96) throw new Error("shareLimit");
  branch.stops.push({ label, quote, ...(subtopic && { subtopic }) });
  const updated = { ...map, routes };
  if (new TextEncoder().encode(JSON.stringify(record(updated, route, "en"))).length > 55_000)
    throw new Error("shareLimit");
  return { map: updated, route, stop: branch.stops.length - 1 };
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
  return map.routes.flatMap((branch, route) => branch.stops.flatMap((idea, stop) => {
    const path = [branch.name, idea.subtopic, idea.label].filter(Boolean).join(" / ");
    return [path, idea.quote].some((text) => text.normalize().toLowerCase().includes(query))
      ? [{ path, route, stop }] : [];
  }));
}

function escapeMarkdown(text) {
  return text.replace(/[\\`*_{}\[\]()<>#+.!|]/g, "\\$&").replace(/\s+/g, " ").trim();
}

export function markdownOutline(map) {
  const itemLine = (name, level) => "    ".repeat(level) + "- " + escapeMarkdown(name);
  const lines = ["# " + escapeMarkdown(map.title), ""];
  for (const branch of map.routes) {
    lines.push(itemLine(branch.name, 0));
    for (const group of subgroups(branch.stops)) {
      let level = 1;
      if (group.name) {
        lines.push(itemLine(group.name, 1));
        level++;
      }
      for (const { stop } of group.entries) {
        lines.push(itemLine(stop.label, level));
        for (const line of stop.quote.split(/\r?\n/))
          lines.push("    ".repeat(level + 1) + "> " + line.replace(/[\\`*_{}\[\]()<>]/g, "\\$&"));
      }
    }
  }
  if (map.url) lines.push("", map.url);
  return lines.join("\n") + "\n";
}

export function branchPrompt(ideas) {
  return [
    "Refine these ideas into short labels in the language of the excerpts. Use subtopics to group related ideas. Keep qualifications and numbers.",
    'Write one line per idea: S0 | subtopic or - | short label. Use only the supplied IDs and do not add facts.',
    ...ideas.map((idea, i) => "S" + i + " " + Array.from(idea.quote.replace(/\s+/g, " ")).slice(0, 160).join("")),
  ].join("\n");
}

export function branchRevision(ideas, reply) {
  const used = new Set();
  const next = [];
  for (const line of reply.split(/\r?\n/)) {
    const cells = line.match(/^\s*(?:[-*]|\d+[.)])?\s*\|?\s*S(\d+)\s*\|\s*([^|]+?)(?:\s*\|\s*([^|]+?))?\s*\|?\s*$/i);
    if (!cells) continue;
    const id = Number(cells[1]), original = ideas[id], label = (cells[3] ?? cells[2]).trim();
    if (!original || used.has(id) || !label || /[<>]|\]\(/.test(label)) continue;
    const subtopic = cells[3] ? cells[2].trim() : original.subtopic;
    used.add(id);
    next.push({ label: Array.from(label).slice(0, 60).join(""), quote: original.quote,
      ...(subtopic !== "-" && subtopic && { subtopic: Array.from(subtopic).slice(0, 40).join("") }) });
  }
  if (!next.length) return null;
  return [...next, ...ideas.filter((_, id) => !used.has(id))];
}
