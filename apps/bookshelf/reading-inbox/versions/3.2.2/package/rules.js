import { t } from "./ui.js";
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
    throw new Error(
      t(
        "Use text for the title, note and source.",
        "标题、旁注和来源都需要使用文本。",
      ),
    );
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
      t(
        "Use a title up to 180 characters, a note up to 3000, and a source up to 1000.",
        "请填写标题（最多 180 字符），旁注最多 3000 字符，来源最多 1000 字符。",
      ),
    );
  if (url) {
    let source;
    try {
      source = new URL(url);
    } catch {
      throw new Error(
        t(
          "Use a complete http or https source URL.",
          "请填写完整的 http 或 https 网页地址。",
        ),
      );
    }
    if (
      !["http:", "https:"].includes(source.protocol) ||
      source.username ||
      source.password
    )
      throw new Error(
        t(
          "Use an http or https source URL without credentials.",
          "请填写不含凭据的 http 或 https 网页地址。",
        ),
      );
  }
  return { title, note, url };
}
