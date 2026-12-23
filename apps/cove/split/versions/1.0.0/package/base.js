"use strict";
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const bytes = (value) => new TextEncoder().encode(value).length;
const uid = () => crypto.randomUUID();
const host = window.cove,
  can = (k) => !!host?.supports?.(k);
const ctx = () => host?.ui.getContext() || {};
const writable = () =>
  !ctx().phone || !!(ctx().phoneCanEdit && ctx().connected);
const root = $("#app");
let timeout;
function say(message) {
  clearTimeout(timeout);
  const s = $("#status");
  s.textContent = message;
  s.hidden = false;
  timeout = setTimeout(() => (s.hidden = true), 5300);
}
function fail(e) {
  const message =
    e?.message || "Could not complete the request. Please try again.";
  const alert = $("#sheet[open] [role=alert]");
  if (alert) alert.textContent = message;
  else say(message);
}
function guard(fn) {
  return (...args) => {
    try {
      return Promise.resolve(fn(...args)).catch(fail);
    } catch (e) {
      fail(e);
    }
  };
}
function bind(selector, fn, event = "click") {
  $$(selector).forEach((el) =>
    el.addEventListener(
      event,
      guard((e) => fn(el, e)),
    ),
  );
}
function dialog(title, html, ok = "Save", fn) {
  const d = $("#sheet");
  if (d.open) d.close();
  d.innerHTML = `<form><div class="cap"><h2>${esc(title)}</h2><button type="button" aria-label="Close" id="dismiss">×</button></div>${html}<p role="alert"></p>${fn ? `<button class="primary" type="button" data-save>${esc(ok)}</button>` : ""}</form>`;
  const form = d.querySelector("form");
  const exit = () => {
    d.close();
    d.replaceChildren();
  };
  $("#dismiss").onclick = exit;
  form.onsubmit = (e) => e.preventDefault();
  form.onkeydown = (e) => {
    if (e.target.matches("input") && e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      form.querySelector("[data-save]")?.click();
    }
  };
  if (fn)
    form.querySelector("[data-save]").onclick = async (e) => {
      if (!form.reportValidity()) return;
      e.preventDefault();
      if (!fn) return;
      const submit = form.querySelector("[data-save]");
      submit.disabled = true;
      try {
        const close = await fn(new FormData(form));
        if (close !== false && d.contains(form)) exit();
      } catch (error) {
        form.querySelector("[role=alert]").textContent =
          error.message || "Please try again.";
      } finally {
        submit.disabled = false;
      }
    };
  d.showModal();
  return exit;
}
function confirmChange(title, info, ok, fn) {
  dialog(title, `<p>${esc(info)}</p>`, ok, fn);
}
const migration = [
  [
    {
      sql: "CREATE TABLE entries(id TEXT PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, updated INTEGER NOT NULL, revision INTEGER NOT NULL)",
      params: [],
    },
  ],
];
const versions = new Map();
const cache = new Map();
async function list(limit = 80, offset = 0) {
  if (!host)
    return [...cache.values()]
      .filter((row) => row.id !== "prefs")
      .sort((a, b) => b.updated - a.updated)
      .slice(offset, offset + limit);
  return host.sql.query(
    "SELECT id,title,updated FROM entries WHERE id <> ? ORDER BY updated DESC,id LIMIT ? OFFSET ?",
    ["prefs", limit, offset],
  );
}
async function get(id, track = true) {
  if (!host) return structuredClone(cache.get(id)?.data);
  const [row] = await host.sql.query(
    "SELECT body,revision FROM entries WHERE id=?",
    [id],
  );
  if (track && row) versions.set(id, row.revision);
  return row ? JSON.parse(row.body) : undefined;
}
async function save(id, title, data) {
  if (!writable())
    throw Error("Reconnect and enable phone editing on the Mac to save.");
  const updated = Date.now(),
    body = JSON.stringify(data);
  if (bytes(JSON.stringify(body)) > 210000)
    throw Error("This record is too large. Try a smaller selection.");
  if (!host) {
    cache.set(id, { id, title, updated, data: structuredClone(data) });
    return;
  }
  const rev = versions.get(id) || 0;
  const out = rev
    ? await host.sql.execute(
        "UPDATE entries SET title=?,body=?,updated=?,revision=revision+1 WHERE id=? AND revision=?",
        [title, body, updated, id, rev],
      )
    : await host.sql.execute(
        "INSERT INTO entries(id,title,body,updated,revision) VALUES(?,?,?,?,1) ON CONFLICT(id) DO NOTHING",
        [id, title, body, updated],
      );
  if (!out.changes)
    throw Error(
      "This record changed in another view. Reopen it before saving.",
    );
  versions.set(id, rev + 1);
}
async function remove(id) {
  if (!writable())
    throw Error("Phone editing requires an approved connection.");
  if (host) {
    const rev = versions.get(id);
    if (!rev) throw Error("Open this record before deleting it.");
    const r = await host.sql.execute(
      "DELETE FROM entries WHERE id=? AND revision=?",
      [id, rev],
    );
    if (!r.changes) throw Error("This record changed. Reopen it first.");
  }
  versions.delete(id);
  cache.delete(id);
}
async function recent(make) {
  const items = [];
  for (const row of await list(30)) {
    const data = await get(row.id, false);
    if (!data) continue;
    for (const item of make(data)) {
      if (!item.content?.trim() || bytes(JSON.stringify(item)) > 14500)
        continue;
      if (
        bytes(JSON.stringify([...items, item])) > 58000 ||
        items.length === 80
      )
        return { items };
      items.push(item);
    }
  }
  return items.length
    ? { items }
    : { text: "No saved selections available. Save an item in the app first." };
}
function review() {
  if (can("ui.reviewContext")) return host.ui.reviewContext();
  say("Open @ in Cove Chat and choose this app to review saved records.");
}
function draft(text) {
  if (bytes(text) > 16000) throw Error("Choose a shorter excerpt for Chat.");
  if (!can("chat.addToDraft"))
    throw Error("Enable Add to Chat in Cove to use this feature.");
  return host.chat
    .addToDraft(text)
    .then(() => say("Added to your Cove draft for review."));
}
async function ai(title, prompt, action, apply, method) {
  if (!method && can("ai.generateLocal") && can("ai.generate")) {
    const exit = dialog(
      title,
      '<p>Choose where to process the text below.</p><details><summary>Review model input</summary><p style="max-height:200px;overflow:auto;white-space:pre-wrap">' +
        esc(prompt) +
        '</p></details><button id="onDevice" class="primary" type="button">Run on this Mac</button><button id="configured" type="button">Use Cove model · may use cloud</button>',
    );
    bind("#onDevice,#configured", (button) => {
      exit();
      return ai(
        title,
        prompt,
        action,
        apply,
        button.id === "onDevice" ? "local" : "configured",
      );
    });
    return;
  }
  if (!can("ai.generate") && !can("ai.generateLocal"))
    throw Error("Enable model access in Cove and choose a model first.");
  const close = dialog(
    title,
    '<p role="status">Preparing a suggestion…</p><button type="button" id="cancelModel">Cancel</button>',
  );
  const d = $("#sheet"),
    node = $("#cancelModel");
  let cancelled = false;
  const cancel = () => {
    cancelled = true;
    host.ai.cancel().catch(() => {});
    d.removeEventListener("cancel", cancel);
    close();
  };
  d.addEventListener("cancel", cancel, { once: true });
  node.onclick = cancel;
  $("#dismiss").onclick = cancel;
  try {
    const answer = await (method !== "configured" && can("ai.generateLocal")
      ? host.ai.generateLocal(prompt)
      : host.ai.generate(prompt));
    if (cancelled || !d.contains(node) || !d.open) return;
    d.removeEventListener("cancel", cancel);
    close();
    if (!answer?.trim())
      throw Error("The model returned no text. Try a smaller selection.");
    dialog(
      title,
      `<label>Review the model suggestion<textarea name="result" rows="8" required>${esc(answer.trim())}</textarea></label>`,
      action,
      (f) => apply(f.get("result").trim()),
    );
  } catch (e) {
    if (!cancelled && d.contains(node)) {
      d.removeEventListener("cancel", cancel);
      close();
      throw e;
    }
  }
}
function tools() {
  $$("[data-review]").forEach((b) => (b.onclick = guard(review)));

  $$("[data-grant]").forEach(
    (el) =>
      (el.hidden =
        !can(el.dataset.grant) &&
        !(el.dataset.grant === "ai.generate" && can("ai.generateLocal"))),
  );
}
async function boot({ start, items, receive, context }) {
  if (host) {
    await host.ready;
    await host.sql.migrate(migration);
    host.actions.register("saved.review", () => recent(items));
  }
  await start();
  const seen = new Set();
  let signature;
  function update(c) {
    document.body.classList.toggle("readonly", !!c.phone && !writable());
    const next = JSON.stringify(c.methods);
    if (signature !== next) {
      tools();
      signature = next;
    }
    context?.(c);
    const payload = c.browserSelection || c.handoff || c.suggestedText;
    if (!payload || !receive) return;
    const key = payload.id || "suggestion";
    if (seen.has(key)) return;
    let trial;
    if (payload.snapshot && payload.text)
      try {
        trial = JSON.parse(payload.text);
      } catch {}
    const entry =
      payload.snapshot?.items?.[
        Number.isInteger(trial?.index) ? trial.index : 0
      ];
    const text = payload.snapshot
      ? entry?.content || payload.snapshot.text
      : payload.text;
    if (!text) return;
    const offer = $("#incoming");
    offer.hidden = false;
    offer.querySelector("button").onclick = guard(async () => {
      if ($("#sheet").open) return;
      receive(text, { ...payload, trial });
      offer.hidden = true;
      if (payload === c.browserSelection && can("ui.acceptBrowserSelection"))
        await host.ui.acceptBrowserSelection(payload.id);
    });
    offer.lastElementChild.onclick = () => (offer.hidden = true);
    seen.add(key);
  }
  update(ctx());
  host?.ui.onContextChange(update);
}
