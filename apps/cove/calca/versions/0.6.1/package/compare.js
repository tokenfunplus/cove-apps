"use strict";
const CompareUI = (() => {
  const narrow = matchMedia("(max-width:700px)");
  narrow.addEventListener("change", () => {
    if (comparison && !cardMode()) draw();
  });
  const tag = (i) => "ABC"[i];
  const copy = (s) => ({
    ...s,
    title: s.title.trim() || t("Untitled"),
    lines: [...s.lines],
  });
  const variant = (i) => ({ ...copy(sheet()), title: t("Option ") + tag(i) });
  function session(data) {
    return {
      plans: data.map(copy),
      column: 1,
      onlyChanges: false,
      dirty: new Set(),
    };
  }
  function begin() {
    const { rows, error } = Plans.inspect(sheet());
    if (error) return notice(error);
    const trial = variant(1);
    trial.lines = withValues(rows, changes);
    const check = Plans.inspect(trial);
    if (check.error) return notice(check.error);
    comparison = session([sheet(), trial]);
    draw();
  }
  function source(plan, i) {
    const options = sheets
      .map(
        (s, k) =>
          '<option value="' +
          k +
          '">' +
          esc(s.title.trim() || t("Untitled")) +
          "</option>",
      )
      .join("");
    return (
      '<div class="source-menu"><select data-source="' +
      i +
      '" aria-label="' +
      t("Choose sheet for ") +
      tag(i) +
      '"><option value="" disabled selected>' +
      esc(plan.title) +
      '</option><option value="base">' +
      t("Copy baseline") +
      '</option><optgroup label="' +
      t("My sheets") +
      '">' +
      options +
      "</optgroup></select>" +
      icon("down") +
      "</div>"
    );
  }
  function banner(i, data, checks) {
    const last = checks[i].last,
      base = checks[comparison.base ?? 0].last,
      diff = Plans.delta(last, base);
    const baseTag = tag(comparison.base ?? 0);
    const label =
      i === (comparison.base ?? 0)
        ? t("Baseline")
        : !diff
          ? t("Different result or unit")
          : !diff.sign
            ? t("Same as A").replace("A", baseTag)
            : diff.text + " vs " + baseTag;
    const target =
      comparison.goal &&
      checks.every((c) => {
        const d = Plans.delta(last, c.last);
        return d && d.sign * (comparison.goal === "Low" ? 1 : -1) <= 0;
      });
    return (
      '<section class="plan ' +
      (i === (comparison.base ?? 0) ? "baseline " : "") +
      "p" +
      i +
      '"><div class="plan-title"><b>' +
      tag(i) +
      "</b>" +
      ((i || comparison.fromChat) && !cardMode()
        ? source(data, i)
        : "<span>" + esc(data.title) + "</span>") +
      '</div><div class="metric">' +
      esc(last.name || t("Result")) +
      "</div><strong>" +
      esc(last.display) +
      "</strong><small>" +
      esc((target ? t(comparison.goal) + " · " : "") + label) +
      "</small>" +
      ((i || comparison.fromChat) && !cardMode()
        ? button("cmp-save-" + i, "copy", "Save as sheet", "plan-save")
        : "") +
      "</section>"
    );
  }
  function detail(cell, i, baseline) {
    if (!cell) return '<td class="p' + i + '">—</td>';
    const canEdit = (i || comparison.fromChat) && !cardMode() && cell.name;
    const expressionChanged = baseline && cell.expr !== baseline.expr;
    const value = canEdit
      ? button("cmp-edit-" + i + "-" + cell.i, "pen", cell.display, "edit-cell")
      : esc(cell.display);
    const showExpression = expressionChanged && !cell.control;
    return (
      '<td class="p' +
      i +
      '" title="' +
      esc(cell.expr) +
      '">' +
      value +
      (showExpression ? "<small>" + esc(cell.expr) + "</small>" : "") +
      "</td>"
    );
  }
  function draw() {
    if (cardMode()) return Cards.multi();
    const { plans, column, onlyChanges } = comparison;
    const checks = plans.map(Plans.inspect);

    const pair = narrow.matches && plans.length === 3;
    const base = comparison.base ?? 0;
    const rows = Plans.prioritize(
      Plans.table(checks, pair ? column : null, base),
      checks,
    );
    const count = rows.filter((r) => r.changed).length;
    const header =
      "<header>" +
      button("cmp-back", "back", "Back to sheet", "square") +
      "<b>" +
      t(comparison.fromChat ? "From Chat" : "Compare") +
      '</b><div class="spacer"></div>' +
      (plans.length < 3
        ? button("cmp-add", "plus", "Add plan", "add-plan")
        : button("cmp-remove", "close", "Remove C", "add-plan")) +
      button("card", "chat", "Preview card", "primary") +
      "</header>";
    const tabs =
      plans.length === 3
        ? '<div class="pairs">' +
          [0, 1, 2]
            .filter((i) => i !== base)
            .map((i) =>
              button(
                "cmp-pair-" + i,
                null,
                tag(base) + " vs " + tag(i),
                i === column ? "selected" : "",
              ),
            )
            .join("") +
          "</div>"
        : "";
    const intro =
      '<div class="compare-intro"><h1>' +
      t("Compare plans") +
      "</h1><p>" +
      t(
        "Change a blue value or choose a saved sheet from the dropdown. Save a copy to keep your changes.",
      ) +
      "</p></div>";
    const table =
      '<table class="differences"><thead><tr><th>' +
      t("Calculation") +
      "</th>" +
      plans
        .map((_, i) => '<th class="p' + i + '">' + tag(i) + "</th>")
        .join("") +
      "</tr></thead><tbody>" +
      rows
        .filter((r) => !onlyChanges || r.changed)
        .map(
          (row) =>
            '<tr class="' +
            (row.changed ? "different" : "") +
            '"><th scope="row">' +
            esc(row.name) +
            "</th>" +
            row.cells
              .map((cell, i) => detail(cell, i, row.cells[base]))
              .join("") +
            "</tr>",
        )
        .join("") +
      "</tbody></table>";
    root.innerHTML =
      '<div class="compare-view" data-size="' +
      plans.length +
      '" data-hidden="' +
      (plans.length === 3 ? 3 - base - column : -1) +
      '">' +
      header +
      '<div class="comparison">' +
      intro +
      tabs +
      '<div class="plans">' +
      plans.map((p, i) => banner(i, p, checks)).join("") +
      "</div>" +
      '<div class="compare-options"><b>' +
      count +
      t(" changed") +
      '</b><label><input type="checkbox" id="changes-only" ' +
      (onlyChanges ? "checked" : "") +
      "> " +
      t("Changes only") +
      "</label></div>" +
      (onlyChanges && !rows.some((r) => r.changed)
        ? '<p class="tip">' + t("All calculations match.") + "</p>"
        : table) +
      "</div></div>";
    $("#changes-only").onchange = (e) => {
      comparison.onlyChanges = e.target.checked;
      draw();
      $("#changes-only").focus({ preventScroll: true });
    };
    root.querySelectorAll("[data-source]").forEach(
      (select) =>
        (select.onchange = () => {
          const i = Number(select.dataset.source);
          const next =
            select.value === "base"
              ? variant(i)
              : copy(sheets[Number(select.value)]);
          select.selectedIndex = 0;
          const { error } = Plans.inspect(next);
          if (error)
            return notice(t("This sheet needs attention. ") + t(error));
          confirmChange([i], () => {
            plans[i] = next;
            comparison.dirty.delete(i);
            draw();
          });
        }),
    );
  }
  function confirmChange(indices, fn) {
    if (!indices.some((i) => comparison.dirty.has(i))) return fn();
    popup(
      "Discard unsaved changes?",
      "<p>" +
        t("Only saved copies will remain in your notebook.") +
        "</p>" +
        button("close", null, "Keep editing") +
        button("cmp-discard", null, "Discard changes", "danger"),
    );
    modal.querySelector('[data-do="cmp-discard"]').onclick = () => {
      modal.close();
      fn();
    };
  }
  function savePlan(i) {
    if (sheets.length >= 20)
      return notice("Remove a sheet before adding another.");
    const p = comparison.plans[i];
    popup(
      "Save a new sheet",
      '<label for="plan-name">' +
        t("Sheet name") +
        '</label><input id="plan-name" maxlength="45" value="' +
        esc(p.title) +
        '">' +
        button("cmp-store", "tick", "Save copy", "primary"),
    );
    const name = $("#plan-name"),
      store = modal.querySelector('[data-do="cmp-store"]');
    name.select();
    name.oninput = () => {
      name.setCustomValidity("");
      store.disabled = !name.value.trim();
    };
    name.onkeydown = (e) => {
      if (!e.isComposing && e.key === "Enter") store.click();
    };
    store.onclick = async () => {
      if (!name.value.trim() || store.disabled) return;
      const data = { ...copy(p), title: name.value.trim() };
      if (!fits([...sheets, data], custom))
        return (
          name.setCustomValidity(t("Notebook full.")),
          name.reportValidity()
        );
      store.disabled = true;
      sheets.push(data);
      save();
      await saveQueue;
      if (saveStatus === "Unsaved") {
        sheets.pop();
        store.disabled = false;
        modal.close();
        return;
      }
      p.title = data.title;
      comparison.dirty.delete(i);
      modal.close();
      draw();
      notice(t("Saved as ") + data.title);
    };
  }
  function edit(i, index) {
    const plan = comparison.plans[i],
      row = Plans.inspect(plan).rows[index];
    const prefix = row.name + " = ";
    popup(
      t("Edit ") + tag(i) + " · " + esc(row.name),
      '<label for="plan-expr">' +
        t("Value or formula") +
        '</label><input id="plan-expr" autocomplete="off" spellcheck="false" maxlength="' +
        (160 - prefix.length) +
        '" value="' +
        esc(row.expr) +
        '"><div id="plan-out" role="status"></div>' +
        button("cmp-update", "tick", "Update plan", "primary"),
    );
    const field = $("#plan-expr"),
      update = modal.querySelector('[data-do="cmp-update"]');
    function check() {
      const next = copy(plan);
      next.lines[index] = prefix + field.value.trim();
      const { last, error } = Plans.inspect(next);
      $("#plan-out").textContent =
        t(error) || (last.name || t("Result")) + " · " + last.display;
      update.disabled = !!error;
      return next;
    }
    field.oninput = check;
    check();
    field.select();
    field.onkeydown = (e) => {
      if (!e.isComposing && e.key === "Enter") update.click();
    };
    update.onclick = () => {
      const next = check();
      if (update.disabled) return;
      comparison.plans[i] = next;
      comparison.dirty.add(i);
      modal.close();
      draw();
    };
  }
  function action(id) {
    const [op, arg, k] = id.split("-"),
      i = Number(arg);
    if (op === "pair") {
      comparison.column = i;
      draw();
      return;
    }
    if (cardMode()) return;
    if (op === "back")
      confirmChange([0, 1, 2], () => {
        const prev = comparison.previous;
        comparison = prev?.comparison ?? null;
        card = prev?.card ?? false;
        previewChanges = prev?.previewChanges ?? null;
        window.scrollTo(0, 0);
        render();
      });
    if (op === "add") {
      comparison.plans.push(variant(2));
      comparison.column = 2;
      draw();
    }
    if (op === "remove")
      confirmChange([2], () => {
        comparison.plans.pop();
        if (comparison.base === 2) comparison.base = 0;
        comparison.column = comparison.base === 1 ? 0 : 1;
        comparison.dirty.delete(2);
        draw();
      });
    if (op === "edit") edit(i, Number(k));
    if (op === "save") savePlan(i);
  }
  return { session, begin, render: draw, action, confirmChange };
})();
