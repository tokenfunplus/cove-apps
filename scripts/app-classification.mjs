const slug = /^[a-z][a-z0-9-]{0,63}$/;
const record = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

// Validate the classification extension to cove.browser-app/1.
export function validateAppClassification(classification, publishedApps) {
  if (classification === undefined) return;
  if (!record(classification) || !Array.isArray(classification.groups) ||
      !record(classification.assignments))
    throw new Error("Invalid App classification.");

  const ids = new Set();
  const topics = new Set();
  function addCategory(category) {
    if (!record(category) || typeof category.id !== "string" || !slug.test(category.id) ||
        typeof category.label !== "string" || !category.label || category.label.trim() !== category.label)
      throw new Error("Invalid App category ID or label.");
    if (ids.has(category.id)) throw new Error(`Duplicate App category ID: ${category.id}`);
    ids.add(category.id);
  }

  for (const group of classification.groups) {
    addCategory(group);
    if (!Array.isArray(group.topics) || group.topics.length === 0)
      throw new Error(`App category group needs topics: ${group.id}`);
    for (const topic of group.topics) {
      addCategory(topic);
      topics.add(topic.id);
    }
  }

  for (const [app, assigned] of Object.entries(classification.assignments)) {
    if (!publishedApps.has(app)) throw new Error(`Categories assigned to an unpublished App: ${app}`);
    if (!Array.isArray(assigned) || assigned.length === 0 || new Set(assigned).size !== assigned.length)
      throw new Error(`Expected unique App category topics for ${app}.`);
    for (const id of assigned) {
      if (!topics.has(id)) throw new Error(`Unknown App category topic for ${app}: ${id}`);
    }
  }
}
