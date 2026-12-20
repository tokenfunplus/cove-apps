"use strict";
// Only send controls and view choices. The host supplies the saved expressions.
const Handoff = (() => {
  async function open() {
    if (!cove.supports?.("ui.openPanelWithDraft")) return cove.ui.openPanel();
    const draft = comparison
      ? {
          base: comparison.base ?? 0,
          column: comparison.column,
          goal: comparison.goal ?? "",
        }
      : {
          knobs: controls(CalcaMath.run(lines())).map((r) => r.name),
          values: changes,
        };
    return cove.ui.openPanelWithDraft(JSON.stringify(draft));
  }
  function read({ snapshot, text }) {
    const items = snapshot?.items;
    if (!Array.isArray(items) || !items.length || items.length > 3)
      throw Error();
    const plans = items.map((item) => {
      const data = Plans.snapshot(item);
      if (
        !data.title.trim() ||
        data.title.length > 45 ||
        /[\r\n\0]/.test(data.title)
      )
        throw Error();
      return {
        title: data.title,
        symbol: "sheet",
        lines: data.lines,
        knobs: data.knobs,
      };
    });
    const draft = text === undefined ? {} : JSON.parse(text);
    if (!draft || typeof draft !== "object" || Array.isArray(draft))
      throw Error();
    if (plans.length > 1) {
      const { base = 0, column = 1, goal = "" } = draft;
      if (
        ![base, column].every((i) => Number.isInteger(i) && plans[i]) ||
        base === column ||
        !["", "Low", "High"].includes(goal)
      )
        throw Error();
      return { plans, base, column, goal };
    }
    const [data] = plans;
    const original = [...data.lines];
    const rows = Plans.inspect(data).rows;
    const options = Plans.inputs(rows);
    const { knobs = data.knobs, values = {} } = draft;
    if (!values || typeof values !== "object" || Array.isArray(values))
      throw Error();
    if (
      !Array.isArray(knobs) ||
      knobs.length > 2 ||
      new Set(knobs).size !== knobs.length ||
      !knobs.every((n) => options.some((r) => r.name === n))
    )
      throw Error();
    data.knobs = knobs;
    for (const [key, ticks] of Object.entries(values)) {
      const row = options.find(
        (r) => String(r.i) === key && knobs.includes(r.name),
      );
      if (
        !row ||
        !Number.isFinite(ticks) ||
        ticks < 0 ||
        (row.control.min && !ticks) ||
        ticks > Math.max(row.control.max, 1000000 * row.control.scale) ||
        Math.abs(
          Math.round((ticks / row.control.scale) * 10000) / 10000 -
            ticks / row.control.scale,
        ) > 1e-9
      )
        throw Error();
      data.lines[row.i] =
        row.name + " = " + CalcaMath.literal(row.control, ticks);
    }
    if (!Plans.isSheet(data) || Plans.inspect(data).error) throw Error();
    return { plans, original, values };
  }
  function review(data, original, values) {
    const { last, rows } = Plans.inspect(data);
    const matching = (source) =>
      sheets.findIndex(
        (s) =>
          s.title === data.title &&
          JSON.stringify(s.lines) === JSON.stringify(source) &&
          JSON.stringify(
            controlsFor(Plans.inspect(s).rows, s.knobs).map((r) => r.name),
          ) === JSON.stringify(data.knobs),
      );
    const existing = matching(data.lines);
    const resume = Object.keys(values).length ? matching(original) : -1;
    const assumptions = Plans.inputs(rows)
      .filter((r) => data.knobs.includes(r.name))
      .map((r) => r.name + " " + r.display);
    popup(
      "From Chat",
      '<div class="incoming"><b>' +
        esc(data.title) +
        "</b><strong>" +
        esc(last.display) +
        "</strong><small>" +
        esc([last.name || t("Result"), ...assumptions].join(" · ")) +
        "</small><details><summary>" +
        t("Calculations") +
        "</summary><pre>" +
        esc(data.lines.join("\n")) +
        "</pre></details></div>" +
        (resume >= 0
          ? button("incoming-trial", "adjust", "Continue trial", "primary")
          : "") +
        (existing >= 0
          ? button(
              "incoming-existing",
              "arrow",
              "Open matching sheet",
              resume >= 0 ? "" : "primary",
            )
          : "") +
        button(
          "incoming-copy",
          "copy",
          "Save a copy and edit",
          existing >= 0 || resume >= 0 ? "" : "primary",
        ) +
        button("close", null, "Back to notebook"),
    );
    const go = (i, trial) => {
      const proceed = () => {
        if (i < 0) {
          if (sheets.length >= 20)
            return notice("Remove a sheet before adding another.");
          const name = data.title;
          for (let n = 2; sheets.some((s) => s.title === data.title); n++) {
            const suffix = t(" copy") + (n === 2 ? "" : " " + n);
            data.title = name.slice(0, 45 - suffix.length) + suffix;
          }
          if (!fits([...sheets, data], custom)) return notice("Notebook full.");
          sheets.unshift(data);
          i = 0;
        }
        comparison = null;
        card = false;
        previewChanges = null;
        select(i, trial);
      };
      if (comparison?.dirty.size) CompareUI.confirmChange([0, 1, 2], proceed);
      else proceed();
    };
    const resumeButton = $('[data-do="incoming-trial"]');
    if (resumeButton) resumeButton.onclick = () => go(resume, values);
    const match = $('[data-do="incoming-existing"]');
    if (match) match.onclick = () => go(existing);
    $('[data-do="incoming-copy"]').onclick = () => go(-1);
  }
  function listen() {
    let lastId,
      waiting = false;
    function receive(context) {
      const payload = context.handoff;
      if (context.surface !== "panel" || !payload || payload.id === lastId)
        return;
      if (modal.open) {
        if (waiting) return;
        waiting = true;
        modal.addEventListener(
          "close",
          () => {
            waiting = false;
            receive(cove.ui.getContext());
          },
          { once: true },
        );
        return;
      }
      lastId = payload.id;
      try {
        const { plans, base, column, goal, original, values } = read(payload);
        if (plans.length === 1) return review(plans[0], original, values);
        comparison = {
          ...CompareUI.session(plans),
          base,
          column,
          goal,
          fromChat: true,
          previous:
            comparison?.fromChat && !comparison.dirty.size
              ? comparison.previous
              : { comparison, card, previewChanges },
        };
        card = false;
        previewChanges = null;
        render();
        window.scrollTo(0, 0);
      } catch {
        notice("Check the saved calculation.");
      }
    }
    cove.ui.onContextChange(receive);
    receive(cove.ui.getContext());
  }
  return { open, listen, read };
})();
