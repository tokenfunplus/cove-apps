import { revisionPlan, replaceSource } from "./model.js";
import { makeMap } from "./maps.js";
import { normalizeMap, excerpts, unusedExcerpts, addExcerpts, mergeMaps, mergePlan } from "./sources.js";
import { $, button, element, words, stationCode } from "./words.js";

// The example intentionally leaves four source sentences for the reader to review.
export function bookFair(lang) {
  const en = lang !== "zh";
  const title = en ? "Weekend book fair" : "\u5468\u672b\u4e66\u5c55\u7b79\u5907\u4f1a";
  const rows = en
    ? [
        [
          "Venue",
          "West hall",
          "The main exhibition will be in the library’s west hall.",
          "Deposit pending",
          "The deposit has not been approved, so we cannot sign the contract yet.",
          "Step-free access",
          "Keep the accessible route to the right of the entrance clear.",
          "Friday setup",
          "Exhibitors can start setting up at two on Friday afternoon.",
        ],
        [
          "Livestream",
          "Opening session",
          "The opening ceremony will be streamed at ten on Saturday morning.",
          "Camera position",
          "We can only confirm the camera position after Friday’s rehearsal.",
          "Two extra mics",
          "The interview needs two extra wireless microphones.",
          "Replay rights",
          "Release the replay only after the speakers give permission.",
        ],
        [
          "Print budget",
          "500 copies",
          "Print an initial run of 500 programs.",
          "20% reserve",
          "Set aside 20% of the budget for contingencies.",
          "Reprint on hold",
          "Do not print another run unless registrations exceed 450.",
          "Wednesday deadline",
          "Send final artwork to the printer by noon on Wednesday.",
        ],
      ]
    : [
        [
          "\u573a\u5730\u5b89\u6392",
          "\u897f\u5385\u8bbe\u5c55",
          "\u4e3b\u5c55\u533a\u8bbe\u5728\u56fe\u4e66\u9986\u897f\u5385。",
          "\u62bc\u91d1\u5f85\u5ba1\u6279",
          "\u573a\u5730\u62bc\u91d1\u8fd8\u6ca1\u83b7\u6279，\u6682\u65f6\u4e0d\u80fd\u7b7e\u7ea6。",
          "\u4fdd\u7559\u65e0\u969c\u788d\u901a\u9053",
          "\u5165\u53e3\u53f3\u4fa7\u7559\u51fa\u65e0\u969c\u788d\u901a\u9053。",
          "\u5468\u4e94\u5e03\u5c55",
          "\u53c2\u5c55\u5546\u5468\u4e94\u4e0b\u5348\u4e24\u70b9\u5f00\u59cb\u5e03\u5c55。",
        ],
        [
          "\u821e\u53f0\u76f4\u64ad",
          "\u5f00\u5e55\u5f0f\u76f4\u64ad",
          "\u5468\u516d\u4e0a\u5348\u5341\u70b9\u76f4\u64ad\u5f00\u5e55\u5f0f。",
          "\u673a\u4f4d\u5f85\u5f69\u6392\u786e\u8ba4",
          "\u673a\u4f4d\u8981\u7b49\u5468\u4e94\u5f69\u6392\u7ed3\u675f\u540e\u624d\u80fd\u786e\u5b9a。",
          "\u52a0\u914d\u4e24\u652f\u8bdd\u7b52",
          "\u8bbf\u8c08\u73af\u8282\u8981\u52a0\u4e24\u652f\u65e0\u7ebf\u8bdd\u7b52。",
          "\u5f55\u64ad\u9700\u6388\u6743",
          "\u53ea\u6709\u62ff\u5230\u5609\u5bbe\u6388\u6743，\u624d\u80fd\u53d1\u5e03\u56de\u653e。",
        ],
        [
          "\u5370\u5237\u9884\u7b97",
          "\u9996\u5370 500 \u4efd",
          "\u5bfc\u89c8\u518c\u5148\u5370 500 \u4efd。",
          "\u9884\u7559 20% \u673a\u52a8\u6b3e",
          "\u603b\u9884\u7b97\u7684 20% \u7559\u4f5c\u673a\u52a8\u6b3e。",
          "\u6682\u7f13\u52a0\u5370",
          "\u9664\u975e\u9884\u7ea6\u8d85\u8fc7 450 \u4eba，\u5426\u5219\u4e0d\u52a0\u5370。",
          "\u5468\u4e09\u4ea4\u7a3f",
          "\u8bbe\u8ba1\u7a3f\u6700\u8fdf\u5728\u5468\u4e09\u4e2d\u5348\u4ea4\u7ed9\u5370\u5382。",
        ],
      ];
  const text = rows
    .map(([name, ...entries]) => "## " + name + "\n" + entries.filter((_, i) => i % 2).join("\n"))
    .join("\n\n");
  const map = makeMap({ title, text });
  map.byline = en ? "Planning notes" : "\u4e66\u5c55\u4f1a\u8bae\u8bb0\u5f55";
  for (const [r, branch] of map.routes.entries()) {
    branch.stops = branch.stops.filter((s, j) => {
      s.label = rows[r][1 + j * 2] || s.label;
      return ![1, 5, 7, 10].includes(4 * r + j);
    });
  }
  return normalizeMap(map);
}

export function createSources({ get, apply, pick, locate }) {
  let base,
    rows = [],
    unused = [],
    attached,
    mode = "branch",
    sourceID,
    current,
    pendingMerge;
  const selected = new Set();
  const w = (en, zh) => (get().lang === "zh" ? zh : en);
  const panel = $("reviewPane");
  const info = (s) => element("p", "fine", s);
  const opt = (title, value) => new Option(title, String(value));
  const sourceOf = (id) => base.sources.find((s) => s.id === id);
  const titleOf = (s) => s?.title || s?.byline || w("Source", "\u539f\u6587");
  function sync() {
    const { map, route, stop, frozen, lang } = get();
    if (base !== map) {
      base = map;
      rows = excerpts(map);
      unused = unusedExcerpts(map);
      attached = new Map();
      map.routes.forEach((r, i) => r.stops.forEach((item, j) => attached.set(item.excerptId, { i, j })));
      selected.clear();
      sourceID = undefined;
      mode = "branch";
      const marks = $("stripes");
      const bins = Math.min(30, rows.length);
      marks.replaceChildren();
      for (let i = 0; i < bins; i++) {
        const row = rows[Math.floor((i * rows.length) / bins)],
          mark = element("i", "", "");
        const point = attached.get(row.id);
        if (point) mark.dataset.tone = point.i % 6;
        marks.append(mark);
      }
    }
    const active = map.routes[route].stops[stop];
    const source = sourceOf(active.sourceId) || map.sources[0];
    const count = rows.length - unused.length;
    $("coverageLabel").textContent = w("Coverage", "\u539f\u6587\u8986\u76d6");
    $("coverage").textContent = map.sourceLimited
      ? w("Shared excerpts", "\u5171\u4eab\u6458\u5f55")
      : w(count + " / " + rows.length + " mapped", "\u5df2\u5165\u56fe " + count + " / " + rows.length) +
        (unused.length ? w(" · " + unused.length + " missing", " · \u9057\u6f0f " + unused.length) : " ✓");
    $("inContext").textContent = titleOf(source) + "  ↗";
    $("inContext").title = source?.url || titleOf(source);
    $("sourcesTab").textContent =
      w("Sources", "\u539f\u6587") + (map.sources.length > 1 ? " · " + map.sources.length : "");
    $("branchTab").textContent = w("Branch", "\u5206\u652f");
    $("aiTab").textContent = w("Branch AI", "\u5206\u652f AI");
    $("aiTab").hidden = frozen;
    $("source").hidden =
      frozen || map.sources.length !== 1 || !!map.sourceLimited || !!map.sources[0]?.lengths;
    $("append").textContent = w("Add source", "\u8ffd\u52a0\u6765\u6e90");
    $("new").textContent = w("New map", "\u65b0\u5efa\u5bfc\u56fe");
    $("related").textContent = w("Related", "\u5173\u8054\u5bfc\u56fe");
    $("share").textContent = w("Share to Chat", "\u5e26\u5230\u804a\u5929");
    $("find").textContent = w("Find", "\u67e5\u627e");
    $("overview").textContent = get().overview ? w("Expand all", "\u5c55\u5f00\u5168\u90e8") : w("Overview", "\u603b\u89c8");
    $("legend").textContent = frozen
      ? words(lang, "legend")
      : w(
          "Drag to pan · Scroll to zoom · Drag ideas to move them",
          "\u62d6\u52a8\u753b\u5e03\u5e73\u79fb · \u6eda\u52a8\u7f29\u653e · \u62d6\u52a8\u8282\u70b9\u8c03\u6574\u7ed3\u6784",
        );
    if (mode === "text") {
      sourceID = source?.id;
      current = active.excerptId;
    }
    paint();
  }
  function choose(next) {
    mode = next;
    paint();
    if (matchMedia("(max-width: 950px)").matches && mode !== "branch")
      $("inspector").scrollIntoView({ block: "nearest" });
  }
  function paint() {
    $("reviewPane").hidden = mode === "branch";
    $("branchPane").hidden = mode !== "branch";
    $("reviewBranch").setAttribute("aria-pressed", String(mode === "gaps"));
    $("branchTab").setAttribute("aria-pressed", String(mode === "branch"));
    $("sourcesTab").setAttribute("aria-pressed", String(mode !== "branch"));
    if (mode === "branch") return;
    const tabs = element("div", "source-tabs", "");
    const read = button(w("Original text", "\u539f\u6587"), () => showActive());
    const gaps = button(w("Unmapped", "\u672a\u5165\u56fe") + " · " + unused.length, () => choose("gaps"));
    read.setAttribute("aria-pressed", String(mode === "text"));
    gaps.setAttribute("aria-pressed", String(mode === "gaps"));
    tabs.append(read, gaps);
    panel.replaceChildren(tabs);
    if (mode === "gaps") paintGaps();
    else paintText();
  }
  function showActive() {
    const { map, route, stop } = get();
    const idea = map.routes[route].stops[stop];
    sourceID = idea.sourceId;
    current = idea.excerptId;
    choose("text");
  }
  function paintGaps() {
    const { map, frozen, lang } = get();
    if (!unused.length) {
      panel.append(info(words(lang, map.sourceLimited ? "sourceSample" : "noUnmapped")));
      return;
    }
    const head = element("div", "gap-head", ""),
      count = element("strong", "", "");
    const all = button(
      "",
      () => {
        if (selected.size === unused.length) selected.clear();
        else unused.forEach((r) => selected.add(r.id));
        refresh();
      },
      "edit-tool",
    );
    all.hidden = frozen;
    head.append(count, all);
    const list = element("div", "source-list", "");
    const destination = element("select", "", "");
    destination.setAttribute("aria-label", w("Destination", "\u76ee\u6807\u5206\u652f"));
    destination.append(
      opt(w("Match original topics", "\u5339\u914d\u539f\u6587\u4e3b\u9898"), "auto"),
      ...map.routes.map((r, i) => opt(r.name, i)),
    );
    const commit = button(
      "",
      () => {
        const ids = unused.filter((s) => selected.has(s.id)).map((s) => s.id);
        try {
          apply(
            addExcerpts(map, ids, destination.value === "auto" ? "auto" : Number(destination.value)),
          );
          locate();
        } catch (error) {
          notice.textContent = error.message;
        }
      },
      "primary",
    );
    const notice = element("p", "fine", "");
    notice.setAttribute("role", "status");
    const boxes = [];
    function refresh() {
      all.textContent =
        selected.size === unused.length ? w("Clear all", "\u53d6\u6d88\u5168\u9009") : w("Select all", "\u5168\u9009");
      count.textContent = selected.size
        ? w(selected.size + " selected", "\u5df2\u9009 " + selected.size + " \u6bb5")
        : w("Review excerpts", "\u6838\u5bf9\u6458\u5f55");
      commit.disabled = !selected.size;
      commit.textContent = selected.size
        ? w("Add " + selected.size + " to map", "\u5c06 " + selected.size + " \u6bb5\u52a0\u5165\u5bfc\u56fe")
        : w("Add to map", "\u52a0\u5165\u5bfc\u56fe");
      boxes.forEach(([box, id]) => {
        box.checked = selected.has(id);
      });
    }
    const groups = new Map(rows.map((r) => [r.id, r.group]));
    for (const row of unused) {
      const item = element("div", "gap-item", "");
      const nearest = map.routes.findIndex((r) =>
        r.stops.some(
          (idea) => groups.get(idea.excerptId) === row.group && idea.sourceId === row.sourceId,
        ),
      );
      if (nearest >= 0) item.dataset.tone = nearest % 6;
      const label = element("label", "gap-choice", "");
      const check = element("input", "", "");
      check.type = "checkbox";
      check.disabled = frozen;
      check.value = row.id;
      check.onchange = () => {
        check.checked ? selected.add(row.id) : selected.delete(row.id);
        refresh();
      };
      boxes.push([check, row.id]);
      const quote = element("span", "", row.quote);
      quote.dir = "auto";
      label.append(check, quote);
      const path = button(
        [map.sources.length > 1 && titleOf(sourceOf(row.sourceId)), row.group || w("Excerpt", "\u6458\u5f55")]
          .filter(Boolean)
          .join(" / ") + " ↗",
        () => {
          sourceID = row.sourceId;
          current = row.id;
          choose("text");
        },
        "gap-link",
      );
      item.append(path, label);
      path.setAttribute("title", path.textContent);
      list.append(item);
    }
    panel.append(head, list);
    if (!frozen) panel.append(destination, commit, notice);
    refresh();
  }
  function paintText() {
    const { map, frozen } = get();
    const source = sourceOf(sourceID) || map.sources[0];
    if (!source) return;
    const choice = element("select", "", "");
    choice.setAttribute("aria-label", w("Source document", "\u539f\u6587\u6765\u6e90"));
    choice.append(...map.sources.map((s, i) => opt(i + 1 + " · " + titleOf(s), s.id)));
    choice.value = String(source.id);
    choice.onchange = () => {
      sourceID = map.sources.find((s) => String(s.id) === choice.value)?.id;
      current = undefined;
      paint();
    };
    panel.append(choice);
    if (source.url) panel.append(info(source.url));
    const article = element("article", "source-text", "");
    article.dir = "auto";
    let offset = 0,
      highlight;
    const action = element("div", "source-action", "");
    function selectExcerpt(row, mark) {
      highlight?.removeAttribute("aria-current");
      highlight = mark;
      mark.setAttribute("aria-current", "true");
      current = row.id;
      const point = attached.get(row.id);
      if (point) {
        action.replaceChildren(
          button(
            w("Show on map", "\u5b9a\u4f4d\u5230\u5bfc\u56fe") + " · " + stationCode(point.i, point.j),
            () => {
              choose("branch");
              pick(point.i, point.j, "find");
              locate();
              if (matchMedia("(max-width: 950px)").matches)
                $("network").scrollIntoView({ block: "center" });
            },
            "primary",
          ),
        );
      } else if (!frozen) {
        action.replaceChildren(
          button(
            w("Add this excerpt", "\u52a0\u5165\u672c\u6bb5"),
            () => {
              try {
                apply(addExcerpts(map, [row.id], "auto"));
                locate();
              } catch (err) {
                action.append(info(err.message));
              }
            },
            "primary",
          ),
        );
      }
    }
    for (const row of rows.filter((r) => r.sourceId === source.id)) {
      if (row.start > offset)
        article.append(document.createTextNode(source.text.slice(offset, row.start)));
      const mark = button(row.quote, () => selectExcerpt(row, mark), "excerpt");
      const linked = attached.get(row.id);
      if (linked) mark.dataset.tone = linked.i % 6;
      else mark.classList.add("unlinked");
      article.append(mark);
      if (row.id === current) selectExcerpt(row, mark);
      offset = row.end;
    }
    if (offset < source.text.length) article.append(document.createTextNode(source.text.slice(offset)));
    panel.append(article, action);
    if (highlight)
      requestAnimationFrame(() => {
        if (highlight.isConnected)
          article.scrollTop +=
            highlight.getBoundingClientRect().top -
            article.getBoundingClientRect().top -
            article.clientHeight * 0.3;
      });
  }
  function preview(incoming) {
    const { map } = get();
    pendingMerge = { map, incoming, plan: mergePlan(map, incoming) };
    const { plan } = pendingMerge;
    $("mergeHeading").textContent = w("Review new material", "\u6838\u5bf9\u65b0\u589e\u8d44\u6599");
    $("mergeInfo").textContent = w("Add to ", "\u8ffd\u52a0\u5230 ") + map.title + " · " + incoming.title;
    $("mergeNote").textContent = w(
      "Existing labels, quotes and order will be kept.",
      "\u4fdd\u7559\u5df2\u6709\u8282\u70b9\u540d、\u5f15\u6587\u548c\u987a\u5e8f。",
    );
    const rows = incoming.routes.map((branch, i) => {
      const div = element("div", "merge-row", "");
      const details = element("details", "", "");
      details.append(element("summary", "", branch.name + " · " + branch.stops.length));
      branch.stops.forEach((s) => details.append(info(s.quote)));
      const choice = element("select", "", "");
      choice.setAttribute("aria-label", branch.name);
      choice.append(opt(w("New branch", "\u65b0\u5efa\u5206\u652f"), -1), ...map.routes.map((r, j) => opt(r.name, j)));
      choice.value = String(plan[i]);
      choice.onchange = () => (plan[i] = Number(choice.value));
      div.append(details, choice);
      return div;
    });
    const mode = element("select", "", "");
    mode.id = "mergeMethod";
    mode.setAttribute("aria-label", w("Add or update", "\u8ffd\u52a0\u6216\u66f4\u65b0"));
    mode.append(
      opt(w("Add as a new source", "\u4f5c\u4e3a\u65b0\u6765\u6e90\u8ffd\u52a0"), "new"),
      ...map.sources
        .filter((s) => !s.lengths)
        .map((s) => opt(w("Update · ", "\u66f4\u65b0 · ") + s.title, s.id)),
    );
    const body = element("div", "revision-body", "");
    body.replaceChildren(...rows);
    mode.onchange = () => {
      const old = map.sources.find((s) => s.id === mode.value);
      if (!old) {
        pendingMerge.replacement = null;
        body.replaceChildren(...rows);
        $("mergeApply").textContent = w("Add source", "\u8ffd\u52a0\u6765\u6e90");
        $("mergeNote").textContent = w("Your current branches stay in place.", "\u4fdd\u7559\u5f53\u524d\u5206\u652f。");
        return;
      }
      const next = { ...incoming.sources[0], id: old.id };
      const plan = revisionPlan(old, next);
      pendingMerge.replacement = { old, next, plan };
      const summary = element(
        "p",
        "fine",
        w("Unchanged", "\u672a\u53d8") +
          " " +
          plan.pairs.length +
          " · " +
          w("Revised", "\u4fee\u8ba2") +
          " " +
          plan.changes.length +
          " · +" +
          plan.added.length +
          " · −" +
          plan.removed.length,
      );
      body.replaceChildren(summary);
      for (const { old, next } of plan.changes) {
        const row = element("div", "revision-change", "");
        row.append(element("del", "", old.quote), element("ins", "", next.quote));
        body.append(row);
      }
      for (const r of plan.removed) body.append(element("del", "", r.quote));
      for (const r of plan.added) body.append(element("ins", "", r.quote));
      $("mergeNote").textContent = w(
        "Review suggested replacements. Custom labels stay intact. Removed quotes become personal notes. New excerpts appear under Unmapped.",
        "\u8bf7\u6838\u5bf9\u66ff\u6362\u5efa\u8bae。\u4fdd\u7559\u81ea\u5b9a\u4e49\u6807\u7b7e，\u5220\u9664\u7684\u5f15\u6587\u8f6c\u4e3a\u4e2a\u4eba\u7b14\u8bb0，\u65b0\u589e\u6458\u5f55\u51fa\u73b0\u5728\u672a\u5165\u56fe\u5217\u8868。",
      );
      $("mergeApply").textContent = w("Update source", "\u66f4\u65b0\u6765\u6e90");
    };
    $("mergePlan").replaceChildren(...(mode.options.length > 1 ? [mode] : []), body);
    $("mergeApply").textContent = w("Add source", "\u8ffd\u52a0\u6765\u6e90");
    $("mergeBack").textContent = w("Back", "\u8fd4\u56de");
    $("mergeDialog").showModal();
  }
  function commitMerge() {
    if (get().map !== pendingMerge?.map) return;
    const { map, incoming, plan } = pendingMerge;
    try {
      const edit = pendingMerge.replacement;
      if (edit)
        apply({
          map: replaceSource(map, edit.old, edit.next, edit.plan),
          route: get().route,
          stop: get().stop,
        });
      else apply(mergeMaps(map, incoming, plan));
      pendingMerge = undefined;
      $("mergeDialog").close();
      locate();
      return true;
    } catch (e) {
      $("mergeNote").textContent = e.message;
      return false;
    }
  }
  $("reviewBranch").onclick = () => (unused.length ? choose("gaps") : showActive());
  $("sourcesTab").onclick = $("inContext").onclick = showActive;
  $("branchTab").onclick = () => choose("branch");
  return {
    sync,
    preview,
    commitMerge,
    showActive,
    jump(hit) {
      const row = rows.find((r) => r.sourceId === hit.sourceId && r.id === hit.excerptId);
      if (!row) return;
      sourceID = row.sourceId;
      current = row.id;
      choose("text");
    },
    onPick: () => {
      if (mode === "gaps") choose("branch");
    },
    branch: () => choose("branch"),
    gaps: () => choose("gaps"),
  };
}
