import { findMatches } from "./passages.js";

// Only use the immutable Chat selection, even if this interview changed later.
const byId = id => document.getElementById(id);
const search = byId("find-excerpt");
const content = byId("content");
const main = document.querySelector("main");

async function start() {
  await cove.ready;
  const { surface, snapshot } = cove.ui.getContext();
  if (surface !== "inline" || !snapshot) throw new Error("Open this card from a saved Chat answer.");
  const records = Array.isArray(snapshot.items) ? snapshot.items : [{content:snapshot.text}];
  const rows = records.filter(item => typeof item?.content === "string").map(item => ({
    label: String(item.label || "Interview excerpt"), text: item.content,
  }));
  if (!rows.length) throw new Error("No saved excerpts in this answer.");

  function draw(index = 0) {
    const query = search.value.trim();
    const matched = query ? rows.filter(row => findMatches(row.label + "\n" + row.text, query).length) : rows;
    const row = matched[index];
    byId("back").disabled = index < 1;
    byId("forward").disabled = index >= matched.length - 1;
    byId("back").onclick = () => draw(index - 1);
    byId("forward").onclick = () => draw(index + 1);
    byId("position").textContent = row ? (index + 1) + " / " + matched.length : "0";
    byId("label").textContent = row?.label || "No matches";
    if (!row) {
      content.textContent = "Try another word in the shared excerpts.";
      return;
    }
    const heading = "# " + row.label + "\n\n";
    const text = row.text.startsWith(heading) ? row.text.slice(heading.length) : row.text;
    const fragment = document.createDocumentFragment();
    let pos = 0;
    for (const {start, end} of findMatches(text, query)) {
      const mark = document.createElement("mark");
      mark.textContent = text.slice(start, end);
      fragment.append(text.slice(pos, start), mark);
      pos = end;
    }
    fragment.append(text.slice(pos));
    content.replaceChildren(fragment);
    content.scrollTop = 0;
    const mark = content.querySelector("mark");
    if (mark) content.scrollTop = Math.max(0, mark.offsetTop - 40);
  }

  search.disabled = false;
  search.oninput = () => draw();
  draw();
  if (cove.supports("ui.setInlineHeight")) {
    let previous;
    new ResizeObserver(() => {
      const height = Math.min(600, Math.max(120, Math.ceil(main.getBoundingClientRect().height)));
      if (previous !== height) cove.ui.setInlineHeight(height).catch(() => {});
      previous = height;
    }).observe(main);
  }
}
start().catch(error => { content.textContent = error.message; });
