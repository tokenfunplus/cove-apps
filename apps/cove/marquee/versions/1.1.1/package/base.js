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
function writable(c = ctx()) {
  return !c.readOnly && (!c.phone || !!(c.phoneCanEdit && c.connected));
}
function requireEditable() {
  if (!writable())
    throw Error(
      ctx().phone
        ? "Reconnect and approve editing for this app on your Mac before saving."
        : "Open the app in an editable view to save changes.",
    );
}
const root = $("#app");
let timeout;
function say(message) {
  clearTimeout(timeout);
  const s = $("#status");
  s.textContent = message;
  s.hidden = false;
  timeout = setTimeout(() => (s.hidden = true), 5300);
}
function guidance(error) {
  const message = error?.message || (typeof error === "string" && error) || "";
  const reason = String(error?.code || "") + " " + message;
  if (/microphone_unavailable/i.test(reason))
    return "Check the microphone and allow access in System Settings, then try again.";
  if (/no_signal|no_speech|no_transcript/i.test(reason))
    return "No speech was detected. Move closer to the microphone or enter your transcript.";
  if (/model_required|model (missing|not installed)/i.test(reason))
    return "Install the required model in Cove on your Mac, then try again.";
  const grant = /Allow ([a-zA-Z.]+) in App settings first/i.exec(message)?.[1];
  if (grant) {
    const labels = {
      "files.save": "file export",
      "files.open": "file import",
      "ai.generate": "model access",
      "speech.record": "microphone recording",
      "speech.transcribe": "transcription",
      "speech.speak": "reading aloud",
      "chat.attach": "sharing with Chat",
      "images.extractText": "text extraction",
      "camera.capture": "camera access",
      "media.export": "image export",
    };
    return (
      "Enable " +
      (labels[grant] || grant) +
      " in Cove → My apps → App settings, then try again."
    );
  }
  if (
    /denied|permission|grant required|access disabled|not authorized/i.test(
      reason,
    )
  )
    return "Access was denied. Enable this permission in Cove → My apps → App settings, then try again.";
  if (/database or disk is full|sqlite_full/i.test(reason))
    return "This copy is full. Back up your work and remove old records before trying again.";
  return (
    message || "Could not complete the request. Check your input and try again."
  );
}
function fail(e) {
  const message = guidance(e);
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
// The select retains its name, value and form semantics. The visible control
// is an in-frame listbox so narrow panels never open a system picker.
let closeChoices,
  nextChoiceId = 0;
const choiceControls = new WeakMap();
function choices(scope) {
  for (const select of scope.querySelectorAll("select:not([multiple])")) {
    if (choiceControls.has(select)) {
      choiceControls.get(select)();
      continue;
    }
    const label = select.labels?.[0];
    const name =
      select.getAttribute("aria-label") ||
      label?.firstChild?.textContent.trim() ||
      select.name ||
      "Choose";
    const button = document.createElement("button");
    const id = "choice-" + ++nextChoiceId;
    button.id = id;
    button.type = "button";
    button.className = "choiceButton";
    button.setAttribute("role", "combobox");
    button.setAttribute("aria-haspopup", "listbox");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", name);
    if (label) label.htmlFor = id;
    select.classList.add("choiceSource");
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");
    select.after(button);
    function sync() {
      button.textContent = select.selectedOptions[0]?.textContent ?? "Choose";
      button.disabled = select.disabled;
      button.hidden = select.hidden;
    }
    choiceControls.set(select, sync);
    sync();
    select.addEventListener("change", sync);
    select.addEventListener("input", sync);
    select.addEventListener("focus", () => button.focus());
    select.addEventListener("click", (e) => e.preventDefault());
    const open = (key) => {
      closeChoices?.();
      const pop = document.createElement("div");
      pop.id = id + "-list";
      pop.className = "choiceList";
      pop.setAttribute("role", "listbox");
      pop.setAttribute("aria-label", name);
      const options = Array.from(select.options);
      const enabled = options
        .map((o, i) => (o.disabled || o.hidden ? -1 : i))
        .filter((i) => i >= 0);
      if (!enabled.length) return;
      const signal = new AbortController();
      function close(focus = false) {
        signal.abort();
        pop.remove();
        button.setAttribute("aria-expanded", "false");
        button.removeAttribute("aria-controls");
        button.removeAttribute("aria-activedescendant");
        closeChoices = undefined;
        if (focus && button.isConnected) button.focus({ preventScroll: true });
      }
      closeChoices = close;
      const choose = (i) => {
        close(true);
        if (!enabled.includes(i) || select.selectedIndex === i) return;
        select.selectedIndex = i;
        select.dispatchEvent(new Event("input", { bubbles: true }));
        select.dispatchEvent(new Event("change", { bubbles: true }));
      };
      let cursor = Math.max(0, enabled.indexOf(select.selectedIndex));
      function move(k) {
        cursor = Math.max(0, Math.min(k, enabled.length - 1));
        const item = pop.children[cursor];
        button.setAttribute("aria-activedescendant", item.id);
        for (const el of pop.children)
          el.classList.toggle("active", el === item);
        item.scrollIntoView({ block: "nearest", behavior: "instant" });
      }
      for (const i of enabled) {
        const el = document.createElement("div");
        el.id = pop.id + "-" + i;
        el.setAttribute("role", "option");
        el.setAttribute("aria-selected", String(i === select.selectedIndex));
        el.textContent = options[i].textContent;
        el.onmousedown = (e) => e.preventDefault();
        el.onclick = () => choose(i);
        pop.append(el);
      }
      (select.closest("dialog") || document.body).append(pop);
      const rect = button.getBoundingClientRect();
      const top =
        rect.top > innerHeight - rect.bottom && innerHeight - rect.bottom < 204;
      pop.style.left =
        Math.max(
          8,
          Math.min(rect.left, innerWidth - Math.max(170, rect.width) - 8),
        ) + "px";
      pop.style.width = Math.max(170, rect.width) + "px";
      pop.style[top ? "bottom" : "top"] =
        (top ? innerHeight - rect.top : rect.bottom) + 4 + "px";
      pop.style.maxHeight =
        Math.min(290, (top ? rect.top : innerHeight - rect.bottom) - 12) + "px";
      button.setAttribute("aria-controls", pop.id);
      button.setAttribute("aria-expanded", "true");
      move(cursor + (key === "ArrowUp" ? -1 : key === "ArrowDown" ? 1 : 0));
      const opts = { signal: signal.signal, capture: true };
      const outside = (e) => {
        if (!pop.contains(e.target) && e.target !== button) close();
      };
      document.addEventListener("pointerdown", outside, opts);
      document.addEventListener("focusin", outside, opts);
      document.addEventListener("scroll", outside, opts);
      window.addEventListener("resize", () => close(), opts);
      button.addEventListener(
        "keydown",
        (e) => {
          if (e.key === "Tab") return close();
          e.preventDefault();
          if (e.key === "Escape") close(true);
          else if (e.key === "Enter" || e.key === " ") choose(enabled[cursor]);
          else if (e.key === "Home") move(0);
          else if (e.key === "End") move(enabled.length - 1);
          else if (e.key.startsWith("Arrow"))
            move(
              cursor + (e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 1),
            );
          else if (e.key.length === 1) {
            const found = enabled.findIndex((i) =>
              options[i].textContent
                .toLowerCase()
                .startsWith(e.key.toLowerCase()),
            );
            if (found >= 0) move(found);
          }
        },
        opts,
      );
    };
    button.onclick = () =>
      button.getAttribute("aria-expanded") === "true"
        ? closeChoices?.(true)
        : open();
    button.onkeydown = (e) => {
      if (
        !e.defaultPrevented &&
        ["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)
      ) {
        e.preventDefault();
        open(e.key);
      }
    };
  }
}

function dialog(title, html, ok = "Save", fn) {
  const d = $("#sheet");
  closeChoices?.();
  if (d.open) d.close();
  d.setAttribute("aria-labelledby", "sheetTitle");
  d.innerHTML = `<form><div class="cap"><h2 id="sheetTitle">${esc(title)}</h2><button type="button" aria-label="Close" id="dismiss">×</button></div>${html}<p role="alert"></p>${fn ? `<button class="primary" type="button" data-save>${esc(ok)}</button>` : ""}</form>`;
  const form = d.querySelector("form");
  const exit = () => {
    if (!d.contains(form)) return;
    closeChoices?.();
    d.close();
    d.replaceChildren();
  };
  $("#dismiss").onclick = exit;
  d.oncancel = (e) => {
    e.preventDefault();
    if (closeChoices) closeChoices(true);
    else if (!form.inert) $("#dismiss")?.click();
  };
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
      if (!fn || form.inert) return;
      const submit = form.querySelector("[data-save]");
      submit.disabled = true;
      form.inert = true;
      d.setAttribute("aria-busy", "true");
      try {
        const close = await fn(new FormData(form));
        if (close !== false && d.contains(form)) exit();
      } catch (error) {
        if (d.contains(form))
          form.querySelector("[role=alert]").textContent = guidance(error);
        else fail(error);
      } finally {
        form.inert = false;
        submit.disabled = false;
        if (d.contains(form)) d.removeAttribute("aria-busy");
      }
    };
  choices(form);
  d.removeAttribute("aria-busy");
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
  [
    {
      sql: "CREATE TABLE drafts(id TEXT PRIMARY KEY, body TEXT, revision INTEGER NOT NULL)",
      params: [],
    },
    {
      sql: "CREATE TABLE browser_clips(id TEXT PRIMARY KEY, body TEXT NOT NULL, domain TEXT NOT NULL, saved INTEGER NOT NULL)",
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
    "SELECT id,title,updated,revision FROM entries WHERE id <> ? ORDER BY updated DESC,id LIMIT ? OFFSET ?",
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
  requireEditable();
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
  requireEditable();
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
// A separate table prevents private working copies from becoming Chat items.
// Capture input synchronously and serialize storage access per key.
const draftOps = new Map(),
  draftRevs = new Map(),
  localDrafts = new Map();
function draftOperation(key, task) {
  const op = (draftOps.get(key) || Promise.resolve()).then(task);
  const done = op
    .catch(() => {})
    .finally(() => {
      if (draftOps.get(key) === done) draftOps.delete(key);
    });
  draftOps.set(key, done);
  return op;
}
async function loadDraft(key) {
  if (!host) return localDrafts.get(key);
  const [row] = await host.sql.query(
    "SELECT body,revision FROM drafts WHERE id=?",
    [key],
  );
  draftRevs.set(key, row?.revision || 0);
  return row?.body;
}
async function readDraft(key) {
  return draftOperation(key, async () => {
    const body = await loadDraft(key);
    return body == null ? undefined : JSON.parse(body);
  });
}
async function storeDraft(key, body) {
  requireEditable();
  return draftOperation(key, async () => {
    if (!host) return void localDrafts.set(key, body);
    if (!draftRevs.has(key)) await loadDraft(key);
    requireEditable();
    const rev = draftRevs.get(key);
    if (!rev && body === null) return;
    // A soft clear works with the separate edit and delete grants on phones.
    const out = await host.sql.execute(
      rev
        ? "UPDATE drafts SET body=?, revision=revision+1 WHERE id=? AND revision=?"
        : "INSERT INTO drafts(body,id,revision) VALUES(?,?,1) ON CONFLICT(id) DO NOTHING",
      rev ? [body, key, rev] : [body, key],
    );
    if (!out.changes)
      throw Error(
        "This draft changed in another view. Reopen it before editing.",
      );
    draftRevs.set(key, rev + 1);
  });
}
async function saveDraft(key, value) {
  const body = JSON.stringify(value);
  if (body === undefined || bytes(JSON.stringify(body)) > 210000)
    throw Error("This draft is too large to save. Try a smaller selection.");
  return storeDraft(key, body);
}
async function clearDraft(key) {
  return storeDraft(key, null);
}

// Read-only candidate lookup. A visible reference is a hint, never authority
// to write to the record. The caller shows any differences before editing.
async function matchesForSnapshot(text, makeItems, payload) {
  const index = Number.isInteger(payload?.trial?.index)
    ? payload.trial.index
    : 0;
  const reference = (item) => item?.detail?.match(/ · #([a-z0-9]{8})$/i)?.[1];
  const original = payload?.snapshot?.items?.[index];
  const ref = reference(original);
  const exact = [],
    sameRef = [];
  for (const row of await list(80)) {
    const data = await get(row.id, false);
    if (!data) continue;
    const options = makeItems(data);
    const same = (item) => ref && reference(item) === ref;
    const identical = (item) => item.content === text;
    let i = options.findIndex((item) => identical(item) && same(item));
    if (i < 0) i = options.findIndex(identical);
    const matched = i >= 0;
    if (!matched)
      i = options.findIndex(
        (item) => same(item) && item.label === original.label,
      );
    if (i < 0) i = options.findIndex(same);
    if (i >= 0)
      (matched ? exact : sameRef).push({
        data,
        index: i,
        revision: row.revision,
      });
  }
  return exact.length ? exact : sameRef;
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
// Keep the invoking form in memory while model selection or generation is
// active. Cancelling returns the user to the same controls and entered values.
function rememberEditor() {
  const d = $("#sheet"),
    form = d.open && d.querySelector("form");
  if (!form) return () => {};
  const oncancel = d.oncancel;
  return () => {
    if (d.open) return;
    d.replaceChildren(form);
    d.oncancel = oncancel;
    d.removeAttribute("aria-busy");
    d.showModal();
  };
}
function returnOnDismiss(close, restore) {
  $("#dismiss").onclick = () => {
    close();
    restore();
  };
}
async function ai(
  title,
  prompt,
  action,
  apply,
  method,
  structured = false,
  restore = rememberEditor(),
) {
  if (!method && (can("ai.generateLocal") || can("ai.generate"))) {
    const exit = dialog(
      title,
      '<p>Choose where to process the text below.</p><details><summary>Review model input</summary><p style="max-height:200px;overflow:auto;white-space:pre-wrap">' +
        esc(prompt) +
        "</p></details>" +
        (can("ai.generateLocal")
          ? '<button id="onDevice" class="primary" type="button">Run on this Mac</button>'
          : "") +
        (can("ai.generate")
          ? '<button id="configured" type="button">Use Cove model · may use cloud</button>'
          : ""),
    );
    returnOnDismiss(exit, restore);
    bind("#onDevice,#configured", (button) => {
      exit();
      return ai(
        title,
        prompt,
        action,
        apply,
        button.id === "onDevice" ? "local" : "configured",
        structured,
        restore,
      );
    });
    return;
  }
  if (!can(method === "local" ? "ai.generateLocal" : "ai.generate")) {
    restore();
    throw Error("Enable model access in Cove and choose a model first.");
  }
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
    close();
    restore();
  };
  node.onclick = cancel;
  $("#dismiss").onclick = cancel;
  let answer;
  try {
    answer = await (method === "local"
      ? host.ai.generateLocal(prompt)
      : host.ai.generate(prompt));
    if (!answer?.trim())
      throw Error("The model returned no text. Try a smaller selection.");
  } catch (error) {
    if (cancelled || !d.contains(node) || !d.open) return;
    close();
    const dismiss = dialog(
      title,
      '<p role="status">' +
        esc(guidance(error)) +
        '</p><details><summary>Review model input</summary><p class="clipText">' +
        esc(prompt) +
        '</p></details><button type="button" id="retryModel">Try again</button>',
    );
    returnOnDismiss(dismiss, restore);
    bind("#retryModel", () => {
      dismiss();
      return ai(title, prompt, action, apply, undefined, structured, restore);
    });
    return;
  }
  if (cancelled || !d.contains(node) || !d.open) return;
  close();
  if (structured) {
    try {
      return await apply(answer.trim());
    } catch (error) {
      restore();
      throw error;
    }
  }
  const dismiss = dialog(
    title,
    `<label>Review the model suggestion<textarea name="result" rows="8" required>${esc(answer.trim())}</textarea></label>`,
    action,
    (f) => apply(f.get("result").trim()),
  );
  returnOnDismiss(dismiss, restore);
}
function tools() {
  choices(document);
  $$("[data-review]").forEach((b) => (b.onclick = guard(review)));

  $$("[data-grant]").forEach(
    (el) =>
      (el.hidden =
        !can(el.dataset.grant) &&
        !(el.dataset.grant === "ai.generate" && can("ai.generateLocal"))),
  );
}
// Browser clips are private to this copy. They are never returned by saved.review.
// Record the reviewed text before acknowledging a delivery, even if the next
// editor is cancelled or the panel disappears during the acknowledgment.
function makeClipInbox(receive) {
  const button = document.createElement("button");
  button.id = "clipInbox";
  button.type = "button";
  button.hidden = true;
  $("#incoming").after(button);
  async function refresh() {
    const [row] = await host.sql.query(
      "SELECT COUNT(*) AS n FROM browser_clips WHERE body<>''",
    );
    button.hidden = !row?.n;
    button.textContent = "Saved clips · " + (row?.n || 0);
  }
  async function history(offset = 0) {
    const rows = await host.sql.query(
      "SELECT id,domain,saved,substr(body,1,80) AS preview FROM browser_clips WHERE body<>'' ORDER BY saved DESC,id LIMIT 9 OFFSET ?",
      [offset],
    );
    if (offset && !rows.length) return history(offset - 8);
    if (!rows.length) {
      button.hidden = true;
      $("#sheet").close();
      return;
    }
    dialog(
      "Saved browser clips",
      rows
        .slice(0, 8)
        .map(
          (row, i) =>
            `<button type="button" class="clipRow" data-clip="${i}"><small>${esc(row.domain)} · ${new Date(row.saved).toLocaleDateString()}</small>${esc(row.preview)}</button>`,
        )
        .join("") +
        '<div class="row">' +
        (offset
          ? '<button type="button" id="clipPrev">Previous</button>'
          : "") +
        (rows.length > 8
          ? '<button type="button" id="clipNext">Next</button>'
          : "") +
        "</div>",
    );
    bind("#clipPrev", () => history(offset - 8));
    bind("#clipNext", () => history(offset + 8));
    bind("[data-clip]", async (el) => {
      const row = rows[+el.dataset.clip];
      const [item] = await host.sql.query(
        "SELECT body FROM browser_clips WHERE id=?",
        [row.id],
      );
      if (!item?.body) return history(offset);
      dialog(
        row.domain,
        '<p class="clipText" tabindex="0">' +
          esc(item.body) +
          '</p><div class="row"><button type="button" id="clipBack">Back</button>' +
          (writable() && !ctx().phone
            ? '<button type="button" id="clipRemove">Remove clip</button>'
            : "") +
          "</div>",
        "Use this clip",
        () =>
          receive(item.body, {
            id: row.id,
            text: item.body,
            domain: row.domain,
            format: "cove.browser-selection/1",
          }),
      );
      bind("#clipBack", () => history(offset));
      bind("#clipRemove", () =>
        confirmChange(
          "Remove saved clip?",
          "This removes the excerpt from the inbox. Your other records stay intact.",
          "Remove",
          async () => {
            requireEditable();
            // Keep only the delivery ID so a late retry cannot recreate deleted text.
            await host.sql.execute(
              "UPDATE browser_clips SET body='',domain='',saved=0 WHERE id=?",
              [row.id],
            );
            await refresh();
            await history(offset);
          },
        ),
      );
    });
  }
  button.onclick = guard(() => history());
  function reviewClip(input, done) {
    dialog(
      "Review browser clip",
      `<small>${esc(input.domain)}</small><p class="clipText" tabindex="0">${esc(input.text)}</p><p>Keep this excerpt in this copy’s Saved clips. You can use or remove it later.</p>`,
      "Save & continue",
      async () => {
        requireEditable();
        await host.sql.execute(
          "INSERT INTO browser_clips(id,body,domain,saved) VALUES(?,?,?,?) ON CONFLICT(id) DO NOTHING",
          [input.id, input.text, input.domain, Date.now()],
        );
        const [stored] = await host.sql.query(
          "SELECT body,domain FROM browser_clips WHERE id=?",
          [input.id],
        );
        if (
          !stored ||
          (stored.body &&
            (stored.body !== input.text || stored.domain !== input.domain))
        )
          throw Error(
            "Could not verify this clip. Select it again in Ask Cove.",
          );
        await refresh();
        if (
          ctx().browserSelection?.id !== input.id ||
          !can("ui.acceptBrowserSelection")
        )
          throw Error("The selection changed. Open Saved clips to continue.");
        try {
          const reply = await host.ui.acceptBrowserSelection(input.id);
          if (!reply?.ok) throw Error();
        } catch {
          throw Error(
            "Clip saved. Try again to confirm delivery, or reopen it from Saved clips.",
          );
        }
        done();
        if (stored.body) return receive(stored.body, input);
        say("This clip was removed. Select the text again to make a new copy.");
      },
    );
  }
  return { reviewClip, refresh };
}

function surface(c) {
  const name = c.surface || "page";
  if (document.body.dataset.surface !== name)
    document.body.dataset.surface = name;
  document.body.classList.toggle("readonly", !writable(c));
  const message = c.phone
    ? "Read only · Connect and approve editing on your Mac to save."
    : "Read only · Open an editable copy to save changes.";
  if ($("#mode").textContent !== message) $("#mode").textContent = message;
}
async function boot({ start, items, receive, context }) {
  if (host) {
    await host.ready;
    await host.sql.migrate(migration);
    host.actions.register("saved.review", () => recent(items));
  }
  surface(ctx());
  const clips = host && receive && makeClipInbox(receive);
  const seen = new Set();
  const offer = $("#incoming"),
    accept = offer.querySelector("button");
  let currentOffer,
    signature,
    started = false;
  function show(key, label, run) {
    if (key === currentOffer) return;
    currentOffer = key;
    offer.hidden = false;
    accept.textContent = label;
    const dismiss = () => {
      if (key === currentOffer) offer.hidden = true;
    };
    accept.onclick = guard(async () => {
      if ($("#sheet").open || accept.disabled) return;
      accept.disabled = true;
      try {
        await run(dismiss);
      } finally {
        accept.disabled = false;
      }
    });
    offer.lastElementChild.onclick = dismiss;
  }
  function update(c) {
    surface(c);
    if (started) {
      const next = JSON.stringify([
        c.methods,
        c.connected,
        c.phoneCanEdit,
        c.readOnly,
      ]);
      if (signature !== next) {
        tools();
        signature = next;
      }
      context?.(c);
    }
    if (!receive || c.surface !== "panel") return;
    const clip = c.browserSelection;
    if (
      clips &&
      clip?.format === "cove.browser-selection/1" &&
      can("ui.acceptBrowserSelection") &&
      typeof clip.id === "string" &&
      clip.id &&
      clip.id.length <= 128 &&
      typeof clip.domain === "string" &&
      clip.domain.length <= 512 &&
      typeof clip.text === "string" &&
      clip.text.trim() &&
      clip.text.length <= 12000
    ) {
      show("web:" + clip.id, "Review browser clip", (done) =>
        clips.reviewClip(clip, done),
      );
      return;
    }
    const payload = c.handoff || c.suggestedText;
    if (!payload) return;
    const key = c.handoff ? "chat:" + payload.id : "suggestion:" + payload.text;
    if (seen.has(key)) return;
    let trial;
    if (payload.snapshot && typeof payload.text === "string") {
      try {
        trial = JSON.parse(payload.text);
      } catch {}
    }
    const entry =
      payload.snapshot?.items?.[
        Number.isInteger(trial?.index) ? trial.index : 0
      ];
    const text = payload.snapshot
      ? entry?.content || payload.snapshot.text
      : payload.text;
    if (typeof text !== "string" || !text.trim()) return;
    show(key, "Review incoming selection", async (done) => {
      await receive(text, { ...payload, trial });
      done();
    });
    seen.add(key);
  }
  accept.disabled = true;
  host?.ui.onContextChange(update);
  await start();
  started = true;
  accept.disabled = false;
  update(ctx());
  if (clips) clips.refresh().catch(fail);
}
