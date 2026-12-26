"use strict";

// A passage key is also the notebook identity. Keep the original text as the
// key for lessons and imports. A novel uses a short stable edition identifier.
const originals = { ...guide1, ...guide2, ...guide3 };
const passages = [
  ...books.map((b) => ({
    ...b,
    ...originals[b.art],
    text: "aozora/" + b.art,
    genre: "Classics",
    level: "Native",
  })),
  ...[...stories, ...daily, ...classics].map((p) => ({
    ...p,
    text: p.lines.map((row) => row[0]).join("\n"),
    genre:
      p.id.startsWith("talk-") || p.genre === "Conversation"
        ? "Dialogue"
        : p.id.startsWith("daily-") || p.genre === "Everyday Japanese"
          ? "Daily life"
          : "Short stories",
  })),
];
const featured = passages[0];
function plainText(s) {
  return s.replace(/《[^》]*》|｜/gu, "");
}
function splitParagraph(text, historical) {
  const parts =
    text.match(/[^。！？]+[。！？]*[」』）”]*|[。！？]+[」』）”]*/gu) || [];
  return parts
    .flatMap((part) => {
      // Higuchi's first sentence spans a chapter. Make its clauses selectable.
      if (historical) return part.split(/(?<=、)/u);
      if (part.length < 340) return [part];
      const chunks = [];
      for (const clause of part.split(/(?<=、)/u)) {
        if (chunks.length && chunks.at(-1).length + clause.length < 210)
          chunks[chunks.length - 1] += clause;
        else chunks.push(clause);
      }
      return chunks;
    })
    .filter(Boolean);
}
function paginate(p) {
  if (!p.chapters) {
    const clean = p.lines ? p.lines.map((row) => row[0]) : sentences(p.text);
    const pages = [];
    for (let i = 0; i < clean.length; i += 14)
      pages.push({ start: i, chapter: 0 });
    return { clean, raw: clean, pages, contents: [] };
  }
  const raw = [],
    clean = [],
    pages = [],
    contents = [];
  for (const [chapter, [heading, body]] of p.chapters.entries()) {
    contents.push({ heading: heading || p.subtitle, start: raw.length });
    let chars = 0,
      units = 0;
    for (const paragraph of body.split("\n")) {
      for (const part of splitParagraph(paragraph, p.art === "56041")) {
        const line = plainText(part);
        if (
          !units ||
          units >= 14 ||
          (chars >= 320 && chars + line.length > 490)
        ) {
          pages.push({ start: raw.length, chapter });
          chars = units = 0;
        }
        chars += line.length;
        units++;
        raw.push(part);
        clean.push(line);
      }
    }
  }
  return { raw, clean, pages, contents };
}
function pageAt(folio, line) {
  return folio.pages.findLastIndex((p) => p.start <= line);
}
function shuffled(items) {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
