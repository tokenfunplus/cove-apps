import { fresh } from "./model.js";

// Indented lists become private ideas. A heading names the section, while
// bullets underneath it form a tree. Preserve long labels in the note.
export function outline(text, title) {
  const lines = text.split(/\r?\n/).filter((x) => x.trim());
  if (
    lines.length < 2 ||
    lines.length > 240 ||
    !lines.some((x) => /^(?:\s+|#{1,6} |[-*•+] |\d+[.)] )/.test(x))
  )
    return;
  const routes = [];
  let stack = [],
    section;
  for (const line of lines) {
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading && heading[1].length === 1 && routes.length === 0 && !section) {
      title = heading[2];
      section = title;
      continue;
    }
    if (heading && heading[1].length <= 2) {
      section = heading[2];
      stack = [];
      continue;
    }
    const indent = line.match(/^\s*/)[0].replaceAll("\t", "    ").length;
    const label = (heading?.[2] || line.trim().replace(/^([-*+•]|\d+[.)])\s+/, "")).trim();
    if (!label) continue;
    if (!routes.length || section) {
      routes.push({ name: (section || title).slice(0, 80), stops: [] });
      section = null;
    }
    const s = fresh(Array.from(label).slice(0, 80).join(""));
    if (s.label !== label) s.note = label;
    const depth = heading ? heading[1].length - 7 : indent;
    while (stack.length && stack.at(-1).depth >= depth) stack.pop();
    if (stack.length) s.parentId = stack.at(-1).uid;
    stack.push({ uid: s.uid, depth });
    routes.at(-1).stops.push(s);
  }
  if (routes.length) return { title: title.slice(0, 90), routes, sources: [], url: "" };
}
export async function thumbnail(file, max = 340) {
  if (
    !file ||
    file.size > 12 * 1024 * 1024 ||
    !["image/png", "image/jpeg", "image/webp"].includes(file.type)
  )
    throw Error("Choose a PNG, JPEG or WebP up to 12 MiB.");
  const img = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas"),
      ctx = canvas.getContext("2d");
    for (let width = max; width >= 80; width = Math.floor(width * 0.72)) {
      const factor = Math.min(1, width / Math.max(img.width, img.height));
      canvas.width = Math.max(1, Math.round(img.width * factor));
      canvas.height = Math.max(1, Math.round(img.height * factor));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL("image/webp", 0.78);
      if (data.length <= 30000) return data;
    }
    throw Error("The image could not be reduced.");
  } finally {
    img.close();
  }
}
export function presentationSteps(map) {
  const items = map.routes.flatMap((r, i) => r.stops.map((s, j) => ({ r, i, s, j })));
  const prefs = map.show || [];
  const keys = new Map(items.map((item) => [item.s.uid, item]));
  const result = [];
  for (const pref of prefs)
    if (keys.has(pref.uid)) {
      result.push({ ...keys.get(pref.uid), ...pref });
      keys.delete(pref.uid);
    }
  for (const item of keys.values()) result.push({ ...item, uid: item.s.uid });
  return result;
}
