export const draftPrompt = 'Extract a listing from the supplied product details. Copy words from the input only. ' +
  'Use the same language. Return JSON with three string fields and nothing else. ' +
  'For "listingTitle" copy the original title. For "alt" extract the visual details, omitting measurements. ' +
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

export function reviewCopy({ title, facts, reviewedImageNotes = "" }, draft) {
  if (["listingTitle", "alt", "description"].some(field => typeof draft[field] !== "string" || !draft[field].trim())) {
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
  return {
    listingTitle: title,
    alt: check("alt text", draft.alt, reviewedImageNotes || title),
    description: check("description", draft.description, title + "\n" + (facts || reviewedImageNotes)),
    replaced,
  };
}
