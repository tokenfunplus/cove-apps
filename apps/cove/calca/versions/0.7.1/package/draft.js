"use strict";
// A prompt and its response live only in this dialog until the user accepts the sheet.
const DraftUI = (() => {
  let pending = null;
  const busy = () => Boolean(pending);
  function stop() {
    if (!busy()) return;
    pending = null;
    Promise.resolve()
      .then(() => cove.ai.cancel())
      .catch(() => {});
  }
  function close() {
    stop();
    modal.close();
    modal.classList.remove("draft");
    modal.replaceChildren();
  }
  function open() {
    if (cardMode() || comparison) return;
    if (sheets.length >= 20) {
      modal.close();
      return notice("Remove a sheet before adding another.");
    }
    const live =
      typeof cove.ai?.generate === "function" &&
      (cove.supports?.("ai.generate") ?? true);
    popup(
      t("Draft with AI"),
      '<div class="prompt-step"><label for="description">' +
        t("What would you like to calculate?") +
        "</label>" +
        '<textarea id="description" maxlength="2000" rows="5" placeholder="' +
        t("Describe the amounts, assumptions and result you need.") +
        '"></textarea>' +
        '<div class="draft-note">' +
        (live
          ? t(
              "Cove will send this description and formula instructions to your selected model. Your sheets stay private.",
            )
          : t(
              "AI requires a model in Cove. Explore the built-in example without sending any data.",
            )) +
        "</div>" +
        '<div class="draft-alert" role="status"></div>' +
        '<div class="draft-actions">' +
        button("example", "mountain", "Try example") +
        (live ? button("generate", "spark", "Generate", "primary") : "") +
        '</div></div><div class="review-step" hidden></div>',
    );
    modal.classList.add("draft");
    const input = $("#description");
    const example = modal.querySelector('[data-do="example"]');
    example.onclick = () => review(Plans.sample, true);
    if (!live) {
      input.value = Plans.request;
      input.readOnly = true;
    }
    if (live) {
      const run = modal.querySelector('[data-do="generate"]');
      input.oninput = () => (run.disabled = !input.value.trim() || busy());
      input.oninput();
      run.onclick = async () => {
        if (busy() || !input.value.trim()) return;
        const token = (pending = {});
        const alert = $(".draft-alert");
        alert.innerHTML =
          "<span>" +
          t("Preparing your draft…") +
          "</span>" +
          button("cancel-ai", null, "Cancel");
        example.disabled = input.disabled = run.disabled = true;
        const finish = () => {
          pending = null;
          example.disabled = input.disabled = run.disabled = false;
          alert.textContent = "";
        };
        alert.querySelector("button").onclick = () => {
          stop();
          finish();
          alert.textContent = t(
            "Generation canceled. You can edit your request and retry.",
          );
        };
        let response;
        try {
          response = await cove.ai.generate(Plans.prompt(input.value.trim()));
        } catch (e) {
          if (pending !== token) return;
          finish();
          alert.textContent = /cancel|denied|declined/i.test(e.message)
            ? t(
                "The request was canceled or access was denied. Check AI access in Cove or try the example.",
              )
            : t(
                "Could not generate a draft. Check your model and AI permission in Cove, then retry.",
              );
          return;
        }
        if (pending !== token) return;
        finish();
        try {
          review(Plans.draft(response), false);
        } catch (e) {
          alert.textContent = t(e.message);
        }
      };
    }
    input.focus();
  }
  function assist() {
    if (cardMode() || comparison) return;
    const data = { title: title(), lines: [...lines()] };
    const { error, last, rows } = Plans.inspect(data);
    if (error) {
      modal.close();
      return notice(error);
    }
    const live =
      typeof cove.ai?.generate === "function" &&
      (cove.supports?.("ai.generate") ?? true);
    const preview = rows
      .map((r) => data.lines[r.i] + (r.display ? "  →  " + r.display : ""))
      .join("\n");
    popup(
      "Ask AI",
      '<div class="prompt-step"><div class="types">' +
        button("ai-edit", "pen", "Edit sheet", "selected") +
        button("ai-explain", "help", "Explain result") +
        "</div>" +
        '<p class="draft-note">' +
        t(
          "Review the title, formulas and results below. Only this sheet and your request go to the selected model after confirmation.",
        ) +
        "</p>" +
        '<pre class="share-review">' +
        esc(data.title + "\n" + preview) +
        "</pre>" +
        '<label for="description">' +
        t("Request") +
        '</label><textarea id="description" rows="3" maxlength="1400"></textarea>' +
        '<div class="draft-alert" role="status"></div><div class="draft-actions">' +
        button("close-ai", null, "Cancel") +
        button(
          "ask",
          "spark",
          live ? "Send to model" : "Try example",
          "primary",
        ) +
        "</div>" +
        (!live
          ? '<p class="draft-note">' +
            t("Offline example. No data is sent.") +
            "</p>"
          : "") +
        '</div><div class="review-step" hidden></div>',
    );
    modal.classList.add("draft");
    const input = $("#description"),
      alert = $(".draft-alert");
    const control = (id) => modal.querySelector('[data-do="' + id + '"]');
    const submit = control("ask"),
      edit = control("ai-edit"),
      explain = control("ai-explain");
    let mode = "edit";
    function switchMode(next) {
      mode = next;
      edit.classList.toggle("selected", mode === "edit");
      explain.classList.toggle("selected", mode !== "edit");
      input.placeholder = t(
        mode === "edit"
          ? "Describe the changes to make."
          : "What affects the final result?",
      );
      if (!live)
        input.value = t(
          mode === "edit"
            ? "Try increasing the first adjustable value."
            : "Show the final calculation.",
        );
      input.oninput();
      input.focus();
    }
    input.readOnly = !live;
    input.oninput = () => {
      submit.disabled = busy() || (mode === "edit" && !input.value.trim());
    };
    edit.onclick = () => switchMode("edit");
    explain.onclick = () => switchMode("explain");
    control("close-ai").onclick = close;
    switchMode("edit");
    submit.onclick = async () => {
      if (busy() || submit.disabled) return;
      const token = (pending = {});
      edit.disabled =
        explain.disabled =
        input.disabled =
        submit.disabled =
          true;
      alert.textContent = t("Preparing your draft…");
      const done = () => {
        pending = null;
        edit.disabled = explain.disabled = input.disabled = false;
        alert.textContent = "";
        input.oninput();
      };
      try {
        let response;
        if (live)
          response = await cove.ai.generate(
            Plans.assistPrompt(data, input.value.trim(), mode, language),
          );
        else if (mode === "edit") {
          const r = available(rows).find(
            (r) => r.control.max > r.control.ticks,
          );
          if (!r) {
            done();
            alert.textContent = t("No adjustable value");
            return;
          }
          response = JSON.stringify({
            ...data,
            lines: withValues(rows, { [r.i]: r.control.ticks + 1 }),
          });
        } else response = data.lines[last.i] + " → " + last.display;
        if (token !== pending) return;
        done();
        if (mode === "edit") review(Plans.draft(response), false, data);
        else {
          if (
            typeof response !== "string" ||
            !response.trim() ||
            response.length > 24000
          )
            throw Error();
          $(".prompt-step").hidden = true;
          const area = $(".review-step");
          area.hidden = false;
          area.innerHTML =
            '<div class="answer" tabindex="0"></div>' +
            button("ask-again", "back", "Back");
          area.querySelector(".answer").textContent = response;
          control("ask-again").onclick = () => {
            area.hidden = true;
            $(".prompt-step").hidden = false;
            input.focus();
          };
          area.querySelector(".answer").focus();
        }
      } catch (e) {
        if (pending && pending !== token) return;
        if (!modal.open || !input.isConnected) return;
        if (pending === token) done();
        alert.textContent = t(
          "No changes made. Check the request and model access, then retry.",
        );
      }
    };
  }
  function review(data, example, original = null) {
    $(".prompt-step").hidden = true;
    $(".modalhead h2").textContent = original
      ? t("Review changes")
      : example
        ? t("Review example")
        : t("Review draft");
    const area = $(".review-step");
    area.hidden = false;
    area.innerHTML =
      '<p class="draft-note">' +
      (example ? t("Built-in example · No model used. ") : "") +
      t(
        "Check the inputs and assumptions. Calca calculates every result locally.",
      ) +
      "</p>" +
      '<details class="source-text"><summary>' +
      t("Original description") +
      "</summary><p></p></details>" +
      (original ? '<div id="edits"></div>' : "") +
      (original
        ? '<details class="formula-edit"><summary>' +
          t("Edit formulas") +
          "</summary>"
        : "") +
      '<label for="draft-title">' +
      t("Sheet name") +
      '</label><input id="draft-title" maxlength="45">' +
      '<label for="draft-lines">' +
      t("Editable calculations") +
      '</label><textarea id="draft-lines" spellcheck="false" rows="12"></textarea>' +
      (original ? "</details>" : "") +
      '<div id="draft-result" role="status"></div><div class="draft-actions">' +
      button("revise", "back", "Back") +
      button(
        "accept",
        "tick",
        original ? "Apply to sheet" : "Create sheet",
        "primary",
      ) +
      "</div>";
    $(".source-text p").textContent = example
      ? Plans.request
      : $("#description").value;
    const titleField = $("#draft-title"),
      editor = $("#draft-lines"),
      accept = area.querySelector('[data-do="accept"]');
    titleField.value = data.title;
    editor.value = data.lines.join("\n");
    function recalc() {
      const edited = {
        title: titleField.value.trim(),
        lines: editor.value.split("\n"),
      };
      let issue = !edited.title
        ? "Enter a sheet name."
        : !Plans.isSheet(edited)
          ? "Use up to 60 lines and 160 characters per line."
          : "";
      const check = issue ? null : Plans.inspect(edited);
      issue = issue || check.error;
      if (original) {
        const before = [original.title, ...original.lines],
          after = [edited.title, ...edited.lines];
        let changes = "";
        for (let i = 0; i < Math.max(before.length, after.length); i++) {
          if (before[i] === after[i]) continue;
          changes +=
            "<div><small>" +
            t(i ? "Line " : "Sheet title") +
            (i || "") +
            "</small>" +
            (i < before.length ? "<del>" + esc(before[i]) + "</del>" : "") +
            (i < after.length ? "<ins>" + esc(after[i]) + "</ins>" : "") +
            "</div>";
        }
        $("#edits").innerHTML = changes || t("No changes");
        if (!changes) issue = issue || "No changes";
        if (
          !issue &&
          !fits(
            sheets.map((s, i) => (i === active ? { ...s, ...edited } : s)),
            custom,
          )
        )
          issue = "Notebook full.";
      }
      const display = $("#draft-result");
      accept.disabled = !!issue;
      display.classList.toggle("problem", !!issue);
      if (issue) {
        display.textContent = t(issue);
        return null;
      }
      display.innerHTML =
        "<span>" +
        esc(check.last.name || t("Result")) +
        "</span><strong>" +
        (original ? esc(Plans.inspect(original).last.display) + " → " : "") +
        esc(check.last.display) +
        "</strong>";
      return edited;
    }
    titleField.oninput = editor.oninput = recalc;
    if (!recalc() && original) area.querySelector(".formula-edit").open = true;
    modal.scrollTop = 0;
    area.querySelector('[data-do="revise"]').onclick = () => {
      area.hidden = true;
      $(".prompt-step").hidden = false;
      $(".modalhead h2").textContent = t(original ? "Ask AI" : "Draft with AI");
      $("#description").dispatchEvent(new Event("input"));
      $("#description").focus();
    };
    accept.onclick = () => {
      const edited = recalc();
      if (!edited) return;
      close();
      if (original) {
        beforeEdit();
        Object.assign(sheet(), edited);
        changes = {};
        render();
        save();
        notice("Values applied. Undo to restore the original.");
      } else create(false, null, [edited.title, "spark", edited.lines]);
    };
  }
  modal.addEventListener("cancel", (e) => {
    if (modal.classList.contains("draft")) {
      e.preventDefault();
      close();
    }
  });
  return { open, close, assist };
})();
