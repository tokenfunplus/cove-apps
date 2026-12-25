"use strict";
const options = (name, items, value) =>
  '<div class="choices" data-field="' +
  name +
  '">' +
  items.map((s, i) => chip(name + ":" + i, s, s === value)).join("") +
  "</div>";
function toggle(name, i) {
  $$('[data-field="' + name + '"] button').forEach((b, j) => b.classList.toggle("on", j === +i));
}
const explain = (t) => '<p class="hint">' + esc(t) + "</p>";
function guestForm(id, at) {
  let g = copy(I.by.get(id) || guest("")),
    a = I.seated.get(id),
    statuses = ["Yes", "Pending", "No"];
  const switches = () =>
    chip("near", "Near entrance", g.near, "DoorOpen") +
    (a ? chip("pin", g.lock ? "Seat pinned" : "Pin seat", g.lock, "Pin") : "");
  let head = a
    ? '<div class="row">' +
      line(avatar(g) + "<b>" + esc(spot(g)) + "</b>") +
      tools(
        ic("relocate", "ArrowRightLeft", "Move or swap seat") + ic("unseat", "CircleDashed", "Unseat"),
      ) +
      "</div>"
    : "";
  modal(
    id ? "Guest details" : at ? "New guest · Seat " + (at[1] + 1) : "Add guest",
    head +
      field("full", "Full name", g.name, "Guest name") +
      field("group", "Group", g.group, "Family, friends, colleagues…") +
      (I.groups.length
        ? '<div class="choices">' +
          I.groups
            .slice(0, 8)
            .map((s, i) => chip("group:" + i, s))
            .join("") +
          "</div>"
        : "") +
      field("meal", "Meal or dietary note", g.meal, "Optional") +
      '<div class="field"><label>RSVP</label>' +
      options("reply", statuses, g.rsvp) +
      '</div><div id="prefs" class="choices">' +
      switches() +
      "</div>" +
      (a ? explain("A decline releases the seat. Unpin before moving this guest.") : ""),
    saveBar(
      id ? "Save" : "Add guest",
      id && !ctx().phone ? ic("delete", "Trash2", "Remove guest", "err") : "",
    ),
    (k, v) => {
      if (k === "reply") {
        g.rsvp = statuses[v];
        toggle(k, v);
      }
      if (k === "group") $("#group").textContent = I.groups[v];
      if (k === "near" || k === "pin") {
        let key = k === "near" ? "near" : "lock";
        g[key] = !g[key];
        $("#prefs").innerHTML = switches();
      }
      if (k === "unseat" || k === "relocate") {
        if (I.by.get(id).lock) return say("Save with the pin off before moving.");
        if (k === "relocate") return place(id);
        return assign(id);
      }
      if (k === "delete")
        return ask("Remove guest?", g.name + " and their seat and rules will be removed.", "Remove", () =>
          edit((q) => {
            q.guests = q.guests.filter((x) => x.id !== id);
            q.links = q.links.filter((r) => r.a !== id && r.b !== id);
            q.tables.forEach((t) => (t.seats = t.seats.map((x) => (x === id ? "" : x))));
          }),
        );
      if (k === "save") {
        g.name = txt("full");
        g.group = txt("group");
        g.meal = txt("meal");
        if (!g.name) return say("Enter a guest name.");
        if ([val("full"), val("group"), val("meal")].some((x) => x.length > 80))
          return say("Use up to 80 characters per field.");
        return edit(
          (q) => {
            if (g.rsvp === "No") {
              g.arrived = g.lock = false;
              if (a) q.tables[a.i].seats[a.j] = "";
            }
            if (id) q.guests[q.guests.findIndex((x) => x.id === id)] = g;
            else q.guests.push(g);
            if (at && g.rsvp !== "No") q.tables.find((t) => t.id === at[0]).seats[at[1]] = g.id;
          },
          {
            note: id ? "Saved changes" : g.name + " added",
            after: () => {
              filter = search = "";
              if (!id) tab = view === "floor" ? "left" : "All";
            },
          },
        );
      }
    },
  );
  if (!id) $("#full").focus();
}
function filterMenu() {
  modal(
    "Filter by group",
    choice("group", "Users", "All groups", "", filter === "") +
      I.groups.map((g, i) => choice("group:" + i, "Circle", g, "", filter === g)).join(""),
    "",
    (k, v) => {
      if (k === "group") {
        filter = I.groups[v] || "";
        close();
        draw();
      }
    },
  );
}
async function events() {
  let list = await rows();
  modal(
    "Gatherings",
    (allowed()
      ? choice("rename", "Settings2", p.name, "Edit title, date, size and scenery") +
        choice("new", "Plus", "Create gathering", "Start with your own guest list")
      : "") +
      (!ctx().phone
        ? choice("sample", "Flower", "Explore a sample", "Open a fresh garden reception")
        : explain("Choose an event saved on your Mac.")) +
      (list.length
        ? '<div class="eyebrow divider">SAVED EVENTS</div>' +
          list
            .map((r) =>
              line(
                choice("load:" + r.id, "BookOpen", r.title, "", p.id === r.id) +
                  (!ctx().phone ? ic("delete:" + r.id, "Trash2", "Delete event", "err") : ""),
              ),
            )
            .join("")
        : ""),
    (allowed() ? btn("duplicate", "Duplicate event", "Copy") : "") +
      btn("close", "Done", "", "btn solid push"),
    async (k, v) => {
      if (k === "new" || k === "rename") return eventForm(k === "new");
      if (k === "sample") {
        p = example();
        view = "floor";
        rev = 0;
        hist = [];
        ahead = [];
        reset();
        close();
        draw();
        return;
      }
      if (k === "duplicate") {
        let q = copy(p);
        q.id = uid();
        q.name = q.name.slice(0, 73) + " (copy)";
        return edit(q, { kind: "new", note: "Saved a separate copy" });
      }
      if (k === "load") return loadEvent(v);
      if (k === "delete") {
        let r = list.find((x) => x.id === v);
        return ask(
          "Delete this event?",
          r.title + " and all of its guest records will be permanently removed.",
          "Delete",
          async () => {
            if (!allowed() || ctx().phone) return say("Remove events on your Mac.");
            if (host) {
              let result = await host.sql.execute("DELETE FROM receptions WHERE id=? AND revision=?", [
                v,
                r.revision,
              ]);
              if (!result.changes) throw Error("This event changed. Refresh Events to try again.");
            } else {
              memory = offlineRows().filter((x) => x.id !== v);
              try {
                localStorage.setItem(offlineKey, JSON.stringify(memory));
              } catch {}
            }
            if (v === p.id) {
              let next = await rows();
              if (next.length) return loadEvent(next[0].id);
              p = example();
              view = "floor";
              reset();
              rev = 0;
              hist = [];
              ahead = [];
              draw();
            }
            close();
            say("Event deleted");
          },
        );
      }
    },
  );
}
function roomGrid(q, n, size) {
  let cols = Math.max(1, Math.ceil(Math.sqrt(n * 1.43))),
    r = Math.ceil(n / cols),
    d = 243 + Math.max(0, size - 8) * 12;
  q.w = Math.max(q.w, cols * d + 84);
  q.h = Math.max(q.h, r * d + 150);
  for (let i = 0; i < n; i++) {
    let y = Math.floor(i / cols),
      per = Math.min(cols, n - y * cols);
    q.tables.push(
      table(
        "Table " + pad(i + 1),
        Math.round(q.w / 2 + ((i % cols) - (per - 1) / 2) * d),
        Math.round((q.h - 72) / 2 + (y - (r - 1) / 2) * d),
        size,
      ),
    );
  }
  q.props[0].x = q.w / 2;
  q.props[0].y = q.h - 35;
}
function eventForm(fresh) {
  let orig = fresh ? blank("") : p,
    theme = orig.theme;
  modal(
    fresh ? "New gathering" : "Gathering details",
    field("eventname", "Event name", orig.name, "An evening together") +
      field("day", "Date · optional", orig.day, "YYYY-MM-DD") +
      '<div class="field"><label>Setting</label><div class="pair">' +
      themes
        .map((s, i) =>
          btn(
            "scene:" + i,
            '<span style="background:linear-gradient(135deg,' +
              palettes[i][2] +
              "," +
              palettes[i][0] +
              ');width:27px;height:27px;border-radius:50%"></span>' +
              s,
            "",
            "choice" + (i === theme ? " on" : ""),
          ),
        )
        .join("") +
      "</div></div>" +
      '<div class="pair">' +
      field("wx", "Width · m", orig.w / 50) +
      field("hy", "Depth · m", orig.h / 50) +
      "</div>" +
      (fresh
        ? '<div class="pair">' +
          field("num", "Round tables", "6") +
          field("cap", "Seats per table", "8") +
          "</div>" +
          explain("Choose 0–40 tables with 2–12 seats. The room expands to fit them.")
        : explain("Tables stay at their original size. Review any spacing warnings after resizing.")),
    saveBar(fresh ? "Create event" : "Save"),
    (k, v) => {
      if (k === "scene") {
        theme = +v;
        $$('[data-do^="scene:"]').forEach((b, i) => b.classList.toggle("on", i === theme));
      }
      if (k !== "save") return;
      let name = txt("eventname"),
        day = val("day"),
        w = Math.round(+val("wx") * 50),
        h = Math.round(+val("hy") * 50);
      if (!name || val("eventname").length > 80) return say("Choose an event name of up to 80 characters.");
      if (
        day &&
        (!/^\d{4}-\d\d-\d\d$/.test(day) ||
          !Number.isFinite(Date.parse(day)) ||
          new Date(day).toISOString().slice(0, 10) !== day)
      )
        return say("Use a real date in YYYY-MM-DD format.");
      if (!(w >= 500 && w <= 3000 && h >= 400 && h <= 3000))
        return say("Choose a width of 10–60 m and depth of 8–60 m.");
      let q = copy(orig);
      Object.assign(q, { name, day, theme, w, h });
      if (fresh) {
        let n = +val("num"),
          size = +val("cap");
        if (!Number.isInteger(n) || n < 0 || n > 40 || !Number.isInteger(size) || size < 2 || size > 12)
          return say("Choose 0–40 tables and 2–12 seats.");
        roomGrid(q, n, size);
        return edit(q, { kind: "new", note: "Ready to import guests" });
      }
      for (let t of [...q.tables, ...q.props]) {
        t.x = (t.x * w) / p.w;
        t.y = (t.y * h) / p.h;
        bounds(q, t);
      }
      return edit((z) => Object.assign(z, q), {
        after: () => {
          panX = panY = 0;
          zoom = 1;
        },
      });
    },
  );
}
function tableForm(id) {
  let target = id && getObj(id),
    t = copy(target || table("Table " + pad(p.tables.length + 1), 0, 0)),
    n = t.seats.length;
  if (!target) {
    let i = 1;
    while (p.tables.some((a) => a.name === t.name)) t.name = "Table " + pad(i++);
  }
  modal(
    target ? "Edit table" : "Add a table",
    field("label", "Table name", t.name) +
      options("shape", ["Round", "Banquet"], t.kind === "round" ? "Round" : "Banquet") +
      '<div class="box row"><span>Seats</span>' +
      line(
        ic("less", "Minus", "Fewer seats") +
          '<b id="size">' +
          n +
          "</b>" +
          ic("more", "Plus", "More seats"),
      ) +
      '</div><div id="drawing"></div>' +
      explain("Drag a table to move it. Select it and use the arrow keys to fine-tune."),
    saveBar(target ? "Update" : "Add table"),
    (k, v) => {
      if (k === "shape") {
        t.kind = +v ? "long" : "round";
        toggle(k, v);
      }
      if (k === "less" || k === "more") n = clamp(n + (k === "more" ? 1 : -1), 2, 12);
      if (k === "save") {
        let name = txt("label");
        if (!name || p.tables.some((a) => a.id !== id && a.name.toLowerCase() === name.toLowerCase()))
          return say("Choose a unique table name.");
        if (t.seats.slice(n).some(Boolean))
          return say("Empty seats above " + n + " before shrinking this table.");
        t.seats = Array.from({ length: n }, (_, j) => t.seats[j] || "");
        t.name = name;
        if (!target && !freeSpot(p, t))
          return say("No clear area. Enlarge the venue or move a table first.");
        bounds(p, t);
        return edit(
          (q) => {
            if (id) q.tables[q.tables.findIndex((z) => z.id === id)] = t;
            else q.tables.push(t);
          },
          {
            after: () => {
              selected = t.id;
              spin = false;
            },
          },
        );
      }
      preview();
    },
  );
  function preview() {
    $("#size").textContent = n;
    let cv = document.createElement("canvas");
    cv.width = 800;
    cv.height = 364;
    cv.style.cssText = "width:100%;max-height:165px;object-fit:contain";
    let c = cv.getContext("2d");
    c.translate(400, 182);
    c.scale(1.25, 1.25);
    let o = { ...t, x: 0, y: 0, angle: 0, seats: Array.from({ length: n }, (_, j) => t.seats[j] || "") };
    objectArt(c, o, p);
    marks(c, { tables: [o] }, I);
    $("#drawing").replaceChildren(cv);
  }
  preview();
}
function decoration() {
  modal(
    "Add to the venue",
    '<div class="pair">' +
      Object.entries(types)
        .map(([k, t]) => choice("prop:" + k, t[3], t[0]))
        .join("") +
      "</div>" +
      explain("The entrance is the reference for guests who prefer a shorter walk."),
    "",
    (k, v) => {
      if (k !== "prop") return;
      let t = prop(v, 0, 0);
      if (v === "entry" && p.props.some((a) => a.kind === "entry")) {
        close();
        inspect(p.props.find((a) => a.kind === "entry").id);
        return say("Drag the entrance to relocate it.");
      }
      if (!freeSpot(p, t)) return say("Make room on the plan or enlarge the venue.");
      return edit((q) => q.props.push(t), { after: () => (selected = t.id) });
    },
  );
}
function itemAction(k) {
  const id = selected,
    t = getObj(id),
    list = t.seats ? "tables" : "props";
  if (k === "rotate")
    return edit(
      (q) => {
        let o = q[list].find((t) => t.id === id);
        o.angle = (o.angle + 45) % 360;
        bounds(q, o);
      },
      { after: () => (selected = id) },
    );
  if (t.kind === "entry") return say("Drag the entrance to move it.");
  if (k === "remove") {
    if (t.seats?.some((id) => I.by.get(id)?.lock)) return say("Unpin this table’s guests first.");
    return ask(
      "Remove " + t.name + "?",
      t.seats ? "Guests return to the unseated list." : "You can undo this change.",
      "Remove",
      () => edit((q) => (q[list] = q[list].filter((a) => a.id !== id))),
    );
  }
  let b = copy(t);
  b.id = uid();
  if (b.seats) {
    b.seats.fill("");
    let i = 1;
    while (p.tables.some((t) => t.name === b.name)) b.name = "Table " + pad(i++);
  }
  if (!freeSpot(p, b)) return say("Enlarge the venue or clear some space before duplicating.");
  return edit((q) => q[list].push(b), { after: () => (selected = b.id) });
}
function warnings() {
  let w = issues(p);
  modal(
    "Plan review",
    flag(esc(summary(p).split("\n").slice(0, 2).join(" · "))) +
      (w.length
        ? w.map((s) => '<div class="line err">' + icon("CircleAlert") + esc(s) + "</div>").join("")
        : explain("No overlapping footprints or broken seating rules found.")) +
      (I.left.length ? explain("Waiting for seats · " + I.left.map((g) => g.name).join(", ")) : "") +
      explain("Footprints are approximate. Check the actual room and clearances with your venue."),
    btn("rules", "Review rules", "Link") + btn("auto", "Auto-seat", "WandSparkles", "btn solid push"),
    (k) => (k === "auto" ? compare() : ruleSheet()),
  );
}
function ruleSheet() {
  let a = "",
    b = "",
    type = "together";
  const label = (g) => g.name + " · " + (g.group || spot(g));
  function render() {
    modal(
      "Seating rules",
      explain(
        "Keep guests at the same table or on separate tables. Pin an exact chair from Guest details.",
      ) +
        options("rule", ["Together", "Apart"], type === "apart" ? "Apart" : "Together") +
        ["a", "b"]
          .map((k, i) =>
            choice("choose:" + k, "Users", I.by.get(i ? b : a)?.name || "Choose guest " + (i + 1)),
          )
          .join("") +
        btn("apply", "Add rule", "Plus", "btn solid") +
        '<div class="eyebrow divider">' +
        p.links.length +
        " RULES</div>" +
        p.links
          .map(
            (r, i) =>
              '<div class="row">' +
              icon(r.type === "apart" ? "Unlink" : "Link") +
              '<div class="grow">' +
              esc(I.by.get(r.a).name + " & " + I.by.get(r.b).name) +
              '<small class="clip">' +
              (r.type === "apart" ? "Keep apart" : "Seat together") +
              "</small></div>" +
              ic("drop:" + i, "Trash2", "Remove rule") +
              "</div>",
          )
          .join(""),
      btn("ai", "Describe rules", "Sparkles") + btn("done", "Done", "", "btn push"),
      async (k, v) => {
        if (k === "done") close();
        if (k === "ai") return describe();
        if (k === "rule") {
          type = +v ? "apart" : "together";
          toggle(k, v);
        }
        if (k === "drop") {
          if (await edit((q) => q.links.splice(+v, 1))) render();
        }
        if (k === "apply") {
          if (!a || !b || a === b) return say("Choose two different people.");
          if (p.links.some((r) => [r.a, r.b].includes(a) && [r.a, r.b].includes(b)))
            return say("This pair already has a rule. Remove it to change it.");
          if (await edit((q) => q.links.push({ a, b, type }))) {
            a = b = "";
            render();
          }
        }
        if (k === "choose") {
          modal(
            "Choose a guest",
            field("lookup", "", "", "Find a name") + '<div id="candidates"></div>',
            btn("back", "Back", "ArrowLeft"),
            (key, id) => {
              if (key === "take") {
                if (v === "a") a = id;
                else b = id;
              }
              render();
            },
          );
          let lookup = () =>
            ($("#candidates").innerHTML = I.going
              .filter(
                (g) =>
                  g.id !== (v === "a" ? b : a) &&
                  label(g).toLowerCase().includes(val("lookup").toLowerCase()),
              )
              .map((g) => btn("take:" + g.id, who(g) + esc(spot(g)), "", "person"))
              .join(""));
          $("#lookup").oninput = lookup;
          lookup();
          $("#lookup").focus();
        }
      },
    );
  }
  render();
}
function compare() {
  if (!I.going.length) return say("Add guests first.");
  if (!p.tables.length) return say("Add a table before arranging guests.");
  let modes = ["keep", "family", "mix"],
    labels = ["Fill gaps", "By group", "Mix groups"],
    descriptions = [
      "Keep existing seats and fill open chairs.",
      "Bring people from each group together. Only pinned seats are fixed.",
      "Mix groups across tables and balance headcounts. Only pinned seats are fixed.",
    ];
  let results = modes.map((m) => solve(p, m)),
    i = 0;
  function render() {
    let { q, count, warnings, reason } = results[i],
      newI = indexPlan(q),
      changes = I.going.filter((g) => {
        let z = newI.seated.get(g.id),
          a = I.seated.get(g.id);
        return z?.i !== a?.i || z?.j !== a?.j;
      });
    let before = false,
      focusId = "";
    const location = (index, g) => {
      const a = index.seated.get(g.id);
      return a ? a.t.name + " · " + pad(a.j + 1) : "Unseated";
    };
    const seatsText = (index, g) => esc(location(index, g));
    function preview() {
      const idx = before ? I : newI;
      const canvas = mapCanvas(before ? p : q, Math.min(2, 2100 / p.w, 1700 / p.h));
      const c = canvas.getContext("2d");
      canvas.className = "stamp";
      for (const g of changes) {
        if (focusId && g.id !== focusId) continue;
        const target = idx.seated.get(g.id);
        if (!target) continue;
        const { t, j } = target,
          [x, y] = chairs(t)[j],
          angle = (t.angle * Math.PI) / 180;
        const color = before ? "#922d44" : "#126352";
        c.save();
        c.translate(
          t.x + x * Math.cos(angle) - y * Math.sin(angle),
          t.y + x * Math.sin(angle) + y * Math.cos(angle),
        );
        circle(c, 0, 0, focusId ? 34 : 23, null, "white", focusId ? 13 : 9);
        circle(c, 0, 0, focusId ? 34 : 23, null, color, focusId ? 8 : 5);
        c.restore();
      }
      $("#mini").replaceChildren(canvas);
      $("#mini").setAttribute("aria-label", before ? "Current plan" : "Proposed seating");
      const g = I.by.get(focusId);
      $("#change-label").textContent = g
        ? g.name + " · " + location(idx, g)
        : before
          ? "Currently seated · " + I.seated.size
          : "Proposed · " + count + " of " + I.going.length + " seated";
      for (const el of $$(".change-row")) {
        const on = el.dataset.do === "difference:" + focusId;
        el.classList.toggle("on", on);
        el.setAttribute("aria-pressed", on);
      }
      toggle("version", before ? 0 : 1);
    }
    const review =
      '<div class="compare"><div class="compare-plan stack"><div class="row wrap">' +
      options("version", ["Before", "After"], "After") +
      '<small class="clip" id="change-label"></small></div><div id="mini" role="img"></div></div>' +
      '<div class="change-list"><div class="row"><b>' +
      changes.length +
      " " +
      (changes.length === 1 ? "change" : "changes") +
      "</b><small>" +
      warnings.length +
      ' warnings</small></div><div class="change-scroll">' +
      (changes.length
        ? changes
            .map((g) =>
              btn(
                "difference:" + g.id,
                avatar(g) +
                  '<div class="grow clip"><b class="clip">' +
                  esc(g.name) +
                  '</b><small class="clip">' +
                  seatsText(I, g) +
                  " → " +
                  seatsText(newI, g) +
                  "</small></div>" +
                  icon("Focus", 15),
                "",
                "change-row left",
                'title="Find on plan"',
              ),
            )
            .join("")
        : explain("No seats would change.")) +
      "</div></div></div>";
    modal(
      "Compare seating plans",
      options("mode", labels, labels[i]) +
        explain(descriptions[i]) +
        review +
        (reason.length ? flag("Still unseated · " + esc(reason.join(", "))) : "") +
        warnings.map((s) => explain(s)).join(""),
      saveBar("Apply plan"),
      (k, v) => {
        if (k === "version") {
          before = v === "0";
          preview();
          return;
        }
        if (k === "difference") {
          focusId = focusId === v ? "" : v;
          preview();
          return;
        }
        if (k === "mode") {
          i = +v;
          render();
        }
        if (k === "save") {
          const go = async () => {
            if (await edit((x) => (x.tables = copy(q.tables)), { note: "Seating plan applied" }))
              celebrate(changes.map((g) => g.id));
          };
          if (reason.length || warnings.length)
            return ask(
              "Keep this partial plan?",
              I.going.length -
                count +
                " unseated guests and " +
                warnings.length +
                " layout or seating warnings remain.",
              "Apply anyway",
              go,
            );
          return go();
        }
      },
      982,
    );
    preview();
  }
  render();
}
function csvLine(a) {
  return a.map((x) => '"' + String(x ?? "").replaceAll('"', '""') + '"').join(",");
}
let delivered = "";
function validTable(t) {
  return (
    t?.format === "cove.browser-table/1" &&
    typeof t.id === "string" &&
    /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(t.id) &&
    Array.isArray(t.headers) &&
    t.headers.length > 0 &&
    t.headers.every((s) => typeof s === "string") &&
    Array.isArray(t.rows) &&
    t.rows.length <= 240 &&
    t.rows.length &&
    t.rows.every(
      (r) =>
        Array.isArray(r) &&
        r.length === t.headers.length &&
        r.every((v) => v === null || typeof v === "string"),
    )
  );
}
function delivery(c) {
  if (
    c.browserTable?.id &&
    c.browserTable.id !== delivered &&
    can("ui.acceptBrowserTable") &&
    c.surface === "panel"
  ) {
    const t = c.browserTable;
    if (!validTable(t)) return say("Check the browser table. Use a header row and up to 240 guests.");
    delivered = t.id;
    if (!$("#popup").firstChild && !drag && !saving) return reviewWeb(t).catch(fail);
    say("A table is ready. Open Import to review it.");
  }
  if (
    c.suggestedText?.text &&
    c.suggestedText.text !== delivered &&
    !$("#popup").firstChild &&
    !drag &&
    !saving
  ) {
    delivered = c.suggestedText.text;
    describe(delivered.slice(0, 1600));
  }
}
async function reviewWeb(t) {
  if (!validTable(t)) return say("Check the browser table and try again.");
  if (t.rows.some((r) => r.includes(null)))
    return say("Some cells are unconfirmed. Confirm them in the browser before importing.");
  if (p.received.includes(t.id)) {
    await host.ui.acceptBrowserTable(t.id);
    say("Already imported.");
    return;
  }
  if (
    host &&
    (
      await host.sql.query("SELECT id FROM receptions WHERE instr(body,?)>0 LIMIT 1", [
        JSON.stringify(t.id),
      ])
    ).length
  ) {
    await host.ui.acceptBrowserTable(t.id);
    say("Already imported in a saved event.");
    return;
  }
  if ($("#popup").firstChild && !$("#paste")) return say("Open Import to review the browser table.");
  importSheet([t.headers, ...t.rows].map(csvLine).join("\n"), t.id);
}
function importSheet(data = "", source = "") {
  const browser = ctx().browserTable;
  modal(
    "Import guests",
    explain(
      "Paste from a spreadsheet or use a CSV or TSV file. One person per row. Use a Name header to map columns in any order.",
    ) +
      '<div class="choices">' +
      (host && can("files.open") ? chip("open", "Open file", false, "FileUp") : "") +
      (!source
        ? importSources()
            .map(([id, name, i]) => chip(id, name, false, i))
            .join("")
        : "") +
      chip("example", "Try example") +
      chip("template", "Template", false, "Download") +
      (browser && !source ? chip("web", "Review browser table", false, "Globe") : "") +
      "</div>" +
      '<small id="input-note" role="status"></small>' +
      field(
        "paste",
        "Name, Group, RSVP, Meal",
        data,
        "Lena Park, Friends, Yes, Vegetarian\nJordan Lee, Family, Pending",
        true,
      ) +
      explain(
        "Names and groups stay in this copy. Blank replies count as Yes. Unknown replies become Pending.",
      ) +
      (source
        ? flag("Review all rows from Ask Cove. This delivery is acknowledged only after saving.")
        : ""),
    saveBar("Review list"),
    async (k) => {
      if (k === "web") return reviewWeb(browser);
      if (k === "open" || importSources().some(([key]) => key === k)) {
        if (await collectInput(k)) source = "";
        return;
      }
      if (k === "example") {
        $("#paste").textContent =
          "Name,Group,RSVP,Meal\nLena Park,Friends,Yes,Vegetarian\nJordan Lee,Family,Pending,\nSam Lee,Family,Yes,";
        source = "";
      }
      if (k === "template") return saveText("Gather.csv", "Name,Group,RSVP,Meal\n");
      if (k !== "save") return;
      const text = val("paste"),
        incoming = readRoster(parseCSV(text)),
        seen = new Set(p.guests.map((g) => g.name.toLowerCase())),
        dups = new Set();
      for (let g of incoming) {
        let n = g.name.toLowerCase();
        if (seen.has(n)) dups.add(g.id);
        seen.add(n);
      }
      let keep = false;
      function render() {
        let items = incoming.filter((g) => keep || !dups.has(g.id));
        modal(
          "Review " + incoming.length + " guests",
          explain("Add to " + p.name + " · " + p.guests.length + " already invited") +
            (dups.size
              ? flag(
                  dups.size +
                    " matching names. " +
                    (keep ? "All rows included." : "Matching rows skipped."),
                ) + chip("repeat", keep ? "Skip matching names" : "Keep same-name guests")
              : "") +
            "<div>" +
            incoming
              .map(
                (g) =>
                  '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--edge);opacity:' +
                  (items.includes(g) ? 1 : 0.55) +
                  '">' +
                  who(g) +
                  "<small>" +
                  esc(g.meal) +
                  '</small><span class="badge">' +
                  (items.includes(g) ? esc(g.rsvp) : "Skip") +
                  "</span></div>",
              )
              .join("") +
            "</div>",
          btn("back", "Back", "ArrowLeft") +
            btn("append", "Add " + items.length + " guests", "", "btn solid push"),
          async (k) => {
            if (k === "repeat") {
              keep = !keep;
              render();
            }
            if (k === "back") importSheet(text, source);
            if (k === "append") {
              if (!items.length) return say("No new rows selected.");
              if (p.guests.length + items.length > 240)
                return say("Choose fewer rows. One event holds up to 240 guests.");
              if (
                await edit(
                  (q) => {
                    q.guests.push(...items);
                    if (source) q.received = [...q.received, source].slice(-200);
                  },
                  {
                    note: items.length + " guests added",
                    after: () => {
                      filter = search = "";
                      tab = view === "floor" ? "left" : "All";
                    },
                  },
                )
              ) {
                if (source)
                  try {
                    await host.ui.acceptBrowserTable(source);
                  } catch {
                    say("Guests saved. Reopen the browser table to acknowledge this import.");
                  }
              }
            }
          },
          570,
        );
      }
      render();
    },
    545,
  );
}
function extras() {
  modal(
    "Gather",
    line(
      ic("undo", "Undo2", "Undo", "", hist.length ? "" : "disabled") +
        ic("redo", "Redo2", "Redo", "", ahead.length ? "" : "disabled") +
        "<small>" +
        (rev ? (host ? "Saved in Cove" : "Saved in this browser") : "Sample · first edit saves a copy") +
        "</small>",
    ) +
      choice("events", "BookOpen", "Gatherings", "Switch, duplicate or create an event") +
      choice("details", "Settings2", "Event and venue", "Title, date, room size and setting") +
      choice("info", "CircleCheck", "Review plan", issues(p).length + " warnings") +
      choice("brief", "MessageCircle", "Review with Cove", "Share counts without guest names") +
      choice("ai", "Sparkles", "Describe seating rules", "Review the proposed pairs before adding them") +
      choice("guide", "CircleHelp", "Using Gather"),
    "",
    (k) => {
      close();
      if (k === "events") return events();
      if (k === "details") return eventForm(false);
      if (k === "undo" || k === "redo") return historyStep(k === "undo");
      if (k === "info") return warnings();
      if (k === "ai") return describe();
      if (k === "brief") return brief();
      if (k === "guide")
        modal(
          "Using Gather",
          [
            [
              "BookOpen",
              "Start a gathering",
              "Open the event name to create a blank event. The garden is an editable sample.",
            ],
            [
              "UserRoundPlus",
              "Fill the guest list",
              "Paste from a sheet or add a guest. Pending replies reserve a seat. Declines are left out.",
            ],
            [
              "Armchair",
              "Seat and swap",
              "Drag onto a chair or tap a name, then a seat. Occupied seats swap. Click a table for seat numbers, locks and rotation.",
            ],
            [
              "Move",
              "Adjust the layout",
              "Drag tables, zoom with a pinch or scroll, then drag the background to pan. A selected item moves with arrow keys.",
            ],
            [
              "Box",
              "Tour the venue",
              "Drag to orbit, scroll or pinch to zoom. Choose a table for a closer look.",
            ],
            [
              "UserRoundCheck",
              "Work the door",
              "On your Mac, pair a phone and allow editing. Open Check-in, search by name or table and tap Check in. Tap Arrived to correct a mistake.",
            ],
          ]
            .map(
              ([i, t, d]) =>
                '<div class="box">' + icon(i, 21) + "<div><b>" + t + "</b>" + explain(d) + "</div></div>",
            )
            .join(""),
          btn("close", "Got it", "", "btn solid push"),
        );
    },
  );
}
function brief() {
  modal(
    "Review with Cove",
    explain(
      "Only these totals and numbered tables will go into your draft. No guest names, groups or meals.",
    ) +
      '<div class="flag" style="white-space:pre-line">' +
      esc(summary(p)) +
      "</div>" +
      field(
        "question",
        "Add a question",
        "Where can we free up seats without splitting a group?",
        "",
        true,
      ),
    can("chat.addToDraft")
      ? saveBar("Add to draft")
      : btn("save", "Save summary", "Download", "btn solid push"),
    async (k) => {
      if (k !== "save") return;
      let s = summary(p) + "\n" + val("question").slice(0, 1800);
      if (!can("chat.addToDraft")) return saveText("Seating-summary.txt", s);
      let r = await host.chat.addToDraft(s);
      if (r?.ok) {
        close();
        say("Added to your draft. Review it in Chat.");
      }
    },
  );
}
function describe(text = "") {
  let candidates = I.going,
    mode = can("ai.generateLocal") ? "device" : "selected";
  const lineFor = (g, i) => "G" + (i + 1) + " · " + g.name;
  function sheet(value) {
    modal(
      "Describe seating rules",
      explain(
        "Use guest numbers instead of names. Only your instruction and the number of eligible guests go to the model. Check the text before sending.",
      ) +
        '<div style="overflow:auto;max-height:128px" class="pair">' +
        candidates.map((g, i) => btn("insert:" + i, esc(lineFor(g, i)), "", "left clip")).join("") +
        "</div>" +
        field(
          "prompt",
          "Instructions",
          value,
          "Seat G1 and G2 together. Keep G3 and G4 apart. Keep G5 near the entrance.",
          true,
        ) +
        (can("ai.generateLocal")
          ? options(
              "engine",
              ["On device", "Selected model"],
              mode === "device" ? "On device" : "Selected model",
            )
          : "") +
        '<div id="privacy" class="hint">' +
        (mode === "selected"
          ? "The selected model may run remotely."
          : "Use only the model installed on this Mac.") +
        "</div>" +
        (!can("ai.generate") && !can("ai.generateLocal")
          ? flag("Open in Cove to interpret instructions. You can set pairs manually here.")
          : "") +
        '<div id="loading"></div>',
      btn("manual", "Set manually") +
        (can("ai.generate") || can("ai.generateLocal")
          ? btn("send", "Review proposal", "Sparkles", "btn solid push")
          : ""),
      async (k, v) => {
        if (k === "insert") {
          $("#prompt").append(" G" + (+v + 1) + " ");
          return;
        }
        if (k === "engine") {
          mode = +v ? "selected" : "device";
          toggle(k, v);
          $("#privacy").textContent = +v
            ? "The selected model may run remotely."
            : "Use only the model installed on this Mac.";
        }
        if (k === "manual") return ruleSheet();
        if (k !== "send") return;
        let query = val("prompt");
        if (!query || query.length > 1600) return say("Describe the rule in 1–1,600 characters.");
        let token = phase;
        let prompt =
          'Convert instructions into JSON only: {"together":[[1,2]],"apart":[[3,4]],"near":[5]}. Use empty lists by default. Only include explicitly requested pairs and near-entrance requests. G numbers refer to people 1 through ' +
          candidates.length +
          ". Never guess names. Instruction: " +
          query;
        $("#loading").textContent = "Interpreting rules… Close to cancel.";
        $$("#popup button:not([data-do=close])").forEach((b) => (b.disabled = true));
        $("#prompt").contentEditable = "false";
        closeHook = () => host.ai.cancel().catch(() => {});
        try {
          let result = await (mode === "device" ? host.ai.generateLocal(prompt) : host.ai.generate(prompt));
          if (phase !== token) return;
          closeHook = null;
          let raw = JSON.parse(result.replace(/^```(?:json)?\s*|\s*```$/g, "")),
            links = [],
            near = [];
          let get = (n) => (Number.isInteger(n) ? candidates[n - 1] : null);
          for (let type of ["together", "apart"])
            for (let pair of raw[type] || []) {
              if (!Array.isArray(pair) || pair.length !== 2) throw Error();
              let [a, b] = pair.map(get);
              if (!a || !b || a === b) throw Error();
              if (
                [...p.links, ...links].some((r) => [a.id, b.id].includes(r.a) && [a.id, b.id].includes(r.b))
              )
                continue;
              links.push({ type, a: a.id, b: b.id });
            }
          for (let n of raw.near || []) {
            let g = get(n);
            if (!g) throw Error();
            if (!near.includes(g.id)) near.push(g.id);
          }
          if (!links.length && !near.length) throw Error();
          modal(
            "Proposed rules",
            flag(esc(query)) +
              links
                .map((r) => explain(I.by.get(r.a).name + " + " + I.by.get(r.b).name + " · " + r.type))
                .join("") +
              near.map((id) => explain(I.by.get(id).name + " · Near entrance")).join(""),
            btn("back", "Revise", "ArrowLeft") + btn("save", "Add rules", "", "btn solid push"),
            (k) => {
              if (k === "back") return sheet(query);
              if (k === "save")
                return edit(
                  (q) => {
                    q.links.push(...links);
                    q.guests.forEach((g) => {
                      if (near.includes(g.id)) g.near = true;
                    });
                  },
                  { note: "Rules saved. Use Auto-seat to compare plans." },
                );
            },
          );
        } catch {
          if (phase === token) {
            closeHook = null;
            sheet(query);
            say("No usable new rules. Check your model access and guest numbers, or set them manually.");
          }
        }
      },
      555,
    );
  }
  sheet(text);
}
