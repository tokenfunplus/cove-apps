import { $, button, element as el } from "./words.js";
import { fresh, points } from "./model.js";
import { sourceArt } from "./art.js";
import { presentationSteps } from "./extras.js";

const patterns = [
  [
    "Project launch|Outcomes:Success criteria,Scope|Build:Milestones,Owners|Launch:Dependencies,Release checklist",
    "\u9879\u76ee\u8ba1\u5212|\u76ee\u6807:\u6210\u529f\u6807\u51c6,\u8303\u56f4|\u6267\u884c:\u91cc\u7a0b\u7891,\u8d1f\u8d23\u4eba|\u4ea4\u4ed8:\u524d\u7f6e\u4f9d\u8d56,\u53d1\u5e03\u68c0\u67e5",
  ],
  [
    "Reading journal|Book:Author and context,Central question|Notes:Key arguments,Memorable passages|Reflection:My interpretation,Next reading",
    "\u8bfb\u4e66\u7b14\u8bb0|\u4e66\u7c4d:\u4f5c\u8005\u4e0e\u80cc\u666f,\u6838\u5fc3\u95ee\u9898|\u6458\u5f55:\u4e3b\u8981\u8bba\u70b9,\u7cbe\u5f69\u7247\u6bb5|\u601d\u8003:\u4e2a\u4eba\u7406\u89e3,\u5ef6\u4f38\u9605\u8bfb",
  ],
  [
    "Meeting minutes|Agenda:Context,Open questions|Decisions:Agreements,Tradeoffs|Follow-up:Owners,Dates",
    "\u4f1a\u8bae\u7eaa\u8981|\u8bae\u7a0b:\u80cc\u666f,\u5f85\u8ba8\u8bba\u95ee\u9898|\u7ed3\u8bba:\u5171\u8bc6,\u53d6\u820d|\u8ddf\u8fdb:\u8d1f\u8d23\u4eba,\u622a\u6b62\u65f6\u95f4",
  ],
  [
    "Trip itinerary|Journey:Transport,Stays|Activities:Places to visit,Food|Checklist:Packing list,Budget",
    "\u65c5\u884c\u89c4\u5212|\u884c\u7a0b:\u4ea4\u901a,\u4f4f\u5bbf|\u4f53\u9a8c:\u76ee\u7684\u5730,\u7f8e\u98df|\u51c6\u5907:\u884c\u674e,\u9884\u7b97",
  ],
  [
    "Competitive research|Audience:Target users,Jobs to do|Alternatives:Strengths,Weaknesses|Opportunity:Gaps,Positioning",
    "\u7ade\u54c1\u5206\u6790|\u7528\u6237:\u76ee\u6807\u7fa4\u4f53,\u7528\u6237\u9700\u6c42|\u7ade\u54c1:\u4f18\u52bf,\u4e0d\u8db3|\u673a\u4f1a:\u9700\u6c42\u7f3a\u53e3,\u4ea7\u54c1\u5b9a\u4f4d",
  ],
  [
    "Study plan|Goals:Topics,Exam dates|Practice:Core concepts,Exercises|Review:Missed questions,Next session",
    "\u5b66\u4e60\u8ba1\u5212|\u76ee\u6807:\u79d1\u76ee,\u8003\u8bd5\u65f6\u95f4|\u7ec3\u4e60:\u6838\u5fc3\u6982\u5ff5,\u7ec3\u4e60\u9898|\u590d\u4e60:\u9519\u9898,\u4e0b\u6b21\u590d\u4e60",
  ],
  [
    "Brainstorm|Question:Who is affected,Constraints|Ideas:Small changes,Big bets|Next steps:What to test,How to measure",
    "\u5934\u8111\u98ce\u66b4|\u95ee\u9898:\u76ee\u6807\u4eba\u7fa4,\u7ea6\u675f\u6761\u4ef6|\u521b\u610f:\u5c0f\u6539\u8fdb,\u65b0\u65b9\u5411|\u884c\u52a8:\u9a8c\u8bc1\u5185\u5bb9,\u8bc4\u4f30\u65b9\u5f0f",
  ],
];
export function templateMaps(lang) {
  return patterns.map((pair) => {
    const [title, ...parts] = pair[lang === "zh" ? 1 : 0].split("|");
    const routes = parts.map((part) => {
      const [name, labels] = part.split(":");
      return { name, stops: labels.split(",").map((x) => fresh(x)) };
    });
    return { title, routes, sources: [], url: "" };
  });
}
export function createDesk({
  get,
  settings,
  apply,
  views,
  canvas,
  composer,
  assistant,
  notify,
  openNew,
  shelf,
  space,
  ready,
  editor,
}) {
  const w = (a, b) => (get().lang === "zh" ? b : a);
  const root = document.querySelector(".shell"),
    dialog = $("deskDialog"),
    body = $("deskBody"),
    small = matchMedia("(max-width:850px)");
  let config = {},
    expanded = false,
    pending = "",
    last;
  const active = () => {
    const { map, route, stop } = get();
    return map.routes[route].stops[stop];
  };
  const persist = () =>
    settings("desk4", JSON.stringify(config)).catch(() =>
      notify(w("Could not save preferences.", "\u672a\u80fd\u4fdd\u5b58\u504f\u597d。")),
    );
  function panel(open) {
    if (small.matches) expanded = open;
    else {
      config.collapsed = !open;
      persist();
    }
    syncPanel();
  }
  function syncPanel() {
    const isSmall = small.matches,
      on = isSmall ? expanded : !config.collapsed;
    root.classList.toggle("panel-off", !isSmall && !on);
    root.classList.toggle("sheet-open", isSmall && on);
    root.style.setProperty(
      "--drawer",
      config.width ? Math.max(278, Math.min(490, config.width)) + "px" : "clamp(300px,24vw,392px)",
    );
    $("panelToggle").setAttribute("aria-expanded", String(on));
    $("panelGrip").setAttribute(
      "aria-label",
      w("Resize with arrow keys", "\u4f7f\u7528\u65b9\u5411\u952e\u8c03\u6574\u5bbd\u5ea6"),
    );
    $("sheetPeek").setAttribute("aria-expanded", String(on));
    $("inspector").inert = !isSmall && !on;
  }
  small.addEventListener("change", syncPanel);
  $("panelToggle").onclick = () => panel($("panelToggle").getAttribute("aria-expanded") !== "true");
  $("panelHide").onclick = () => panel(false);

  const grip = $("panelGrip");
  let drag;
  grip.onpointerdown = (e) => {
    grip.setPointerCapture(e.pointerId);
    drag = e.clientY;
  };
  grip.onpointermove = (e) => {
    if (drag == null || small.matches) return;
    config.width = Math.max(278, Math.min(490, innerWidth - e.clientX));
    syncPanel();
  };
  grip.onpointerup = (e) => {
    if (small.matches && Math.abs(e.clientY - drag) > 8) panel(e.clientY < drag);
    else if (!small.matches) persist();
    drag = null;
  };
  grip.onpointercancel = () => (drag = null);
  grip.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const offset = e.key === "ArrowRight" ? -16 : 16;
    config.width =
      e.key === "Home"
        ? 278
        : e.key === "End"
          ? 490
          : Math.max(278, Math.min(490, $("inspector").clientWidth + offset));
    syncPanel();
    persist();
  };
  grip.ondblclick = () => {
    delete config.width;
    syncPanel();
    persist();
  };
  let touch;
  $("sheetPeek").onpointerdown = (e) => {
    touch = e.clientY;
    $("sheetPeek").setPointerCapture(e.pointerId);
  };
  $("sheetPeek").onpointerup = (e) => {
    if (Math.abs(e.clientY - touch) > 15) {
      expanded = e.clientY < touch;
      syncPanel();
      touch = null;
    }
  };
  $("sheetPeek").onclick = () => {
    if (touch !== null) panel(!expanded);
    touch = undefined;
  };
  function sync() {
    const { map, frozen, kind } = get(),
      s = active();
    if (last !== map) {
      last = map;
      pending = "";
    }
    for (const [key, a, b] of [
      ["commands", "More actions · ⌘K", "\u66f4\u591a\u64cd\u4f5c · ⌘K"],
      ["whiteboard", "Whiteboard", "\u767d\u677f"],
      ["presets", "Templates", "\u6a21\u677f\u4e2d\u5fc3"],
      ["panelToggle", "Inspector", "\u8be6\u60c5\u9762\u677f"],
      ["backlinks", "Map links", "\u8de8\u56fe\u94fe\u63a5"],
      ["panelHide", "Close panel", "\u6536\u8d77\u9762\u677f"],
    ]) {
      const v = $(key);
      if (v.textContent !== w(a, b)) v.textContent = w(a, b);
      v.title = w(a, b);
      v.setAttribute("aria-label", v.title);
    }
    const disabled = !ready() || get().busy;
    for (const key of ["commands", "presets", "whiteboard", "backlinks"]) $(key).disabled = disabled;
    $("brand").disabled = frozen || disabled;
    $("whiteboard").hidden = $("backlinks").hidden = frozen;
    $("sheetPeek").textContent =
      (expanded ? "⌄  " : "⌃  ") +
      s.label +
      "  ·  " +
      (s.quote || s.note || w("Details", "\u8be6\u60c5"));
    const badge = $("mapKind");
    if (kind === "preview" && pending) badge.textContent = pending;
    $("brand").title = w("Library", "\u56fe\u5e93");
    $("brand").setAttribute("aria-label", $("brand").title);
    root.classList.toggle("compact-tools", !!config.compact);
    document.documentElement.classList.toggle("motion-off", !!config.reduce);
    syncPanel();
  }
  function state(message) {
    pending = message;
    $("mapKind").textContent = message;
  }
  function open(title, mode) {
    body.onkeydown = null;
    body.replaceChildren();
    dialog.dataset.mode = mode;
    $("deskHeading").textContent = title;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  function templates() {
    if (get().frozen) return;
    open(w("Template gallery", "\u6a21\u677f\u4e2d\u5fc3"), "gallery");
    for (const [i, map] of templateMaps(get().lang).entries()) {
      const b = button(
        "",
        () => {
          dialog.close();
          openNew(map);
        },
        "template-card",
      );
      b.dataset.tone = i % 6;
      b.append(
        sourceArt(map),
        el("strong", "", map.title),
        el("span", "", map.routes.map((r) => r.name).join(" · ")),
      );
      body.append(b);
    }
    body.append(
      button(
        w("Create with AI", "\u4f7f\u7528 AI \u751f\u6210"),
        () => {
          dialog.close();
          assistant.open("template");
        },
        "primary",
      ),
    );
  }
  function pasteOutline(map, text) {
    open(w("Paste outline", "\u7c98\u8d34\u5927\u7eb2"), "paste");
    body.append(
      el(
        "p",
        "fine",
        w("New personal map", "\u65b0\u5efa\u4e2a\u4eba\u5bfc\u56fe") +
          " · " +
          points(map).length +
          w(" ideas", " \u4e2a\u8282\u70b9"),
      ),
    );
    for (const r of map.routes.slice(0, 6))
      body.append(
        el(
          "p",
          "paste-row",
          r.name +
            "  /  " +
            r.stops
              .slice(0, 5)
              .map((s) => s.label)
              .join("  ·  "),
        ),
      );
    body.append(
      button(w("Use as source instead", "\u4f5c\u4e3a\u539f\u6587\u6574\u7406"), () => {
        dialog.close();
        editor();
        $("inputText").value = text;
        $("inputText").dispatchEvent(new Event("input"));
      }),
      button(
        w("Create map", "\u521b\u5efa\u5bfc\u56fe"),
        () => {
          try {
            openNew(map);
            dialog.close();
          } catch (e) {
            body.append(el("p", "fine", e.message));
          }
        },
        "primary",
      ),
    );
  }
  function preferences() {
    open(w("Workspace preferences", "\u5de5\u4f5c\u533a\u504f\u597d"), "preferences");
    function toggle(name, key, def = false) {
      const row = el("label", "desk-setting", name),
        input = el("input", "", "");
      input.type = "checkbox";
      input.checked = config[key] ?? def;
      input.onchange = () => {
        config[key] = input.checked;
        persist();
        sync();
      };
      row.append(input);
      body.append(row);
    }
    toggle(
      w(
        "Autosave saved maps after a pause",
        "\u7f16\u8f91\u6682\u505c\u540e\u81ea\u52a8\u4fdd\u5b58\u5df2\u6709\u5bfc\u56fe",
      ),
      "auto",
      true,
    );
    toggle(w("Compact toolbar", "\u7cbe\u7b80\u5de5\u5177\u680f"), "compact");
    toggle(w("Reduce animation", "\u51cf\u5c11\u52a8\u753b"), "reduce");
    const use = button(
      w(
        "Use current layout and node style by default",
        "\u5c06\u5f53\u524d\u5e03\u5c40\u548c\u8282\u70b9\u6837\u5f0f\u8bbe\u4e3a\u9ed8\u8ba4",
      ),
      () => {
        config.layout = canvas.state().mode;
        config.style = { ...active().style };
        delete config.style.important;
        persist();
        preferences();
      },
    );
    body.append(
      use,
      el(
        "p",
        "fine",
        w("Default layout", "\u9ed8\u8ba4\u5e03\u5c40") +
          " · " +
          (config.layout || w("Adaptive", "\u81ea\u9002\u5e94")),
      ),
      button(w("Restore adaptive defaults", "\u6062\u590d\u81ea\u9002\u5e94\u8bbe\u7f6e"), () => {
        config = {};
        persist();
        sync();
        preferences();
      }),
    );
  }
  function slides() {
    const { map, route, stop } = get();
    if (get().frozen) return;
    open(w("Edit presentation", "\u7f16\u8f91\u6f14\u793a"), "slides");
    const rows = presentationSteps(map).map(({ uid, note, skip, zoom, chapter }) => ({
      uid,
      note,
      skip,
      zoom,
      chapter,
    }));
    const list = el("div", "slides-list", "");
    function paint() {
      list.replaceChildren();
      rows.forEach((item, i) => {
        const name = points(map).find((s) => s.uid === item.uid).label;
        const row = el("section", "slide-edit", "");
        const move = (d) => {
          const j = i + d;
          if (j < 0 || j >= rows.length) return;
          rows.splice(i, 1);
          rows.splice(j, 0, item);
          paint();
          list.children[j].scrollIntoView({ block: "nearest" });
        };
        const include = el("input", "", "");
        include.type = "checkbox";
        include.checked = !item.skip;
        include.onchange = () => (item.skip = !include.checked);
        const title = el("label", "", i + 1 + " · " + name);
        title.prepend(include);
        const chapter = el("input", "", "");
        chapter.value = item.chapter || "";
        chapter.placeholder = w("Chapter title (optional)", "\u7ae0\u8282\u6807\u9898（\u53ef\u9009）");
        chapter.maxLength = 80;
        chapter.oninput = () => (item.chapter = chapter.value);
        const note = el("textarea", "", "");
        note.value = item.note || "";
        note.rows = 2;
        note.maxLength = 1200;
        note.placeholder = w(
          "Speaker notes · hidden by default",
          "\u8bb2\u89e3\u5907\u6ce8 · \u9ed8\u8ba4\u9690\u85cf",
        );
        note.oninput = () => (item.note = note.value);
        const zoom = button("", () => {
          item.zoom = !item.zoom;
          label();
        });
        const label = () =>
          (zoom.textContent = item.zoom ? w("Close-up", "\u7279\u5199") : w("Overview", "\u5168\u666f"));
        label();
        const controls = el("div", "slide-order", "");
        const up = button("↑", () => move(-1)),
          down = button("↓", () => move(1));
        up.disabled = !i;
        down.disabled = i === rows.length - 1;
        up.setAttribute("aria-label", w("Move up", "\u4e0a\u79fb"));
        down.setAttribute("aria-label", w("Move down", "\u4e0b\u79fb"));
        controls.append(zoom, up, down);
        row.append(title, controls, chapter, note);
        list.append(row);
      });
    }
    const message = el("p", "fine", "");
    const save = button(
      w("Apply sequence", "\u5e94\u7528\u987a\u5e8f"),
      () => {
        if (rows.every((row) => row.skip)) {
          message.textContent = w(
            "Keep at least one slide.",
            "\u8bf7\u81f3\u5c11\u4fdd\u7559\u4e00\u5f20。",
          );
          return;
        }
        if (get().map !== map) return;
        try {
          apply({ map: { ...map, show: rows }, route, stop });
          dialog.close();
        } catch (e) {
          message.textContent = e.message;
        }
      },
      "primary",
    );
    save.id = "saveSlides";
    body.append(list, message, save);
    paint();
  }
  const commands = () => {
    const frozen = get().frozen;
    const list = [];
    function add(title, run, shortcut = "", enabled = true) {
      if (enabled) list.push({ title, run, shortcut });
    }
    const invoke = (id) => () => $(id).click();
    const action = (id, shortcut = "") => {
      const v = $(id);
      add(v.textContent.trim() || v.title, invoke(id), shortcut, !v.disabled && !v.hidden);
    };
    if (!frozen) {
      add(w("Template gallery", "\u6a21\u677f\u4e2d\u5fc3"), templates);
      add(w("Infinite whiteboard", "\u65e0\u9650\u767d\u677f"), () => space.open());
      add(w("Link ideas across maps", "\u8de8\u56fe\u94fe\u63a5"), () => shelf().links());
      add(w("Edit presentation", "\u7f16\u8f91\u6f14\u793a"), slides);
      action("pageSource");
      action("related");
      action("append");
      action("source");
      action("resume");
      add(w("AI studio", "AI \u5de5\u4f5c\u53f0"), () => assistant.open());
      add(w("Select multiple ideas", "\u591a\u9009\u8282\u70b9"), composer.multi);
      add(w("Select by rectangle", "\u6846\u9009\u8282\u70b9"), () => canvas.boxSelect());
      add(w("Add branch", "\u6dfb\u52a0\u5206\u652f"), () => composer.add("branch"));
      add(w("Duplicate idea", "\u590d\u5236\u8282\u70b9\u526f\u672c"), composer.clone, "⌘D");
      add(w("Pin / unpin idea", "\u56fa\u5b9a\u6216\u53d6\u6d88\u56fa\u5b9a\u8282\u70b9"), composer.pin);
      add(w("Save map", "\u4fdd\u5b58\u5bfc\u56fe"), invoke("keep"), "⌘S", !$("keep").disabled);
    }
    add(w("Workspace preferences", "\u5de5\u4f5c\u533a\u504f\u597d"), preferences);
    add(w("Toggle inspector", "\u5c55\u5f00\u6216\u6536\u8d77\u8be6\u60c5"), invoke("panelToggle"));
    action("language");
    action("find", "⌘F");
    action("appearance");
    action("overview");
    action("download");
    action("share");
    action("present");
    action("undo", "⌘Z");
    action("redo", "⌘⇧Z");
    for (const [key, en, zh] of [
      ["map", "Mind map", "\u5bfc\u56fe"],
      ["board", "Board", "\u770b\u677f"],
      ["timeline", "Timeline", "\u65f6\u95f4\u7ebf"],
      ["graph", "Relations", "\u5173\u7cfb\u56fe"],
    ])
      add(w(en, zh), () => views.set(key));
    for (const [id, shortcut] of [
      ["layoutTree", ""],
      ["layoutSplit", ""],
      ["layoutOutline", ""],
      ["layoutFree", ""],
      ["toggleRegions", ""],
      ["canvasFullscreen", ""],
      ["canvasImmersive", ""],
      ["focusBranch", "F"],
      ["locate", "⌘2"],
      ["fitMap", "⌘1"],
      ["minimapToggle", ""],
    ]) {
      const v = $(id);
      if (v && !v.disabled)
        add(
          v.title || v.getAttribute("aria-label") || id,
          () => {
            if ($("network").hidden) views.set("map");
            $(id)?.click();
          },
          shortcut,
        );
    }
    return list;
  };
  function palette() {
    open(w("Actions", "\u64cd\u4f5c\u4e0e\u5feb\u6377\u952e"), "palette");
    const input = el("input", "", ""),
      list = el("div", "palette-list", "");
    input.type = "search";
    input.id = "commandQuery";
    input.placeholder = w("Search actions…", "\u641c\u7d22\u64cd\u4f5c…");
    input.setAttribute("aria-label", input.placeholder);
    body.append(input, list);
    const all = commands();
    function search() {
      const items = all.filter((a) => a.title?.toLowerCase().includes(input.value.trim().toLowerCase()));
      list.replaceChildren(
        ...items.map(({ title, run, shortcut }) => {
          const b = button(title, () => {
            dialog.close();
            run();
          });
          if (shortcut) b.append(el("kbd", "", shortcut));
          return b;
        }),
      );
      if (!items.length)
        list.append(
          el("p", "fine", w("No matching actions.", "\u6ca1\u6709\u5339\u914d\u64cd\u4f5c。")),
        );
    }
    input.oninput = search;
    search();
    input.focus();
    body.onkeydown = (e) => {
      if (!input.isConnected || e.isComposing) return;
      if (e.key === "Enter" && e.target === input) {
        e.preventDefault();
        list.querySelector("button")?.click();
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const rows = [input, ...list.querySelectorAll("button")];
        rows[
          (rows.indexOf(e.target) + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length
        ].focus();
      }
    };
  }
  document.addEventListener("keydown", (e) => {
    if (
      !ready() ||
      e.defaultPrevented ||
      e.isComposing ||
      get().busy ||
      e.altKey ||
      document.querySelector("dialog[open],:popover-open") ||
      e.target.closest("input,textarea,select,[contenteditable]")
    )
      return;
    const key = e.key.toLowerCase(),
      cmd = e.metaKey || e.ctrlKey;
    const action = cmd
      ? { k: palette, 1: canvas.fit, 2: canvas.locate, s: () => $("keep").click(), d: composer.clone }[
          key
        ]
      : key === "f" && !e.shiftKey
        ? canvas.focus
        : null;
    if (action && !(get().frozen && ["d", "s"].includes(key))) {
      e.preventDefault();
      if (["f", "1", "2"].includes(key) && $("network").hidden) views.set("map");
      action();
    }
  });
  $("commands").onclick = palette;
  $("presets").onclick = templates;
  $("whiteboard").onclick = () => space.open();
  $("brand").onclick = () => shelf().open();
  $("backlinks").onclick = () => shelf().links();
  return {
    panel,
    sync,
    templates,
    slides,
    pasteOutline,
    restore: (s) => {
      try {
        config = JSON.parse(s) || {};
      } catch {}
      syncPanel();
    },
    layout: () => config.layout,
    defaultStyle: () => config.style,
    autosave: () => config.auto !== false,
    saving: () => state(w("Saving draft…", "\u6b63\u5728\u4fdd\u5b58\u8349\u7a3f…")),
    savedDraft: () => state(w("Draft saved", "\u8349\u7a3f\u5df2\u4fdd\u5b58")),
    failed: () => state(w("Save failed", "\u4fdd\u5b58\u5931\u8d25")),
  };
}
