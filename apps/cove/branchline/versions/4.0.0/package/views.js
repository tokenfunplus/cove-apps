import { presentationSteps } from "./extras.js";
import { $, button, element as el } from "./words.js";
import { changeNodes, locateUid, points } from "./model.js";
import { sourceArt } from "./art.js";
import { edgeName } from "./compose.js";

const labels = {
  map: ["Mind map", "\u5bfc\u56fe"],
  outline: ["Outline", "\u5927\u7eb2"],
  timeline: ["Timeline", "\u65f6\u95f4\u7ebf"],
  board: ["Board", "\u770b\u677f"],
  graph: ["Relations", "\u5173\u7cfb\u56fe"],
  library: ["Library graph", "\u56fe\u5e93\u5173\u7cfb\u7f51"],
  inbox: ["Ideas", "\u7d20\u6750"],
  slides: ["Edit slides", "\u7f16\u8f91\u6f14\u793a"],
  space: ["Whiteboard", "\u65e0\u9650\u767d\u677f"],
  present: ["Present", "\u6f14\u793a"],
  todo: ["To do", "\u5f85\u529e"],
  doing: ["Doing", "\u8fdb\u884c\u4e2d"],
  done: ["Done", "\u5df2\u5b8c\u6210"],
  undated: ["No date", "\u672a\u5b9a\u65e5\u671f"],
  note: ["Note", "\u60f3\u6cd5"],
  task: ["Task", "\u5f85\u529e"],
  ai: ["AI suggestion", "AI \u5efa\u8bae"],
};
export function dateOf(s) {
  if (s.due) return s.due;
  const m = (s.label + " " + s.quote + " " + (s.note || "")).match(
    /\b(\d{4})[-/.\u5e74](\d{1,2})[-/.\u6708](\d{1,2})(?:\u65e5|\b)/u,
  );
  if (!m) return "";
  const d = [m[1], m[2].padStart(2, "0"), m[3].padStart(2, "0")].join("-");
  const value = new Date(d);
  return Number.isFinite(+value) && value.toISOString().slice(0, 10) === d ? d : "";
}
export function createViews({
  get,
  apply,
  pick,
  canvas,
  details,
  graph,
  notify,
  clear,
  space,
  slides: editSlides,
}) {
  let mode = "map",
    dragged;
  const alt = $("alternate"),
    stage = $("deck"),
    menu = $("viewMenu"),
    trigger = $("viewSwitch");
  const host = $("network");
  const w = (a, b) => (get().lang === "zh" ? b : a);
  const t = (key) => w(...labels[key]);
  const name = (s) => (s.kind ? t(s.kind) : w("Source", "\u539f\u6587"));
  function address(uid) {
    const { route, stop } = locateUid(get().map, uid);
    pick(route, stop, "find");
  }
  function go(uid) {
    if (uid) address(uid);
    set("map");
    canvas.locate();
  }
  function set(next) {
    clear();
    if (next === "present") {
      present();
      return;
    }
    if (next === "space") {
      space();
      return;
    }
    if (next === "slides") {
      editSlides();
      return;
    }
    if (next === "library") {
      graph();
      return;
    }
    if (host.closest(".bl-zen")) canvas.immersive(false);
    mode = next === "outline" ? "map" : next;
    sync();
    if (mode === "map") {
      if (next === "outline") $("layoutOutline").click();
      else if (next === "map" && $("layoutOutline").getAttribute("aria-pressed") === "true")
        $("layoutTree").click();
      requestAnimationFrame(() => canvas.locate());
    }
  }
  const activeView = () => (mode === "map" && canvas.state().mode === "outline" ? "outline" : mode);
  function caption() {
    const name = t(activeView()) + "  ▾";
    if (trigger.textContent !== name) trigger.textContent = name;
  }
  function open() {
    menu.replaceChildren();
    const list = [
      "map",
      "outline",
      "timeline",
      "board",
      "graph",
      ...(!get().frozen ? ["space", "library", "slides"] : []),
      "present",
    ];
    for (const key of list) {
      const b = button(t(key), () => {
        menu.hidePopover();
        set(key);
      });
      b.id = "view-" + key;
      b.setAttribute("aria-pressed", String(activeView() === key));
      menu.append(b);
    }
    menu.showPopover();
    const r = trigger.getBoundingClientRect();
    menu.style.left = Math.max(6, Math.min(r.left, innerWidth - menu.offsetWidth - 6)) + "px";
    menu.style.top = Math.max(6, Math.min(r.bottom + 5, innerHeight - menu.offsetHeight - 6)) + "px";
    menu.querySelector("button").focus({ preventScroll: true });
  }
  trigger.onclick = () => (menu.matches(":popover-open") ? menu.hidePopover() : open());
  $("present").onclick = () => present();
  function sync() {
    const { map, route, stop, frozen } = get();
    caption();
    $("present").title = t("present");
    $("present").setAttribute("aria-label", t("present"));
    alt.hidden = mode === "map";
    host.hidden = !alt.hidden;
    host.closest(".board").dataset.view = mode;
    if (alt.hidden) {
      alt.replaceChildren();
      return;
    }
    const scroll = [alt.scrollLeft, alt.scrollTop];
    const previous = alt.dataset.mode;
    alt.dataset.mode = mode;
    alt.replaceChildren();
    const all = map.routes.flatMap((b, i) => b.stops.map((s, j) => ({ b, i, j, s })));
    const current = map.routes[route].stops[stop];
    function card({ s, b, i, j }) {
      const cell = el("article", "plan-card", "");
      cell.dataset.tone = i % 6;
      cell.dataset.uid = s.uid;
      if (s === current) cell.setAttribute("aria-current", "true");
      const choose = button("", () => address(s.uid), "show-stop");
      choose.append(el("small", "", b.name + " · " + name(s)), el("strong", "", s.label));
      if (s.cover) {
        const img = el("img", "card-cover", "");
        img.alt = s.label;
        img.src = s.cover;
        choose.append(img);
      }
      if (s.tags?.length) choose.append(el("small", "", s.tags.map((tag) => "#" + tag).join("  ")));
      if (s.progress != null) {
        const meter = el("progress", "", "");
        meter.max = 100;
        meter.value = s.progress;
        meter.setAttribute("aria-label", s.progress + "%");
        choose.append(meter);
      }
      if ((s.note || s.quote) && (s.note || s.quote).replace(/[.。]$/, "") !== s.label)
        choose.append(el("span", "", s.note || s.quote));
      cell.append(choose);
      const foot = el("div", "plan-foot", "");
      if (dateOf(s)) foot.append(el("time", "", dateOf(s)));
      if (!frozen)
        foot.append(
          button(w("Details", "\u8be6\u60c5"), () => {
            address(s.uid);
            details();
          }),
        );
      foot.append(button(w("On map", "\u5b9a\u4f4d") + " ↗", () => go(s.uid)));
      cell.append(foot);
      return cell;
    }
    if (mode === "timeline") {
      const groups = new Map();
      for (const row of all) {
        const key = dateOf(row.s) || "";
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(row);
      }
      alt.append(
        el(
          "p",
          "fine",
          w(
            "Sorted by assigned dates and dates found in the text. Use Details to set a date.",
            "\u6309\u6307\u5b9a\u65e5\u671f\u53ca\u539f\u6587\u4e2d\u7684\u5e74\u6708\u65e5\u6392\u5e8f，\u53ef\u5728\u8be6\u60c5\u4e2d\u4fee\u6539。",
          ),
        ),
      );
      for (const k of [...groups.keys()].sort((a, b) => (a || "z").localeCompare(b || "z"))) {
        const section = el("section", "day-row", "");
        section.append(el("h3", "", k || t("undated")), ...groups.get(k).map(card));
        alt.append(section);
      }
    } else if (mode === "board") {
      const lanes = el("div", "lanes", "");
      const states = ["inbox", "todo", "doing", "done"];
      const tabs = el("div", "lane-tabs", "");
      if (!alt.dataset.lane || previous !== "board") alt.dataset.lane = current.status || "inbox";
      function lanePick(k) {
        alt.dataset.lane = k;
        for (const child of lanes.children)
          child.classList.toggle("active-lane", child.dataset.state === k);
        for (const child of tabs.children)
          child.setAttribute("aria-pressed", String(child.dataset.state === k));
      }
      function move(uid, state) {
        if (!uid || frozen || get().map !== map) return;
        const updated = changeNodes(map, [uid], (s) => {
          if (state === "inbox") {
            delete s.status;
            if (s.kind === "task") s.kind = "note";
          } else {
            if (s.kind === "note") s.kind = "task";
            s.status = state;
          }
          return s;
        });
        try {
          alt.dataset.lane = state;
          apply(locateUid(updated, uid));
        } catch (error) {
          notify(error.message);
        }
      }
      for (const k of states) {
        const lane = el("section", "lane", "");
        lane.dataset.state = k;
        const rows = all.filter(({ s }) => (s.status || "inbox") === k);
        const tab = button(t(k) + " " + rows.length, () => lanePick(k));
        tab.dataset.state = k;
        tabs.append(tab);
        lane.append(el("h3", "", t(k) + " · " + rows.length));
        if (!frozen) {
          lane.ondragover = (e) => {
            if (dragged) {
              e.preventDefault();
              lane.classList.add("drag-over");
            }
          };
          lane.ondragleave = (e) => {
            if (!lane.contains(e.relatedTarget)) lane.classList.remove("drag-over");
          };
          lane.ondrop = (e) => {
            e.preventDefault();
            move(dragged, k);
            dragged = null;
          };
        }
        for (const row of rows) {
          const cell = card(row);
          if (!frozen) {
            cell.draggable = true;
            cell.ondragstart = (e) => {
              dragged = row.s.uid;
              e.dataTransfer.setData("text/plain", row.s.label);
            };
            cell.ondragend = () => {
              dragged = null;
              lanes.querySelectorAll(".drag-over").forEach((l) => l.classList.remove("drag-over"));
            };
            const select = el("select", "", "");
            select.setAttribute("aria-label", w("Status of ", "\u72b6\u6001 ") + row.s.label);
            select.append(...states.map((s) => new Option(t(s), s)));
            select.value = k;
            select.onchange = () => move(row.s.uid, select.value);
            cell.append(select);
          }
          lane.append(cell);
        }
        lanes.append(lane);
      }
      alt.append(tabs, lanes);
      lanePick(alt.dataset.lane);
    } else {
      // A local neighborhood stays readable even for large, dense graphs.
      const edgeList = (map.relations || []).slice();
      for (const { s } of all)
        if (s.parentId) edgeList.push({ from: s.parentId, to: s.uid, type: "child" });
      const outgoing = edgeList.filter((e) => e.from === current.uid || e.to === current.uid);
      const center = el("div", "graph-center", "");
      const list = el("select", "", "");
      list.setAttribute("aria-label", t("graph"));
      for (const { s, b } of all) list.append(new Option(b.name + " / " + s.label, s.uid));
      list.value = current.uid;
      list.onchange = () => address(list.value);
      center.append(list);
      if (!frozen)
        center.append(
          button(w("Connect", "\u5efa\u7acb\u5173\u7cfb"), () => details("link"), "primary"),
        );
      alt.append(center);
      const rowOf = (uid) => all.find((r) => r.s.uid === uid);
      const relName = (type) =>
        type === "child" ? w("Parent of", "\u7236\u8282\u70b9") : edgeName(type, get().lang);
      const paths = el("section", "relation-paths", "");
      for (const e of outgoing) {
        const incoming = e.to === current.uid;
        const other = rowOf(incoming ? e.from : e.to);
        if (!other) continue;
        const line = el("div", "graph-edge", "");
        line.append(
          el(
            "span",
            "",
            incoming ? "← " + (e.label || relName(e.type)) : (e.label || relName(e.type)) + " →",
          ),
          card(other),
        );
        paths.append(line);
      }
      if (!outgoing.length)
        paths.append(
          el(
            "p",
            "fine",
            w(
              "Choose an idea or connect it to a second idea.",
              "\u53ef\u9009\u62e9\u8282\u70b9，\u6216\u5c06\u5176\u4e0e\u53e6\u4e00\u4e2a\u8282\u70b9\u8fde\u63a5。",
            ),
          ),
        );
      alt.append(paths);
      const rest = edgeList.filter((e) => !outgoing.includes(e));
      if (rest.length) alt.append(el("h3", "", w("Other connections", "\u5176\u4ed6\u5173\u7cfb")));
      for (const e of rest)
        alt.append(
          button(
            rowOf(e.from)?.s.label + " → " + relName(e.type) + " → " + rowOf(e.to)?.s.label,
            () => address(e.from),
            "another-edge",
          ),
        );
    }
    if (previous === mode) {
      alt.scrollLeft = scroll[0];
      alt.scrollTop = scroll[1];
    }
  }
  function present() {
    const { map, route, stop } = get();
    const all = presentationSteps(map);
    const slides = all.some((row) => !row.skip) ? all.filter((row) => !row.skip) : all;
    let showNotes = false;
    let at = 0;
    const draw = () => {
      const { r, i, s, j, note, zoom, chapter: caption } = slides[at];
      const page = el("div", "slide", "");
      page.dataset.tone = i % 6;
      page.classList.toggle("slide-close", !!zoom);
      const head = el("header", "", "");
      head.append(
        el("strong", "", map.title),
        button(w("Exit", "\u9000\u51fa") + "  ×", () => stage.close()),
      );
      if (note || s.note) {
        const toggle = button(w("Notes", "\u5907\u6ce8"), () => {
          showNotes = !showNotes;
          draw();
        });
        toggle.id = "deckNotes";
        toggle.setAttribute("aria-pressed", String(showNotes));
        head.insertBefore(toggle, head.lastChild);
      }
      const body = el("div", "slide-body", ""),
        notes = el("section", "slide-notes", "");
      const chapter = el("div", "chapter", "");
      chapter.append(
        sourceArt(map),
        el("small", "", String(i + 1).padStart(2, "0") + " / " + map.routes.length),
        el("h2", "", caption || r.name),
      );
      slides.slice(0, at + 1).forEach(({ r: topic, s: idea }, n) => {
        if (topic !== r) return;
        const b = button(idea.label, () => jump(n));
        b.setAttribute("aria-current", String(n === at));
        chapter.append(b);
      });
      if (s.cover) {
        const cover = el("img", "slide-cover", "");
        cover.alt = s.label;
        cover.src = s.cover;
        notes.append(cover);
      }
      const doc = map.sources.find((src) => s.sourceId === src.id);
      notes.append(el("small", "", s.subtopic || name(s)), el("h1", "", s.label));
      if (s.quote) notes.append(el("p", "slide-quote", "“" + s.quote + "”"));
      if (doc) notes.append(el("small", "", doc.title));
      if (s.due || s.status)
        notes.append(
          el("small", "slide-date", [s.status ? t(s.status) : "", s.due].filter(Boolean).join(" · ")),
        );
      if (showNotes && (note || s.note))
        notes.append(el("p", "slide-comment", [note, s.note].filter(Boolean).join(" · ")));
      if (zoom && caption) notes.prepend(el("strong", "", caption));
      body.append(chapter, notes);
      const footer = el("footer", "", ""),
        progress = el("progress", "", "");
      progress.value = at + 1;
      progress.max = slides.length;
      const prev = button("← " + w("Back", "\u4e0a\u4e00\u6b65"), () => jump(at - 1));
      prev.disabled = !at;
      const next = button(
        at === slides.length - 1 ? w("Finish", "\u5b8c\u6210") : w("Next", "\u4e0b\u4e00\u6b65") + " →",
        advance,
        "primary",
      );
      next.id = "deckNext";
      footer.append(prev, progress, el("span", "", at + 1 + " / " + slides.length), next);
      page.append(head, body, footer);
      stage.replaceChildren(page);
      chapter.lastElementChild?.scrollIntoView({ block: "nearest" });
    };
    const jump = (n) => {
      at = Math.min(Math.max(n, 0), slides.length - 1);
      draw();
    };
    const advance = () => (at + 1 === slides.length ? stage.close() : jump(at + 1));
    stage.onkeydown = (e) => {
      if (e.target.closest("button") && e.key === " ") return;
      if (["ArrowRight", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        advance();
      }
      if (["ArrowLeft", "PageUp"].includes(e.key)) {
        e.preventDefault();
        jump(at - 1);
      }
      if (e.key === "Home") jump(0);
      if (e.key === "End") jump(slides.length - 1);
    };
    stage.onclose = () => {
      stage.replaceChildren();
      pick(route, stop);
    };
    clear();
    draw();
    stage.showModal();
  }
  return {
    sync,
    caption,
    go,
    reset: () => {
      mode = "map";
    },
    set,
  };
}
