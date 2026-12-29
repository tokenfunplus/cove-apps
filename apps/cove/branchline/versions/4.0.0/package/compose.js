import { thumbnail } from "./extras.js";
import { $, element as el, button } from "./words.js";
import { insert, points, batch, paste, changeNodes, locateUid, linkTypes } from "./model.js";

const edgeNames = [
  ["Related to", "\u5173\u8054"],
  ["Causes", "\u5bfc\u81f4"],
  ["Depends on", "\u4f9d\u8d56"],
  ["Contradicts", "\u77db\u76fe"],
];
export const edgeName = (type, lang) =>
  edgeNames[linkTypes.indexOf(type)]?.[lang === "zh" ? 1 : 0] || type;
const glyphs = {
  more: "M5 12h.5M12 12h.5M19 12h.5",
  close: "M6 6l12 12M6 18 18 6",
  child: "M5 4v8q0 3 3 3h12m-5-5 5 5-5 5",
  sibling: "M12 4v16M4 12h16",
  edit: "M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4",
  settings: "M4 6h10m4 0h2M4 12h3m4 0h9M4 18h8m4 0h4M14 4h4v4h-4zM7 10h4v4H7zM12 16h4v4h-4z",
  link: "M9 15l6-6m-4-3 2-2a5 5 0 0 1 7 7l-2 2M6 11l-2 2a5 5 0 0 0 7 7l2-2",
  copy: "M9 9h11v12H9zM15 6V3H4v12h2",
  move: "M4 5h6l2 2h8v12H4zM8 13h8m-3-3 3 3-3 3",
  remove: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7",
  ai: "M10 4Q12 12 19 13Q12 14 10 22Q8 14 2 13Q9 12 10 4ZM18 2v6m-3-3h6",
  paste: "M9 4H5v17h14V4h-4M9 2h6v5H9zM9 12h6m-6 4h6",
};
export function createComposer({
  get,
  apply,
  pick,
  locate,
  notify,
  ai,
  revealMap,
  canvas,
  links,
  defaults,
}) {
  const w = (en, zh) => (get().lang === "zh" ? zh : en);
  const host = $("network"),
    box = host.closest(".board"),
    bar = el("div", "edit-bar", "");
  const dialog = $("nodeDetails"),
    form = $("detailsBody");
  const selected = new Set();
  const menu = el("div", "desk-popup node-menu", "");
  menu.popover = "auto";
  box.append(menu);
  let multi = false;
  let clip, anchor, input, frame, activeMap, mode;
  const current = () => {
    const { map, route, stop } = get();
    return map.routes[route].stops[stop];
  };
  const ok = () => !get().busy && !get().frozen;
  bar.hidden = true;
  bar.setAttribute("role", "toolbar");
  box.append(bar);
  const write = (update) => {
    try {
      apply(update);
      return true;
    } catch (err) {
      notify(err.message);
      return false;
    }
  };
  function mark() {
    for (const n of host.querySelectorAll(".bl-idea"))
      n.classList.toggle("multi", selected.size > 1 && selected.has(n.dataset.uid));
  }
  let committed;
  host.addEventListener("focusout", (event) => {
    if (!host.contains(event.relatedTarget)) committed = undefined;
  });
  function clear() {
    committed = undefined;
    if (menu.matches(":popover-open")) menu.hidePopover();
    selected.clear();
    anchor = undefined;
    bar.hidden = true;
    if (input) {
      const old = input;
      input = undefined;
      old.remove();
      box.querySelector(".add-accept")?.remove();
    }
    mark();
  }
  function position() {
    frame = undefined;
    if (!anchor || !input) return;
    const node =
      input?.dataset.branch !== undefined
        ? host.querySelector('[data-route="' + input.dataset.branch + '"]')
        : [...host.querySelectorAll(".bl-idea")].find((n) => n.dataset.uid === anchor);
    const popup = input;
    if (input.dataset.add) {
      const bounds = box.getBoundingClientRect(),
        vp = host.getBoundingClientRect();
      input.style.width = Math.min(285, vp.width - 18) + "px";
      input.style.left = vp.left - bounds.left + (vp.width - input.offsetWidth) / 2 + "px";
      input.style.top = vp.top - bounds.top + vp.height - input.offsetHeight - 10 + "px";
      return;
    }
    if (!node || host.hidden || !ok()) {
      popup.hidden = true;
      return;
    }
    const bounds = box.getBoundingClientRect(),
      vp = host.getBoundingClientRect(),
      target = node.getBoundingClientRect();
    popup.hidden =
      target.bottom < vp.top ||
      target.top > vp.bottom ||
      target.right < vp.left ||
      target.left > vp.right;
    if (popup.hidden) return;
    const x = (target.left + target.right) / 2 - bounds.left;
    if (input) input.style.width = Math.min(Math.max(190, target.width + 18), vp.width - 16) + "px";
    const h = popup.offsetHeight;
    const y = input
      ? (target.top + target.bottom - h) / 2
      : target.top - h - 8 < vp.top
        ? target.bottom + 8
        : target.top - h - 8;
    popup.style.left =
      Math.max(6, Math.min(x - popup.offsetWidth / 2, bounds.width - popup.offsetWidth - 8)) + "px";
    popup.style.top = Math.min(vp.bottom - h, Math.max(vp.top, y)) - bounds.top + "px";
    mark();
  }
  function onFrame() {
    if (!anchor || !input || frame) return;
    frame = requestAnimationFrame(position);
  }
  function action(key, label, run) {
    const b = button("", run);
    b.id = "tool-" + key;
    b.title = label;
    b.setAttribute("aria-label", label);
    const ns = "http://www.w3.org/2000/svg",
      svg = document.createElementNS(ns, "svg"),
      p = document.createElementNS(ns, "path");
    svg.setAttribute("viewBox", "0 0 24 24");
    p.setAttribute("d", glyphs[key]);
    svg.append(p);
    b.append(svg, el("span", "", label.split(" · ")[0]));
    bar.append(b);
  }
  function pin() {
    const { route, stop } = get();
    canvas.pin(route, stop, !current().pinned);
  }
  function optionsAt(x, y) {
    if (!ok()) return;
    const option = (key, name, run) => {
      const b = button(name, () => {
        menu.hidePopover();
        run();
      });
      b.id = "opt-" + key;
      return b;
    };
    menu.replaceChildren();
    if (ids().length === 1) {
      menu.append(
        option("rename", w("Rename", "\u6539\u540d"), () => inline()),
        option("sibling", w("New sibling · Enter", "\u540c\u7ea7\u8282\u70b9 · Enter"), () =>
          add("sibling"),
        ),
        option("child", w("New child · Tab", "\u5b50\u8282\u70b9 · Tab"), () => add("child")),
        option("settings", w("Details & style", "\u8be6\u60c5\u4e0e\u6837\u5f0f"), () => details()),
        option("link", w("Connect ideas", "\u5efa\u7acb\u5173\u7cfb"), () => details("link")),
        option("links", w("Link another map", "\u8de8\u56fe\u94fe\u63a5"), links),
        option(
          "pin",
          current().pinned
            ? w("Unpin", "\u53d6\u6d88\u56fa\u5b9a")
            : w("Pin position", "\u56fa\u5b9a\u4f4d\u7f6e"),
          pin,
        ),
        option("ai", w("Expand with AI", "AI \u6269\u5199"), () => ai("expand")),
      );
    }
    menu.append(
      option(
        "select",
        multi ? w("End selection", "\u7ed3\u675f\u591a\u9009") : w("Select multiple", "\u591a\u9009"),
        () => {
          multi = !multi;
          if (!multi) clear();
          else show(current().uid);
        },
      ),
      option("copy", w("Copy", "\u590d\u5236"), copy),
    );
    if (clip) menu.append(option("paste", w("Paste", "\u7c98\u8d34"), duplicate));
    menu.append(
      option("move", w("Move to branch", "\u79fb\u52a8\u5230\u5206\u652f"), () => details("move")),
      option("remove", w("Delete", "\u5220\u9664"), remove),
    );
    menu.showPopover();
    menu.style.left = Math.max(4, Math.min(x, innerWidth - menu.offsetWidth - 5)) + "px";
    menu.style.top = Math.max(4, Math.min(y, innerHeight - menu.offsetHeight - 5)) + "px";
    menu.querySelector("button").focus({ preventScroll: true });
  }
  function show(uid) {
    if (!ok() || !uid || host.hidden) return;
    anchor = uid;
    if (!selected.size) selected.add(uid);
    bar.hidden = false;
    bar.replaceChildren();
    if (selected.size === 1 && !multi) {
      action("edit", w("Rename", "\u6539\u540d"), () => inline());
      action("child", w("Child · Tab", "\u5b50\u8282\u70b9 · Tab"), () => add("child"));
      action("link", w("Connect", "\u8fde\u63a5"), () => details("link"));
    } else {
      bar.append(el("strong", "", String(selected.size)));
      action("settings", w("Style", "\u6837\u5f0f"), () => details("batch"));
      action("move", w("Move", "\u79fb\u52a8"), () => details("move"));
      action("copy", w("Copy", "\u590d\u5236"), copy);
    }
    if (clip) action("paste", w("Paste", "\u7c98\u8d34"), duplicate);
    action("more", w("More", "\u66f4\u591a"), (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      optionsAt(r.left, r.bottom);
    });
    action("close", w("Close", "\u6536\u8d77"), () => {
      multi = false;
      clear();
    });
    mark();
  }
  function selectMany(all) {
    if (!all.length) {
      multi = false;
      clear();
      return;
    }
    const uids = Array.from(all),
      next = locateUid(get().map, uids.at(-1));
    pick(next.route, next.stop, "multi");
    uids.forEach((k) => selected.add(k));
    show(uids.at(-1));
  }
  function connect(from, to, type) {
    const { route, stop } = locateUid(get().map, from);
    pick(route, stop, "find");
    details("link", { from, to, type });
  }
  function sync(where) {
    if (activeMap !== get().map) {
      activeMap = get().map;
      multi = false;
      clear();
    }
    if (where === "station" && ok()) {
      selected.clear();
      show(current().uid);
    } else if (where) clear();
  }
  function inline(branch = false, adding, at) {
    if (!ok()) return;
    const { map, route, stop } = get(),
      b = map.routes[route],
      s = b.stops[stop];
    clear();
    anchor = s.uid;
    selected.add(anchor);
    const field = (input = el("input", "inline-name", ""));
    field.id = "inlineName";
    field.maxLength = 80;
    if (adding) {
      field.dataset.add = adding;
      field.placeholder =
        adding === "branch"
          ? w("Name this branch", "\u8f93\u5165\u5206\u652f\u540d\u79f0")
          : adding === "child"
            ? w("New child idea", "\u8f93\u5165\u5b50\u8282\u70b9\u540d\u79f0")
            : w("New sibling idea", "\u8f93\u5165\u540c\u7ea7\u8282\u70b9\u540d\u79f0");
    } else field.value = branch ? b.name : s.label;
    field.setAttribute("aria-label", field.placeholder || w("Rename", "\u6539\u540d"));
    if (branch) field.dataset.branch = route;
    box.append(field);
    position();
    if (field.hidden) {
      clear();
      $(branch ? "editBranch" : "editIdea").click();
      return;
    }
    const finish = (save, focus) => {
      if (input !== field) return;
      const value = field.value.trim();
      clear();
      if (save && value && get().map === map && adding) {
        const update = insert(map, route, stop, adding, value);
        const r = update.map.routes[update.route];
        if (at) r.position = at;
        const style = defaults();
        if (style) r.stops[update.stop].style = { ...style };
        if (write(update) && at) canvas.setLayout("free");
      } else if (save && value && get().map === map && value !== (branch ? b.name : s.label)) {
        const routes = structuredClone(map.routes);
        if (branch) routes[route].name = value;
        else routes[route].stops[stop].label = value;
        write({ map: { ...map, routes }, route, stop });
      }
      if (focus) {
        locate();
        if (save && value) committed = current().uid;
      }
    };
    field.onblur = () => finish(true, false);
    field.onkeydown = (e) => {
      if (e.isComposing) return;
      if (["Enter", "Escape", "Tab"].includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        finish(e.key !== "Escape", true);
        if (e.key === "Tab") add("child");
      }
    };
    if (adding) {
      const accept = button("✓", () => finish(true, true), "add-accept primary");
      accept.setAttribute("aria-label", w("Add idea", "\u6dfb\u52a0\u8282\u70b9"));
      accept.onpointerdown = (e) => e.preventDefault();
      box.append(accept);
      const rect = box.getBoundingClientRect(),
        fieldBox = field.getBoundingClientRect();
      accept.style.left = fieldBox.right - rect.left - 38 + "px";
      accept.style.top = fieldBox.top - rect.top + 3 + "px";
    }
    field.focus({ preventScroll: true });
    field.select();
  }
  function add(action, at) {
    if (!ok()) return;
    const hidden = host.hidden;
    revealMap();
    if (hidden) requestAnimationFrame(() => inline(false, action, at));
    else inline(false, action, at);
  }
  function ids() {
    return selected.size ? [...selected] : [current().uid];
  }
  function copy() {
    const { map } = get(),
      set = new Set(ids());
    clip = structuredClone({
      nodes: points(map).filter((s) => set.has(s.uid)),
      edges: (map.relations || []).filter((e) => set.has(e.from) && set.has(e.to)),
    });
    notify(
      w(
        "Copied " + clip.nodes.length + " · Paste in this workspace",
        "\u5df2\u590d\u5236 " +
          clip.nodes.length +
          " \u9879，\u53ef\u7c98\u8d34\u5230\u5f53\u524d\u5de5\u4f5c\u533a",
      ),
    );
    show(anchor || current().uid);
    host.focus({ preventScroll: true });
  }
  function duplicate() {
    if (!clip) return;
    const { map, route, stop } = get();
    if (write(paste(map, clip, route, stop))) locate();
  }
  function remove() {
    try {
      if (write(batch(get().map, ids(), null))) locate();
    } catch {
      notify(w("Keep one idea on the map.", "\u8bf7\u81f3\u5c11\u4fdd\u7559\u4e00\u4e2a\u8282\u70b9。"));
    }
  }
  function details(next = "edit", edge) {
    if (!ok()) return;
    mode = next;
    const { map, route, stop, lang } = get(),
      s = current(),
      list = ids();
    const choice = (id, values, value) => {
      const control = el("select", "", "");
      control.id = id;
      for (const [k, name] of values) control.append(new Option(name, k));
      control.value = value;
      return control;
    };
    const field = (name, item) => {
      const label = el("label", "detail-field", name);
      label.htmlFor = item.id;
      label.append(item);
      form.append(label);
      return item;
    };
    const text = (id, value, maxLength = 80) => {
      const control = el("input", "", "");
      control.id = id;
      control.maxLength = maxLength;
      control.value = value || "";
      return control;
    };
    const save = button(w("Apply", "\u5e94\u7528"), () => {}, "primary");
    save.id = "nodeApply";
    const status = el("p", "fine", "");
    status.setAttribute("role", "status");
    const commit = (update) => {
      if (map !== get().map) return;
      try {
        apply(update);
        dialog.close();
      } catch (e) {
        status.textContent = e.message;
      }
    };
    form.replaceChildren();
    $("detailsHeading").textContent =
      mode === "move"
        ? w("Move ideas", "\u79fb\u52a8\u8282\u70b9")
        : mode === "link"
          ? w("Connect ideas", "\u8282\u70b9\u5173\u7cfb")
          : w("Idea details", "\u8282\u70b9\u8be6\u60c5");
    if (mode === "batch") {
      $("detailsHeading").textContent =
        w("Edit selection", "\u6279\u91cf\u7f16\u8f91") + " · " + list.length;
      const keep = ["keep", w("Keep original", "\u4fdd\u6301\u539f\u6837")];
      const color = field(
        w("Color", "\u989c\u8272"),
        choice(
          "batchColor",
          [
            keep,
            ["", w("Branch", "\u8ddf\u968f\u5206\u652f")],
            ["#7254ce", w("Violet", "\u7d2b\u8272")],
            ["#087e72", w("Teal", "\u9752\u8272")],
            ["#c75922", w("Orange", "\u6a59\u8272")],
            ["#3971c9", w("Blue", "\u84dd\u8272")],
            ["#bf3764", w("Berry", "\u73ab\u7ea2")],
          ],
          "keep",
        ),
      );
      const shape = field(
        w("Shape", "\u5f62\u72b6"),
        choice(
          "batchShape",
          [
            keep,
            ["", w("Default", "\u9ed8\u8ba4")],
            ["box", w("Box", "\u65b9\u6846")],
            ["plain", w("Text", "\u7eaf\u6587\u672c")],
            ["pill", w("Pill", "\u80f6\u56ca")],
          ],
          "keep",
        ),
      );
      const task = field(
        w("Task", "\u4efb\u52a1"),
        choice(
          "batchTask",
          [
            keep,
            ["", w("None", "\u65e0")],
            ["todo", w("To do", "\u5f85\u529e")],
            ["doing", w("Doing", "\u8fdb\u884c\u4e2d")],
            ["done", w("Done", "\u5df2\u5b8c\u6210")],
          ],
          "keep",
        ),
      );
      save.onclick = () =>
        commit({
          map: changeNodes(map, list, (item) => {
            item.style = { ...item.style };
            if (color.value !== "keep") item.style.color = color.value;
            if (shape.value !== "keep") item.style.shape = shape.value;
            if (task.value !== "keep") {
              item.status = task.value;
              if (["note", "task"].includes(item.kind)) item.kind = task.value ? "task" : "note";
            }
            return item;
          }),
          route,
          stop,
        });
    } else if (mode === "move") {
      const target = field(
        w("Move " + list.length + " to", "\u79fb\u52a8 " + list.length + " \u4e2a\u8282\u70b9\u81f3"),
        choice(
          "batchTarget",
          map.routes.map((r, i) => [i, r.name]),
          route,
        ),
      );
      save.onclick = () => commit(batch(map, list, Number(target.value)));
    } else if (mode === "link") {
      const candidates = map.routes.flatMap((r) =>
        r.stops.filter((t) => t.uid !== s.uid).map((t) => [t.uid, r.name + " / " + t.label]),
      );
      form.append(el("strong", "link-origin", s.label));
      const type = field(
        w("Relationship", "\u5173\u7cfb\u7c7b\u578b"),
        choice(
          "edgeType",
          linkTypes.map((t) => [t, edgeName(t, lang)]),
          "relates",
        ),
      );
      const target = field(
        w("Connect to", "\u8fde\u63a5\u5230"),
        choice("edgeTarget", candidates, candidates[0]?.[0]),
      );
      const edges = map.relations || [];
      if (edge) {
        target.value = edge.to;
        type.value = edge.type || "relates";
      }
      const previous = edges.find(
        (e) => e.from === edge?.from && e.to === edge?.to && e.type === edge?.type,
      );
      const label = field(
        w("Line label", "\u8fde\u7ebf\u540d\u79f0"),
        text("lineLabel", previous?.label, 48),
      );
      if (previous) label.autofocus = true;
      for (const e of edges.filter((e) => e.from === s.uid || e.to === s.uid)) {
        const name = (id) => points(map).find((t) => t.uid === id)?.label;
        const row = el(
          "div",
          "edge-row",
          name(e.from) + " → " + edgeName(e.type, lang) + " → " + name(e.to),
        );
        row.append(
          button(w("Remove", "\u79fb\u9664"), () =>
            commit({ map: { ...map, relations: edges.filter((t) => t !== e) }, route, stop }),
          ),
        );
        form.append(row);
      }
      save.disabled = !candidates.length;
      if (save.disabled)
        status.textContent = w(
          "Add another idea to connect.",
          "\u8bf7\u5148\u6dfb\u52a0\u53e6\u4e00\u8282\u70b9。",
        );
      save.onclick = () =>
        commit({
          map: {
            ...map,
            relations: [
              ...edges.filter(
                (e) =>
                  e !== previous &&
                  !(e.from === s.uid && e.to === target.value && e.type === type.value),
              ),
              { from: s.uid, to: target.value, type: type.value, label: label.value.trim() },
            ],
          },
          route,
          stop,
        });
    } else {
      const name = field(w("Label", "\u540d\u79f0"), text("detailName", s.label));
      const note = el("textarea", "", "");
      note.rows = 3;
      note.value = s.note || "";
      note.id = "detailNote";
      note.maxLength = 6000;
      field(w("Personal note", "\u4e2a\u4eba\u5907\u6ce8"), note);
      const icon = field(
        w("Icon or emoji", "\u56fe\u6807\u6216\u8868\u60c5"),
        text("detailIcon", s.style?.icon, 12),
      );
      const icons = el("div", "icon-strip", "");
      for (const symbol of [
        "✨",
        "📚",
        "💡",
        "📌",
        "⚑",
        "✓",
        "★",
        "⚡",
        "💬",
        "🔍",
        "☕",
        "⚙",
        "∑",
        "♬",
        "↗",
        "✈",
      ]) {
        icons.append(
          button(symbol, () => {
            icon.value = symbol;
            icon.focus();
          }),
        );
      }
      form.append(icons);
      const shape = field(
        w("Shape", "\u5f62\u72b6"),
        choice(
          "detailShape",
          [
            ["", w("Default", "\u9ed8\u8ba4")],
            ["pill", w("Pill", "\u80f6\u56ca")],
            ["box", w("Box", "\u65b9\u6846")],
            ["plain", w("Text", "\u7eaf\u6587\u672c")],
          ],
          s.style?.shape || "",
        ),
      );
      const size = field(
        w("Type size", "\u5b57\u53f7"),
        choice(
          "detailSize",
          [
            ["", w("Medium", "\u4e2d")],
            ["small", w("Small", "\u5c0f")],
            ["large", w("Large", "\u5927")],
          ],
          s.style?.size || "",
        ),
      );
      const color = field(
        w("Color", "\u989c\u8272"),
        choice(
          "detailColor",
          [
            ["", w("Branch", "\u8ddf\u968f\u5206\u652f")],
            ["#7254ce", w("Violet", "\u7d2b\u8272")],
            ["#087e72", w("Teal", "\u9752\u8272")],
            ["#c75922", w("Orange", "\u6a59\u8272")],
            ["#3971c9", w("Blue", "\u84dd\u8272")],
            ["#bf3764", w("Berry", "\u73ab\u7ea2")],
          ],
          s.style?.color || "",
        ),
      );
      const state = field(
        w("Task status", "\u4efb\u52a1\u72b6\u6001"),
        choice(
          "detailTask",
          [
            ["", w("No task", "\u4e0d\u662f\u4efb\u52a1")],
            ["todo", w("To do", "\u5f85\u529e")],
            ["doing", w("Doing", "\u8fdb\u884c\u4e2d")],
            ["done", w("Done", "\u5df2\u5b8c\u6210")],
          ],
          s.status || "",
        ),
      );
      const due = text("detailDue", s.due);
      due.type = "date";
      field(w("Date", "\u65e5\u671f"), due);
      const important = text("detailImportant", "");
      important.type = "checkbox";
      important.checked = !!s.style?.important;
      field(w("Highlight", "\u6807\u4e3a\u91cd\u70b9"), important);
      const tags = field(
        w("Tags, comma separated", "\u6807\u7b7e，\u7528\u9017\u53f7\u5206\u9694"),
        text("detailTags", s.tags?.join(", "), 150),
      );
      const progress = text("detailProgress", String(s.progress ?? ""));
      progress.type = "number";
      progress.min = 0;
      progress.max = 100;
      field(w("Progress (%)", "\u8fdb\u5ea6 (%)"), progress);
      const format = field(
        w("Display", "\u663e\u793a"),
        choice(
          "detailFormat",
          [
            ["", w("Text", "\u6587\u672c")],
            ["number", w("Number", "\u6570\u5b57")],
            ["code", w("Code", "\u4ee3\u7801")],
            ["formula", w("Formula", "\u516c\u5f0f")],
          ],
          s.format || "",
        ),
      );
      const expanded = text("detailExpanded", "");
      expanded.type = "checkbox";
      expanded.checked = s.foldText === false;
      field(w("Expand note", "\u5c55\u5f00\u5907\u6ce8"), expanded);
      const image = el("input", "", "");
      image.type = "file";
      image.id = "detailImage";
      image.accept = "image/jpeg,image/png,image/webp";
      field(w("Image or cover", "\u56fe\u7247\u6216\u5c01\u9762"), image);
      let cover = s.cover;
      const thumb = el("img", "cover-thumb", "");
      thumb.alt = w("Cover", "\u5c01\u9762");
      const remove = button(w("Remove image", "\u79fb\u9664\u56fe\u7247"), () => {
        cover = undefined;
        image.value = "";
        paint();
      });
      const paint = () => {
        thumb.hidden = remove.hidden = !cover;
        if (cover) thumb.src = cover;
      };
      image.onchange = async () => {
        if (!image.files.length) return;
        save.disabled = true;
        try {
          cover = await thumbnail(image.files[0]);
          paint();
          status.textContent = "";
        } catch (err) {
          status.textContent = err.message;
        } finally {
          save.disabled = false;
        }
      };
      form.append(thumb, remove);
      paint();
      save.onclick = () => {
        if (!progress.checkValidity()) {
          progress.reportValidity();
          return;
        }
        if (!name.value.trim()) {
          name.focus();
          return;
        }
        const next = changeNodes(map, [s.uid], (item) => {
          item.label = name.value.trim();
          item.tags = [
            ...new Set(
              tags.value
                .split(/[,，]/)
                .map((x) => x.trim())
                .filter(Boolean),
            ),
          ].slice(0, 8);
          item.progress = progress.value === "" ? undefined : progress.valueAsNumber;
          item.foldText = !expanded.checked;
          item.cover = cover;
          item.format = format.value;
          item.note = note.value.trim();
          item.due = due.value;
          item.status = state.value;
          if (["note", "task"].includes(item.kind)) item.kind = state.value ? "task" : "note";
          item.style = {
            icon: icon.value.trim(),
            color: color.value,
            shape: shape.value,
            size: size.value,
            important: important.checked,
          };
          return item;
        });
        commit({ map: next, route, stop });
      };
    }
    form.append(status, save);
    dialog.showModal();
  }
  host.addEventListener(
    "click",
    (e) => {
      if (!ok()) return;
      const node = e.target.closest(".bl-idea");
      if (e.target.closest(".bl-aux,.bl-link-label")) return;
      if (!node) {
        clear();
        return;
      }
      if (!multi && !e.shiftKey && !e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!selected.size) selected.add(current().uid);
      if (selected.has(node.dataset.uid)) selected.delete(node.dataset.uid);
      else selected.add(node.dataset.uid);
      const ids = [...selected];
      if (!ids.length) {
        clear();
        return;
      }
      const next = locateUid(get().map, ids.at(-1));
      pick(next.route, next.stop, "multi");
      ids.forEach((k) => selected.add(k));
      show(ids.at(-1));
    },
    true,
  );
  host.addEventListener("dblclick", (e) => {
    if (!ok() || e.target.closest(".bl-fold,.bl-aux,.bl-link-label")) return;
    const node = e.target.closest(".bl-idea,.bl-branch");
    if (!node) return;
    e.preventDefault();
    inline(node.classList.contains("bl-branch"));
  });
  host.addEventListener(
    "keydown",
    (e) => {
      if (!ok() || e.isComposing || e.altKey || e.target.closest(".bl-fold,.bl-aux,.bl-link-label"))
        return;
      if (e.key === "Escape") {
        if (!bar.hidden && !host.classList.contains("bl-dragging")) {
          multi = false;
          clear();
          e.preventDefault();
          e.stopImmediatePropagation();
        }
        return;
      }
      const cmd = e.metaKey || e.ctrlKey;
      if (cmd && e.key.toLowerCase() === "v" && clip && e.target === host) {
        duplicate();
        e.preventDefault();
        return;
      }
      const point = e.target.closest("[data-point]")?.closest("[data-uid]");
      if (!point || point.dataset.uid !== current().uid) return;
      // A native Tab visit has no editing intent. Activate with a click,
      // arrow navigation or Enter before using editing shortcuts.
      if (
        bar.hidden &&
        committed !== point.dataset.uid &&
        ["Tab", "Enter", "Delete", "Backspace"].includes(e.key)
      )
        return;
      const key = e.key.toLowerCase();
      const action = cmd
        ? key === "c"
          ? copy
          : key === "v" && clip
            ? duplicate
            : null
        : key === "tab" && !e.shiftKey
          ? () => add("child")
          : key === "enter"
            ? () => add("sibling")
            : key === "f2"
              ? () => inline()
              : ["delete", "backspace"].includes(key)
                ? remove
                : key === "escape"
                  ? clear
                  : null;
      if (action) {
        e.preventDefault();
        e.stopImmediatePropagation();
        action();
      }
    },
    true,
  );
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (
        !host.contains(e.target) &&
        !bar.contains(e.target) &&
        !dialog.contains(e.target) &&
        !menu.contains(e.target) &&
        !input
      )
        clear();
    },
    true,
  );
  host.addEventListener("contextmenu", (e) => {
    const n = e.target.closest("[data-point]");
    if (!ok() || !n) return;
    e.preventDefault();
    const [i, j] = n.dataset.point.split("-").map(Number);
    if (!selected.has(get().map.routes[i].stops[j].uid)) pick(i, j, "station");
    optionsAt(e.clientX, e.clientY);
  });
  let press;
  host.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "touch" || !e.target.closest("[data-point]")) return;
    const target = e.target;
    press = setTimeout(
      () =>
        target.dispatchEvent(
          new MouseEvent("contextmenu", { bubbles: true, clientX: e.clientX, clientY: e.clientY }),
        ),
      530,
    );
  });
  for (const key of ["pointermove", "pointerup", "pointercancel"])
    host.addEventListener(key, () => clearTimeout(press));
  $("nodeOptions").onclick = () => details();
  $("nodeLinks").onclick = () => details("link");
  $("freeIdea").onclick = () => add("sibling");
  $("freeBranch").onclick = () => add("branch");
  return {
    onFrame,
    sync,
    details,
    inline,
    add,
    clear,
    connect,
    selectMany,
    pin,
    copy,
    duplicate,
    clone: () => {
      copy();
      duplicate();
    },
    multi: () => {
      multi = true;
      show(current().uid);
    },
  };
}
