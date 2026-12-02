export function localDate(offset = 0, now = new Date()) {
  const date = new Date(now);
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function deferredDate(deferrals, now = new Date()) {
  return localDate(deferrals === 0 ? 2 : 7, now);
}
export function normalizeEntry({ title, note = "", url = "" }) {
  if ([title, note, url].some((value) => typeof value !== "string"))
    throw new Error("Use text for the title, note and source.");
  title = title.trim();
  note = note.trim();
  url = url.trim();
  if (
    !title ||
    [...title].length > 180 ||
    [...note].length > 3000 ||
    [...url].length > 1000
  )
    throw new Error(
      "Use a title up to 180 characters, a note up to 3000, and a source up to 1000.",
    );
  if (url) {
    let source;
    try {
      source = new URL(url);
    } catch {
      throw new Error("Use a complete http or https source URL.");
    }
    if (
      !["http:", "https:"].includes(source.protocol) ||
      source.username ||
      source.password
    )
      throw new Error("Use an http or https source URL without credentials.");
  }
  return { title, note, url };
}
export function reference(item) {
  return [item.title, item.url, item.note].filter(Boolean).join("\n\n");
}
