"use strict";
const migration = [
  [
    {
      sql: "CREATE TABLE receptions(id TEXT PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, stamp INTEGER NOT NULL, revision INTEGER NOT NULL)",
      params: [],
    },
  ],
];
let memory = [],
  reconnecting = false,
  offlineKey = "gather.v1:" + location.pathname;
function allowed() {
  let c = ctx();
  return !reconnecting && !c.readOnly && (!c.phone || !!(c.connected && c.phoneCanEdit));
}
function offlineRows() {
  try {
    return JSON.parse(localStorage.getItem(offlineKey) || "null") || memory;
  } catch {
    return memory;
  }
}
async function rows() {
  return host
    ? host.sql.query("SELECT id,title,revision FROM receptions ORDER BY stamp DESC", [])
    : offlineRows().map(({ id, title, revision }) => ({ id, title, revision }));
}
async function fetchRow(id) {
  return host
    ? (await host.sql.query("SELECT body,revision FROM receptions WHERE id=?", [id]))[0]
    : offlineRows().find((r) => r.id === id);
}
// The desktop and a paired phone can edit the same row. A revision check
// prevents an old guest sheet from discarding more recent check-ins.
async function storeEvent(q, r) {
  if (!allowed()) throw Error("Read only. Connect to your Mac and allow edits for this copy.");
  const body = JSON.stringify(q),
    stamp = Date.now();
  if (q.guests.length > 240 || q.tables.length > 40 || q.props.length > 28 || q.links.length > 240)
    throw Error("One event holds up to 240 guests, 40 tables, 28 decorations and 240 rules.");
  if (new TextEncoder().encode(JSON.stringify(body)).length > 207000)
    throw Error("Event too large. Shorten guest details before saving.");
  if (!r && (await rows()).length >= 40) throw Error("Remove an event to make space for this one.");
  let ok = false;
  if (host) {
    let result = await (r
      ? host.sql.execute(
          "UPDATE receptions SET title=?,body=?,stamp=?,revision=revision+1 WHERE id=? AND revision=?",
          [q.name, body, stamp, q.id, r],
        )
      : host.sql.execute(
          "INSERT INTO receptions(id,title,body,stamp,revision) VALUES(?,?,?,?,1) ON CONFLICT(id) DO NOTHING",
          [q.id, q.name, body, stamp],
        ));
    ok = !!result.changes;
  } else {
    let list = offlineRows(),
      prev = list.find((a) => a.id === q.id);
    if ((prev?.revision || 0) === r) {
      let next = [{ id: q.id, title: q.name, body, revision: r + 1 }, ...list.filter((a) => a.id !== q.id)];
      try {
        localStorage.setItem(offlineKey, JSON.stringify(next));
      } catch (e) {
        if (e.name === "QuotaExceededError")
          throw Error("Browser storage full. Export a copy or remove an event.");
        say("Session only. Export your plan before closing.");
      }
      memory = next;
      ok = true;
    }
  }
  if (!ok) {
    throw Error("This event changed elsewhere. Close this sheet and refresh before editing.");
  }
}
async function loadEvent(id) {
  let r = await fetchRow(id);
  if (!r) throw Error("This event is no longer available. Open Events to choose another.");
  p = JSON.parse(r.body);
  rev = r.revision;
  hist = [];
  ahead = [];
  reset();
  close();
  draw();
}
async function edit(change, { kind = "edit", note = "", after = null } = {}) {
  if (saving || drag) return false;
  saving = true;
  try {
    const oldView = view,
      scroll = $("#records")?.scrollTop ?? $("#list")?.scrollTop,
      oldSearch = search;
    let q = kind === "new" ? change : copy(p),
      r = kind === "new" ? 0 : rev;
    if (kind !== "new") change(q);
    await storeEvent(q, r);
    if (kind === "new") {
      hist = [];
      ahead = [];
      view = "floor";
      reset();
    } else if (kind === "undo") {
      ahead.push(p);
      hist.pop();
    } else if (kind === "redo") {
      hist.push(p);
      ahead.pop();
    } else {
      hist.push(p);
      if (hist.length > 32) hist.shift();
      ahead = [];
    }
    rev = r + 1;
    p = q;
    close();
    selected = pick = "";
    drawer = false;
    if (after) after();
    draw();
    const list = $("#records") || $("#list");
    if (list && scroll && oldView === view && search === oldSearch && kind !== "new")
      list.scrollTop = scroll;
    if (note) say(note);
    return true;
  } catch (e) {
    fail(e);
    return false;
  } finally {
    saving = false;
  }
}
function historyStep(back) {
  let state = (back ? hist : ahead).at(-1);
  if (state)
    return edit((q) => Object.assign(q, copy(state), { received: q.received }), {
      kind: back ? "undo" : "redo",
      note: back ? "Change undone" : "Change restored",
    });
}
async function maybeUpdate() {
  if (
    !p ||
    saving ||
    drag ||
    gesture ||
    document.hidden ||
    $("#popup").firstChild ||
    (ctx().phone && !ctx().connected)
  )
    return;
  if (!rev) {
    if (ctx().phone) {
      const records = await rows();
      if (records.length && !rev && !saving) return loadEvent(records[0].id);
    }
    return;
  }
  let r = rev,
    id = p.id;
  let v = host
    ? (await host.sql.query("SELECT revision FROM receptions WHERE id=?", [id]))[0]
    : await fetchRow(id);
  if (p.id !== id || r !== rev || saving || drag || gesture || $("#popup").firstChild) return;
  if (!v) {
    const existing = await rows();
    if (id !== p.id || rev !== r || saving || drag || gesture || $("#popup").firstChild) return;
    if (existing.length) await loadEvent(existing[0].id);
    else {
      p = ctx().phone ? blank("Awaiting a gathering") : example();
      reset();
      rev = 0;
      hist = [];
      ahead = [];
      draw();
    }
    say("This gathering was removed in another view.");
    return;
  }
  if (v.revision !== r) {
    let data = await fetchRow(id);
    if (!data || p.id !== id || r !== rev || saving || gesture || $("#popup").firstChild) return;
    rev = data.revision;
    p = JSON.parse(data.body);
    hist = [];
    ahead = [];
    let scroll = $("#records")?.scrollTop ?? $("#list")?.scrollTop;
    if (!p.guests.some((g) => g.id === pick)) pick = "";
    if (!getObj(selected)) selected = "";
    let focused = document.activeElement === $("#find");
    draw();
    let node = $("#records") || $("#list");
    if (node) node.scrollTop = scroll || 0;
    if (focused && $("#find")) {
      $("#find").focus();
      getSelection().selectAllChildren($("#find"));
      getSelection().collapseToEnd();
    }
    say("Updated from another view");
  }
}
async function command(k, v, n, el) {
  if (saving) return;
  if (k === "close") return close();
  if (k === "clear") {
    let f = el.parentNode.querySelector("[role=textbox]");
    f.textContent = "";
    f.dispatchEvent(new Event("input", { bubbles: true }));
    f.focus();
    return;
  }
  if (
    !allowed() &&
    [
      "guest",
      "check",
      "person",
      "import",
      "undo",
      "redo",
      "new",
      "rename",
      "duplicate",
      "newhere",
      "auto",
      "setting",
      "object",
      "rules",
      "ai",
      "apply",
      "drop",
      "take",
      "rotate",
      "clone",
      "remove",
      "addtable",
      "edittable",
      "delete",
    ].includes(k)
  )
    return say("Read only. Connect to your Mac and enable editing in Cove.");
  if ($("#popup").firstChild) return dialogHandler?.(k, v, n, el);
  switch (k) {
    case "desk":
      return hostDesk();
    case "events":
      return events();
    case "more":
      return extras();
    case "refresh":
      if (!rev) return say("No saved changes yet.");
      await loadEvent(p.id);
      say("Guest list refreshed");
      break;
    case "nav":
      view = v;
      reset();
      draw();
      break;
    case "undo":
    case "redo":
      return historyStep(k === "undo");
    case "tab":
    case "status":
      tab = v;
      draw();
      break;
    case "pass":
      return guestPass(v);
    case "check": {
      let g = I.by.get(v),
        go = () =>
          edit(
            (q) => {
              let a = q.guests.find((a) => a.id === v);
              a.arrived = !a.arrived;
              if (a.arrived) a.rsvp = "Yes";
            },
            {
              note: g.name + (g.arrived ? " returned to expected" : " · " + spot(g)),
              after: () => {
                search = "";
              },
            },
          );
      if (g.arrived)
        return ask("Undo check-in?", g.name + " will return to the expected list.", "Undo arrival", go);
      if (await go()) checkInNote(v);
      return;
    }
    case "person":
      if (!I.seated.has(v)) return place(v);
      return guestForm(v);
    case "guest":
      return guestForm(v);
    case "import":
      return importSheet();
    case "filter":
      return filterMenu();
    case "drawer":
      selected = "";
      spin = false;
      drawer = !drawer;
      draw();
      break;
    case "display":
      return selectMode();
    case "setting":
      return eventForm(false);
    case "plan":
    case "3d":
      spin = k === "3d";
      selected = pick = "";
      draw();
      break;
    case "see3": {
      let id = selected;
      selected = pick = "";
      spin = true;
      draw();
      threeView?.go(id);
      break;
    }
    case "sun":
      night = !night;
      draw(threeView?.pose());
      break;
    case "home3":
      threeView?.reset();
      break;
    case "camera":
      return savePhoto();
    case "fit":
      adjust(1);
      break;
    case "in":
    case "out":
      adjust(zoom * (k === "in" ? 1.25 : 0.8));
      break;
    case "suggest":
      return acceptSuggestion();
    case "turn": {
      const idx = p.tables.findIndex((t) => t.id === selected);
      if (idx !== -1) inspect(p.tables[(idx + Number(v) + p.tables.length) % p.tables.length].id);
      return;
    }
    case "item":
      if (el.dataset.indexTable) {
        drawer = false;
        $("aside").classList.remove("show");
        inspect(v);
        break;
      }
      if (pick && getObj(v).seats && !el.closest(".quick")) return assign(pick, v);
      inspect(v);
      break;
    case "stop":
      pick = "";
      draw();
      break;
    case "seat":
      return seat(getObj(v), +n);
    case "unselect":
      unselect();
      break;
    case "edittable":
      return tableForm(selected);
    case "addtable":
      return tableForm();
    case "object":
      return decoration();
    case "rotate":
    case "clone":
    case "remove":
      return itemAction(k);
    case "rules":
      return ruleSheet();
    case "warnings":
      return warnings();
    case "auto":
      return compare();
    case "print":
      return printing();
  }
}
document.addEventListener("click", async (e) => {
  if (swallow) return;
  let el = e.target.closest("[data-do]");
  if (!el) {
    if (e.target.closest("#deck")) unselect();
    return;
  }
  const [k, v, n] = el.dataset.do.split(":");
  try {
    await command(k, v, n, el);
  } catch (error) {
    fail(error);
  }
});
document.addEventListener("input", (e) => {
  let f = e.target;
  if (f.getAttribute("role") === "textbox" && !f.innerText.trim() && f.innerHTML === "<br>")
    f.replaceChildren();
  if (f.id === "find" || f.id === "chairSearch") {
    f.nextElementSibling.hidden = !f.innerText;
    if (f.closest("#popup")) return;
    search = f.innerText;
    if (view === "floor") showList();
    else showRecords();
  }
});
document.addEventListener("keydown", (e) => {
  let box = e.target.closest("[role=textbox]"),
    pop = $("#popup").firstChild;
  if (e.key === "Escape") {
    if (pop) close();
    else if (drag) cancelDrag();
    else if (selected) unselect();
    else if (pick || drawer) {
      pick = "";
      drawer = false;
      draw();
    } else if (spin) {
      spin = false;
      draw();
    }
  }
  if (box && e.key === "Enter" && !box.classList.contains("multi")) {
    e.preventDefault();
    if (pop && box.id !== "find") $("#popup [data-do=save]")?.click();
  }
  if (pop && e.key === "Tab") {
    let targets = $$("#popup button:not([disabled]):not([hidden]),#popup [role=textbox]"),
      end = targets.at(-1);
    if (e.shiftKey && e.target === targets[0]) {
      e.preventDefault();
      end.focus();
    } else if (!e.shiftKey && e.target === end) {
      e.preventDefault();
      targets[0].focus();
    }
  }
  if (box || pop || !p || saving) return;
  if (e.key === "/" && !e.metaKey && !e.ctrlKey) {
    e.preventDefault();
    if (selected) unselect();
    if (view === "floor" && !spin && small() && !drawer) {
      drawer = true;
      draw();
    }
    $("#find")?.focus();
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
    e.preventDefault();
    historyStep(!e.shiftKey);
  }
  if (selected && e.key.startsWith("Arrow")) {
    e.preventDefault();
    let id = selected;
    edit(
      (q) => {
        let t = [...q.tables, ...q.props].find((a) => a.id === id),
          d = e.shiftKey ? 25 : 5;
        t.x += { ArrowRight: d, ArrowLeft: -d }[e.key] || 0;
        t.y += { ArrowDown: d, ArrowUp: -d }[e.key] || 0;
        bounds(q, t);
      },
      { after: () => (selected = id) },
    );
  }
});
async function start() {
  if (host) await host.ready;
  await Promise.all([
    bloom.decode(),
    Promise.allSettled(
      ["16px GatherText", "16px Display", "italic 16px Display"].map((s) => document.fonts.load(s)),
    ),
  ]);
  if (host && !ctx().phone && !ctx().readOnly) await host.sql.migrate(migration);
  if (ctx().phone) view = "door";
  let all = await rows();
  if (all.length) await loadEvent(all[0].id);
  else {
    p = ctx().phone ? blank("Awaiting a gathering") : example();
    reset();
    draw();
  }
  if (host) {
    host.actions?.register("plan.review", async () => reviewedPlan());
    let writable = allowed();
    host.ui.onContextChange(async (c) => {
      if (writable !== allowed()) {
        if (drag || gesture) cancelDrag();
        if (c.phone && allowed()) {
          reconnecting = true;
          try {
            if (!$("#popup").firstChild) await maybeUpdate();
          } catch {
            say("Could not refresh. Reconnect and refresh the list before editing.");
          } finally {
            reconnecting = false;
          }
        }
        writable = allowed();
        if (!saving) draw();
      }
      delivery(c);
    });
    delivery(ctx());
  }
  setInterval(() => maybeUpdate().catch(() => {}), 2500);
}
start().catch((e) => {
  document.querySelector("#app").innerHTML =
    '<div class="empty">Could not open Gather. Reconnect and reopen this copy.<br>' +
    esc(e.message) +
    "</div>";
});
