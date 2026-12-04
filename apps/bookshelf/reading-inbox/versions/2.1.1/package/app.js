import { localDate, deferredDate, normalizeEntry, reference } from "./rules.js";
const $ = (id) => document.getElementById(id);
const migrations = [
  [
    {
      sql: "CREATE TABLE items(id INTEGER PRIMARY KEY,title TEXT NOT NULL,note TEXT NOT NULL,source TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'queued',revisit TEXT NOT NULL,deferrals INTEGER NOT NULL DEFAULT 0)",
    },
  ],
];
let ready = false,
  working = false,
  view = "ready",
  page = 0,
  revision = 0;
const node = (tag, text, className) => {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
};
function status(text, error = false) {
  $("status").textContent = text;
  $("status").classList.toggle("error", error);
}
async function run(operation) {
  if (!ready) return status("Wait for your inbox to open.", true);
  try {
    await operation();
  } catch (error) {
    status(error.message || String(error), true);
  }
}
async function write(operation) {
  if (working) throw new Error("Wait for the current change to finish.");
  working = true;
  try {
    return await operation();
  } finally {
    working = false;
  }
}
async function addEntry(input) {
  const entry = normalizeEntry(input);
  await write(() =>
    cove.sql.execute(
      "INSERT INTO items(title,note,source,revisit) VALUES(?,?,?,?)",
      [entry.title, entry.note, entry.url, localDate()],
    ),
  );
  page = 0;
  await render();
  return { text: "Saved to your reading inbox: " + entry.title };
}
function button(label, operation, className) {
  const element = node("button", label, className);
  element.onclick = () =>
    run(async () => {
      element.disabled = true;
      try {
        await operation();
      } finally {
        element.disabled = false;
      }
    });
  return element;
}
async function queueAction() {
  const rows = await cove.sql.query(
    "SELECT title,note,source AS url FROM items WHERE status='queued' AND revisit<=? ORDER BY revisit,id LIMIT 10",
    [localDate()],
  );
  const items = [];
  for (const row of rows) {
    const item = { label: row.title, content: reference(row) };
    if (
      new TextEncoder().encode(JSON.stringify({ items: [...items, item] }))
        .length >
      15 * 1024
    )
      break;
    items.push(item);
  }
  return { items };
}
async function render() {
  const current = ++revision;
  const conditions = ["(title LIKE ? OR note LIKE ?)"];
  const term = "%" + $("search").value.trim() + "%",
    params = [term, term];
  if (view === "archived") conditions.push("status='archived'");
  if (view === "ready" || view === "upcoming") {
    conditions.push("status='queued'");
    conditions.push(view === "ready" ? "revisit<=?" : "revisit>?");
    params.push(localDate());
  }
  const counts = await cove.sql.query(
    "SELECT count(*) AS n FROM items WHERE status='queued' AND revisit<=?",
    [localDate()],
  );
  const rows = await cove.sql.query(
    "SELECT id,title,note,source AS url,status,revisit,deferrals FROM items WHERE " +
      conditions.join(" AND ") +
      " ORDER BY revisit,id DESC LIMIT 10 OFFSET ?",
    [...params, page * 10],
  );
  if (current !== revision) return;
  $("count").textContent = counts[0].n + " ready today";
  $("previous").disabled = page === 0;
  $("next").disabled = rows.length < 10;
  $("page").textContent = "Page " + (page + 1);
  for (const name of ["ready", "upcoming", "all", "archived"])
    $("view-" + name).setAttribute("aria-pressed", String(view === name));
  $("items").replaceChildren();
  if (!rows.length) {
    $("items").append(
      node(
        "p",
        view === "ready"
          ? "Your next good read belongs here. Save something on the left, or check Upcoming."
          : "Nothing here yet. Try another view or search.",
        "empty",
      ),
    );
    return;
  }
  for (const row of rows) {
    const card = node("article", undefined, "panel reading-card");
    card.dataset.itemId = String(row.id);
    card.append(
      node(
        "p",
        row.status === "archived" ? "ARCHIVED" : "REVISIT " + row.revisit,
        "eyebrow",
      ),
      node("h3", row.title),
    );
    if (row.url) card.append(node("p", row.url, "source"));
    if (row.note) card.append(node("p", row.note, "note"));
    const controls = node("div", undefined, "controls");
    const update = async (sql, params, message) => {
      await write(() => cove.sql.execute(sql, params));
      status(message);
      await render();
    };
    if (row.status === "queued") {
      controls.append(
        button("Read later", () =>
          update(
            "UPDATE items SET revisit=?,deferrals=deferrals+1 WHERE id=?",
            [deferredDate(row.deferrals), row.id],
            "Moved to Upcoming.",
          ),
        ),
        button("Archive", () =>
          update(
            "UPDATE items SET status='archived' WHERE id=?",
            [row.id],
            "Reading archived.",
          ),
        ),
      );
    } else
      controls.append(
        button("Restore to queue", () =>
          update(
            "UPDATE items SET status='queued',revisit=?,deferrals=0 WHERE id=?",
            [localDate(), row.id],
            "Restored. Your reading cycle starts today.",
          ),
        ),
      );
    controls.append(
      button("Add to Chat", async () => {
        const content = reference(row);
        if (new TextEncoder().encode(content).length > 16 * 1024)
          throw new Error("Shorten this note before adding it to Chat.");
        await cove.chat.addToDraft(content);
        status("Added to your unsent Chat draft.");
      }),
    );
    const edit = node("details"),
      form = node("div", undefined, "editor");
    edit.append(node("summary", "Edit reading"));
    const title = node("input"),
      url = node("input"),
      note = node("textarea");
    for (const [element, value, label, max] of [
      [title, row.title, "Edit title", 180],
      [url, row.url, "Edit source URL", 1000],
      [note, row.note, "Edit note", 3000],
    ]) {
      element.value = value;
      element.maxLength = max;
      element.setAttribute("aria-label", label);
      form.append(element);
    }
    form.append(
      button("Save edits", async () => {
        const entry = normalizeEntry({
          title: title.value,
          note: note.value,
          url: url.value,
        });
        await update(
          "UPDATE items SET title=?,note=?,source=? WHERE id=?",
          [entry.title, entry.note, entry.url, row.id],
          "Edits saved.",
        );
      }),
    );
    edit.append(form);
    const remove = node("details");
    remove.append(
      node("summary", "Delete reading"),
      node("p", "This permanently removes this item and its note."),
      button("Delete permanently", () =>
        update("DELETE FROM items WHERE id=?", [row.id], "Reading deleted."),
      ),
    );
    card.append(controls, edit, remove);
    $("items").append(card);
  }
}
$("add").onclick = () =>
  run(async () => {
    const submitted = {
      title: $("title").value,
      note: $("note").value,
      url: $("url").value,
    };
    $("add").disabled = true;
    try {
      await addEntry(submitted);
      for (const key of ["title", "note", "url"])
        if ($(key).value === submitted[key]) $(key).value = "";
      status("Saved to your reading inbox.");
    } finally {
      $("add").disabled = false;
    }
  });
for (const name of ["ready", "upcoming", "all", "archived"])
  $("view-" + name).onclick = () => {
    view = name;
    page = 0;
    run(render);
  };
$("search").oninput = () => {
  page = 0;
  run(render);
};
$("previous").onclick = () => {
  page = Math.max(0, page - 1);
  run(render);
};
$("next").onclick = () => {
  page++;
  run(render);
};
(async () => {
  await cove.sql.migrate(migrations);
  cove.actions.register("inbox.queue", queueAction);
  cove.actions.register("inbox.add", addEntry);
  ready = true;
  await render();
  $("add").disabled = false;
  status("Your inbox is ready.");
})().catch((error) => status(error.message || String(error), true));
