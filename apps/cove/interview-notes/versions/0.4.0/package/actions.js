import { byId, actionButton, element, status } from "./kit.js";
import { inTranscript, moveClips } from "./passages.js";
import { credit, suggestions, turns } from "./references.js";

export function initActions(changed, locate) {
  const dialog = byId("action-dialog");
  const title = byId("action-title");
  const owner = byId("action-owner");
  const due = byId("action-due");
  const source = byId("action-source");
  const transcript = byId("transcript");
  const actions = byId("actions");
  let items = [];
  let editing;
  let anchor;

  function edit(item, linked = item?.source) {
    editing = items.includes(item) ? item : null;
    anchor = linked;
    title.value = item?.title || "";
    owner.value = item?.owner || "";
    due.value = item?.due || "";
    byId("action-heading").textContent = editing ? "Edit action" : item ? "Review action" : "New action";
    byId("apply-action").textContent = editing ? "Update action" : "Confirm action";
    byId("delete-action").hidden = !editing;
    source.hidden = !anchor;
    if (anchor) {
      const exact = inTranscript(transcript.value, anchor);
      byId("source-origin").textContent = exact ? credit(turns(transcript.value), anchor) || "Transcript" : "Source changed";
      byId("source-words").textContent = anchor.text;
      byId("unlink").hidden = exact;
    }
    dialog.showModal();
    title.focus();
  }

  function commit() {
    changed();
    render();
    dialog.close();
    status("Save the interview to keep action changes.");
  }

  byId("add-action").onclick = () => edit();
  byId("unlink").onclick = () => {
    anchor = null;
    source.hidden = true;
  };
  byId("delete-action").onclick = () => {
    items = items.filter(item => item !== editing);
    commit();
  };
  title.oninput = () => title.setCustomValidity("");
  byId("apply-action").onclick = () => {
    if (!title.value.trim()) {
      title.setCustomValidity("Enter an action.");
      title.reportValidity();
      return;
    }
    if (!editing && items.length >= 24) {
      title.setCustomValidity("Remove an action before adding more than 24.");
      title.reportValidity();
      return;
    }
    const item = {title: title.value.trim(), owner: owner.value.trim(), due: due.value.trim(), done: !!editing?.done};
    if (anchor) item.source = anchor;
    if (editing) items[items.indexOf(editing)] = item;
    else items.push(item);
    commit();
  };
  dialog.onclose = () => title.setCustomValidity("");

  function render() {
    const text = transcript.value;
    const notes = byId("notes").value;
    const pending = suggestions(notes, text, turns(text)).filter(({source}) =>
      !items.some(item => item.source?.start === source.start && item.source.text === source.text));
    const fragment = document.createDocumentFragment();
    byId("action-count").textContent = items.length
      ? items.filter(item => item.done).length + "/" + items.length + " done"
      : pending.length ? pending.length + " to review" : "";
    byId("follow-ups").hidden = !text && !items.length;
    for (const item of [...items, ...pending]) {
      const review = !items.includes(item);
      const row = element("div", "", review ? "proposal" : "confirmed");
      const label = element("div", item.title, "task-name");
      const meta = element("div", "", "task-meta tools");
      if (review) {
        meta.append(actionButton("Review", () => edit(item), "review-action"));
      } else {
        const toggle = actionButton(item.done ? "Done" : "Open", () => {
          item.done = !item.done;
          changed();
          render();
          requestAnimationFrame(() => actions.querySelectorAll(".toggle-action")[items.indexOf(item)]?.focus());
        }, "toggle-action");
        toggle.setAttribute("aria-pressed", String(item.done));
        toggle.setAttribute("aria-label", "Completed · " + item.title);
        meta.append(toggle, actionButton("Edit", () => edit(item), "change-action"));
        row.classList.toggle("done", item.done);
        if (item.owner || item.due) label.append(element("small", [item.owner, item.due].filter(Boolean).join(" · ")));
      }
      if (item.source) {
        if (inTranscript(text, item.source)) {
          const button = actionButton("Source ↗", () => locate(item.source.start, item.source.text.length), "task-source");
          button.title = item.source.text;
          meta.append(button);
        } else meta.append(element("small", "Source changed", "stale"));
      }
      row.append(label, meta);
      fragment.append(row);
    }
    actions.replaceChildren(fragment);
    if (pending.length) actions.setAttribute("aria-label", pending.length + " suggested actions to review");
    else actions.removeAttribute("aria-label");
  }

  return {
    render,
    load(data = []) { items = data; },
    values: () => items,
    newFrom(source) {
      if (source.text.length > 500) throw new Error("Select up to 500 characters for an action.");
      edit({title: source.text.replace(/\s+/g, " "), source});
    },
    move(before, after) {
      for (const item of items) {
        if (item.source) [item.source] = moveClips(before, after, [item.source]);
      }
    },
  };
}
