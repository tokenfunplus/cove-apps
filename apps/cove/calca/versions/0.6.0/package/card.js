"use strict";
// The summary never grows with the number of source rows. The details view
// replaces it in place, so returning to the summary retains a local trial.
const Cards = (() => {
  let page = 0,
    showOriginal = false,
    measured = 0,
    onlyChanges = false;
  function measure() {
    if (!window.cove?.supports?.("ui.setInlineHeight")) return;
    new ResizeObserver(() => {
      const height = Math.ceil(root.getBoundingClientRect().height);
      if (height !== measured && height) {
        measured = height;
        cove.ui.setInlineHeight(height).catch(() => {});
      }
    }).observe(root);
  }
  const canContinue = () =>
    inline && window.cove?.supports?.("ui.openPanelWithDraft");
  const tag = (i) => "ABC"[i];
  function heading(label, pictogram, tools = "") {
    return (
      '<div class="ticket-heading"><i>' +
      icon(pictogram) +
      '</i><h2 title="' +
      esc(label) +
      '">' +
      esc(label) +
      '</h2><div class="spacer"></div>' +
      tools +
      (!comparison ? button("reset", "reset", "Reset values", "square") : "") +
      (inline
        ? canContinue()
          ? ""
          : button("open", "arrow", "Open workspace", "square")
        : button("closecard", "close", "Close preview", "square")) +
      "</div>"
    );
  }
  function layout(head, content, foot) {
    root.innerHTML =
      '<article class="ticket"><div id="overview">' +
      head +
      content +
      '<div class="ticket-footer">' +
      foot +
      '</div></div><div id="ledger" hidden></div></article>' +
      (inline
        ? ""
        : (comparison ? "" : sharingChoice()) +
          '<p class="preview-hint">' +
          (window.cove?.supports?.("ui.reviewContext")
            ? button("review", "chat", "Review in Chat", "primary") +
              t("Choose the records to attach. Nothing is sent yet.")
            : t(
                "For a temporary trial or comparison, use the Calca panel in Chat to review and attach records.",
              )) +
          "</p>");
    // Keep controls clear of the host's floating jump button on narrow screens.
    if (canContinue()) {
      $(".ticket-footer").insertAdjacentHTML(
        "beforeend",
        button("open", "arrow", "Continue in panel", "drill continue"),
      );
    }
    const drill = $('[data-do="ticket-detail"]');
    if (drill) drill.dataset.short = t("Details");
    if (comparison) {
      const baseline = $(".ticket-footer > span");
      if (baseline)
        baseline.dataset.short = t("vs A").replace(
          "A",
          tag(comparison.base ?? 0),
        );
    }
    page = 0;
    onlyChanges = !!comparison;
  }
  function single() {
    previewChanges ??= {};
    const rows = CalcaMath.run(lines());
    layout(
      heading(title(), "sheet"),
      '<section id="scenario"></section>',
      (rows.filter((r) => !r.note).length > 1 ||
      result(rows)?.expr?.length > 24 ||
      result(rows)?.display?.length > 14
        ? button("ticket-detail", "stack", "Calculations", "drill")
        : "") +
        '<span id="trial-state"></span><button class="drill transfer" data-do="ticket-transfer" hidden>' +
        t("Copy instructions") +
        "</button>",
    );
    buildScenario(rows);
  }
  function multi() {
    const { plans, base = 0, goal = "" } = comparison;
    const baselineSelect =
      '<label class="base-select">' +
      t("Base") +
      '<select id="base-plan">' +
      plans
        .map(
          (_, i) =>
            '<option value="' +
            i +
            '" ' +
            (base === i ? "selected" : "") +
            ">" +
            tag(i) +
            "</option>",
        )
        .join("") +
      "</select></label>";
    const checks = plans.map(Plans.inspect);
    const same = checks.every(
      (c) => Plans.delta(c.last, checks[base].last) !== null,
    );
    const headingText = same ? checks[base].last.name : t("Plan comparison");
    const amounts = checks.map((c) =>
      Math.abs(Number(c.last.value.n) / Number(c.last.value.d)),
    );
    const max = Math.max(...amounts);
    const chart =
      same &&
      max > 0 &&
      checks.every(
        (c) =>
          c.last.value.unit === checks[base].last.value.unit &&
          c.last.value.n >= 0n,
      );
    const goalSelect = same
      ? '<select id="goal" aria-label="' +
        t("Goal") +
        '">' +
        ["", "Low", "High"]
          .map(
            (g) =>
              '<option value="' +
              g +
              '" ' +
              (goal === g ? "selected" : "") +
              ">" +
              t(g || "Goal") +
              "</option>",
          )
          .join("") +
        "</select>"
      : "";
    const sorted = same
      ? [...checks].sort((a, b) => Plans.delta(a.last, b.last).sign)
      : [];
    const spread = same
      ? Plans.delta(sorted.at(-1).last, sorted[0].last)
      : null;
    const range = spread?.sign ? t("Range") + " " + spread.text.slice(1) : "";
    const conditions = Plans.conditions(checks);
    const list = plans
      .map((plan, i) => {
        const last = checks[i].last,
          diff = Plans.delta(last, checks[base].last);
        const target =
          same &&
          goal &&
          checks.every(
            (c) =>
              Plans.delta(last, c.last).sign * (goal === "Low" ? 1 : -1) <= 0,
          );
        const relative =
          diff && diff.sign
            ? Plans.relative(last.value, checks[base].last.value)
            : "";
        const label =
          i === base
            ? t("Baseline")
            : !diff
              ? t("Different units or result")
              : diff.sign
                ? diff.text + (relative ? " · " + relative : "")
                : t("Same as A").replace("A", tag(base));
        const name =
          plan.title + (same ? "" : " · " + (last.name || t("Result")));
        return (
          '<section class="ticket-plan p' +
          i +
          (base === i ? " baseline" : "") +
          (target ? " target" : "") +
          '"><b title="' +
          (target ? t(goal) : "") +
          '">' +
          tag(i) +
          '</b><div class="ticket-label"><button data-do="ticket-show-' +
          i +
          '" title="' +
          esc(name) +
          '">' +
          esc(name) +
          "</button>" +
          (conditions[i].length
            ? '<div class="conditions" title="' +
              esc(conditions[i].join(" · ")) +
              '">' +
              esc(conditions[i].join(" · ")) +
              "</div>"
            : "") +
          (chart
            ? '<div class="meter"><i style="width:' +
              (100 * amounts[i]) / max +
              '%"></i></div>'
            : "") +
          "</div>" +
          '<strong class="fit">' +
          esc(last.display) +
          '</strong><small class="fit">' +
          esc(label) +
          "</small></section>"
        );
      })
      .join("");
    layout(
      heading(headingText, "compare", goalSelect + baselineSelect),
      '<div class="ticket-plans">' + list + "</div>",
      button("ticket-detail", "stack", "Compare details", "drill") +
        '<span class="comparison-note">' +
        (range ? "<b>" + esc(range) + " · </b>" : "") +
        t("Compared with A").replace("A", tag(base)) +
        "</span>",
    );
    for (const id of ["base-plan", "goal"]) {
      const select = $("#" + id);
      if (select)
        select.onchange = () => {
          if (id === "goal") comparison.goal = select.value;
          else {
            comparison.base = Number(select.value);
            if (comparison.column === comparison.base)
              comparison.column = comparison.base ? 0 : 1;
          }
          multi();
          $("#" + id).focus({ preventScroll: true });
        };
    }
    fitAll();
  }
  // Keep exact text in the ledger. Extremely large amounts get an explicitly
  // approximate compact representation on the summary, with the full value on hover.
  function fit(node) {
    if (!node || !node.clientWidth) return;
    const text = node.dataset.exact || node.textContent;
    node.textContent = text;
    node.title = text;
    node.dataset.exact = text;
    node.style.removeProperty("font-size");
    if (node.scrollWidth <= node.clientWidth) return;
    const size = parseFloat(getComputedStyle(node).fontSize);
    node.style.fontSize =
      Math.max(
        11,
        Math.floor((size * node.clientWidth) / node.scrollWidth) - 1,
      ) + "px";
    if (node.scrollWidth > node.clientWidth) {
      const compact = text.replace(/[\d,]+(?:\.\d+)?/g, (v) =>
        v.length < 7 ? v : Number(v.replaceAll(",", "")).toExponential(2),
      );
      if (compact !== text) {
        node.textContent = "≈" + compact;
        node.style.removeProperty("font-size");
        if (node.scrollWidth > node.clientWidth)
          node.style.fontSize =
            Math.max(
              11,
              Math.floor((size * node.clientWidth) / node.scrollWidth) - 1,
            ) + "px";
      }
    }
  }
  function fitAll() {
    root.querySelectorAll(".ticket .fit").forEach(fit);
  }
  function update(value, delta, dirty) {
    const num = $("#number"),
      note = $("#delta");
    num.dataset.exact = value;
    note.dataset.exact = delta;
    const transfer = $("[data-do=ticket-transfer]");
    transfer.hidden = !inline || canContinue() || !dirty || value === "—";
    const review = $('[data-do="review"]');
    if (review) review.disabled = value === "—";
    const open = $(".continue");
    if (open) open.disabled = value === "—";
    $("#trial-state").hidden = !!open || !transfer.hidden;
    $("#trial-state").dataset.short = dirty ? t("Trial only") : t("Original");
    $("#trial-state").textContent = dirty
      ? t("Trial only")
      : t("Original values");
    fitAll();
  }
  function details() {
    $("#overview").hidden = true;
    const ledger = $("#ledger");
    ledger.hidden = false;
    const index = comparison?.column ?? 1,
      base = comparison?.base ?? 0;
    const trial = !comparison && Object.keys(changes).length > 0;
    const data = trial && !showOriginal ? trialSheet() : !comparison && sheet();
    const plans = comparison?.plans || [data];
    const review = plans.map(Plans.inspect);
    const rows = comparison
      ? Plans.prioritize(
          Plans.table([review[base], review[index]], 1).filter(
            (r) => !onlyChanges || r.changed,
          ),
          [review[base], review[index]],
        )
      : review[0].rows
          .filter((r) => !r.note)
          .sort((a, b) => {
            const rank = (r) =>
              r === review[0].last
                ? 0
                : changes[r.i] !== undefined
                  ? 1
                  : r.name &&
                      review[0].last.refs?.includes(
                        r.name.trim().replace(/ +/g, " ").toLowerCase(),
                      )
                    ? 2
                    : r.control
                      ? 3
                      : 4;
            return rank(a) - rank(b);
          })
          .map((row) => ({ name: data.lines[row.i], cells: [row] }));
    const perPage = 3,
      pages = Math.max(1, Math.ceil(rows.length / perPage));
    page = Math.min(Math.max(page, 0), pages - 1);
    const pair =
      plans.length === 3
        ? '<div class="ledger-pairs">' +
          [0, 1, 2]
            .filter((i) => i !== base)
            .map((i) =>
              button(
                "ticket-pair-" + i,
                null,
                tag(base) + " / " + tag(i),
                i === index ? "selected" : "",
              ),
            )
            .join("") +
          "</div>"
        : "";
    const pageRows = rows
      .slice(page * perPage, page * perPage + perPage)
      .map((row) => {
        const cells = comparison ? [base, index] : [0];
        return (
          '<div class="source-row"><span>' +
          esc(row.name) +
          "</span><div>" +
          cells
            .map((i, j) => {
              const cell = row.cells[j];
              return (
                '<b title="' +
                esc(cell?.expr ?? "") +
                '">' +
                (comparison ? "<i>" + tag(i) + "</i>" : "") +
                esc(cell?.display || t(cell?.error) || "—") +
                "</b>"
              );
            })
            .join("") +
          "</div></div>"
        );
      })
      .join("");
    ledger.innerHTML =
      '<div class="ledger-head">' +
      button("ticket-back", "back", "Summary", "drill") +
      pair +
      "</div>" +
      '<div class="ledger-info">' +
      (comparison
        ? '<label><input id="changes-only" type="checkbox" ' +
          (onlyChanges ? "checked" : "") +
          ">" +
          t("Changes only") +
          "</label>"
        : trial
          ? '<div class="ledger-pairs">' +
            button(
              "ticket-trial",
              null,
              "Trial",
              showOriginal ? "" : "selected",
            ) +
            button(
              "ticket-original",
              null,
              "Original",
              showOriginal ? "selected" : "",
            ) +
            "</div>"
          : t("Original calculations")) +
      (pages > 1
        ? "<span>" + t("Page") + " " + (page + 1) + " / " + pages + "</span>"
        : "") +
      "</div>" +
      '<div class="ledger-body">' +
      (pageRows || '<p class="tip">' + t("All calculations match.") + "</p>") +
      "</div>" +
      (pages > 1
        ? '<div class="pager">' +
          button("ticket-prev", "back", "Previous") +
          button("ticket-next", null, "Next") +
          "</div>"
        : "");
    if (pages > 1) {
      ledger.querySelector('[data-do="ticket-prev"]').disabled = page === 0;
      ledger.querySelector('[data-do="ticket-next"]').disabled =
        page === pages - 1;
    }
    const filter = $("#changes-only");
    if (filter)
      filter.onchange = () => {
        onlyChanges = filter.checked;
        page = 0;
        details();
        $("#changes-only").focus();
      };
  }
  function action(id) {
    if (id === "back") {
      $("#ledger").hidden = true;
      $("#overview").hidden = false;
      fitAll();
      $('[data-do="ticket-detail"]').focus({ preventScroll: true });
      return;
    }
    if (id === "transfer") {
      const trial = withValues(CalcaMath.run(lines()), changes);
      const ledger = $("#ledger");
      $("#overview").hidden = true;
      ledger.hidden = false;
      ledger.innerHTML =
        '<div class="ledger-head">' +
        button("ticket-back", "back", "Summary", "drill") +
        button(inline ? "open" : "closecard", "arrow", "Open Calca", "drill") +
        '</div><p class="copy-tip">' +
        t(
          "Copy these lines with ⌘C or Ctrl+C. In Calca, choose Import and paste to create a new sheet.",
        ) +
        '</p><textarea readonly id="trial-lines" aria-label="' +
        t("Trial only") +
        '"></textarea>';
      const box = $("#trial-lines");
      box.value = trial.join("\n");
      box.select();
      return;
    }
    if (id.startsWith("show-")) {
      const i = Number(id.slice(-1));
      if (i !== (comparison.base ?? 0)) comparison.column = i;
      onlyChanges = false;
      page = 0;
    }
    if (["detail", "original", "trial"].includes(id)) {
      page = 0;
      showOriginal = id === "original";
    }
    if (id.startsWith("pair-")) {
      comparison.column = Number(id.slice(-1));
      page = 0;
    }
    if (id === "prev") page--;
    if (id === "next") page++;
    details();
    const target =
      $('[data-do="ticket-' + id + '"]:not(:disabled)') ||
      $('[data-do="ticket-back"]');
    target?.focus({ preventScroll: true });
  }
  window.addEventListener("resize", () => {
    if (cardMode()) fitAll();
  });
  return { single, multi, update, action, measure };
})();
