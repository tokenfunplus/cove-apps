import { parseObject } from "./kit.js";

export const draftPrompt = 'Extract a listing from the supplied product details. Copy words from the input only. ' +
  'Use the same language. Return JSON with three string fields and nothing else. ' +
  'For "listingTitle" keep the full product name and add a concise verified detail. For "alt" extract the visual details, omitting measurements. ' +
  'For "description" combine the product name and verified facts. Include each measurement once with its original unit. No new claims.';

// Small models sometimes invent quantified claims even with the source in view.
// Limit new vocabulary and keep user review for changes to meaning or emphasis.
function words(text) {
  return Array.from(text.normalize("NFKC").toLowerCase().matchAll(
    /\p{N}+(?:[.,]\p{N}+)*(?:\s*%)?|[\p{L}\p{M}]+/gu,
  ), match => match[0].replace(/\s/g, ""));
}

// A vocabulary check alone permits "100 ml, 100 ml" and swapped units.
function quantities(text) {
  const values = new Map();
  const pattern = /\p{N}+(?:[.,]\p{N}+)*(?:\s*(?:%|(?:ml|cl|l|mg|kg|g|lb|oz|mm|cm|m|in|ft|fl\s*oz)\b|\u6beb\u5347|\u5347|\u6beb\u514b|\u5343\u514b|\u514b|\u5398\u7c73))?/gu;
  for (const [quantity] of text.normalize("NFKC").toLowerCase().matchAll(pattern)) {
    const key = quantity.replace(/\s/g, "");
    values.set(key, (values.get(key) || 0) + 1);
  }
  return values;
}

// A small model may just echo the short product name. Only promote a
// complete name copied verbatim from the first line of the verified facts.
function fullerName(title, facts) {
  const first = facts.trim().split(/\r?\n/, 1)[0].trim();
  const name = title.toLowerCase();
  const line = first.toLowerCase();
  if (first.length > 120 || words(first).length > 12 ||
      !(line.startsWith(name + " ") || line.endsWith(" " + name))) return "";
  const extra = line.startsWith(name + " ") ? first.slice(title.length + 1) : first.slice(0, -title.length - 1);
  // Exclude measurements, URLs and prose such as "Clock is on sale".
  return extra.split(" ").every(word => /^[\p{Lu}\p{Lt}\p{Lo}][\p{L}\p{M}'-]*$/u.test(word)) ? first : "";
}

function sourceCopy({title, facts, reviewedImageNotes}) {
  // A clipped listing often starts with its product name. Keep the source
  // intact when falling back, without prepending the same line again.
  const details = facts || reviewedImageNotes;
  const firstLine = details.split(/\r?\n/, 1)[0].trim();
  const original = firstLine === title.trim() ? details : title + "\n" + details;
  return { firstLine, original };
}

const complete = draft => ["listingTitle", "alt", "description"].every(
  field => typeof draft?.[field] === "string" && draft[field].trim()
);

// Never salvage fragments of an invalid answer. An empty editor can still
// start with the reviewed source. A failed retry must leave existing edits alone.
export function listingDraft(source, answer, hasCopy) {
  let draft;
  try { draft = parseObject(answer); } catch { /* Use only the source below. */ }
  if (complete(draft)) return reviewCopy(source, draft);
  if (hasCopy) throw new Error("The model returned incomplete copy. Your existing text is unchanged.");
  return {
    listingTitle: source.title,
    alt: source.reviewedImageNotes || source.title,
    description: sourceCopy(source).original,
    fromSource: true,
  };
}

export function reviewCopy({ title, facts, reviewedImageNotes = "" }, draft) {
  if (!complete(draft)) {
    throw new Error("The model did not return all three copy fields. You can enter them manually.");
  }
  const supplied = new Set(words([title, facts, reviewedImageNotes, "a an the with in on and of is has"].join(" ")));
  const available = quantities([title, facts, reviewedImageNotes].join(" "));
  const required = [...quantities(facts).keys()];
  const replaced = [];
  function check(label, value, original) {
    const tokens = words(value);
    const amounts = quantities(value);
    const supported = [...amounts].every(([key, count]) => count <= (available.get(key) || 0));
    const complete = label !== "description" || required.every(key => amounts.has(key));
    if (supported && complete && tokens.length && tokens.every(word => supplied.has(word))) return value.trim();
    replaced.push(label);
    return original;
  }
  const { firstLine, original } = sourceCopy({title, facts, reviewedImageNotes});
  // Some models append the opening product name again as a final list item.
  // Remove only a standalone, exact echo. Never discard a variant or a unit.
  const description = draft.description.trim();
  const last = description.split(/[,\uFF0C\n]/).at(-1).trim();
  const repeated = (last === title || (last === firstLine && firstLine.startsWith(title + " "))) &&
    description.startsWith(last) && /[\s,\uFF0C]/.test(description.charAt(last.length));
  const clean = repeated ? description.slice(0, -last.length).trimEnd().replace(/[,\uFF0C]$/, "") : description;
  const candidate = draft.listingTitle.trim();
  const verifiedName = candidate.toLowerCase() === title.toLowerCase() && fullerName(title, facts);
  const namePresent = candidate.toLowerCase().includes(title.toLowerCase());
  if (!namePresent || candidate.length > 180 || /[\r\n]/.test(candidate)) replaced.push("title");
  return {
    listingTitle: verifiedName || (replaced.length ? title : check("title", candidate, title)),
    usedVerifiedName: Boolean(verifiedName),
    alt: check("alt text", draft.alt, reviewedImageNotes || title),
    description: check("description", clean, original),
    replaced,
  };
}
