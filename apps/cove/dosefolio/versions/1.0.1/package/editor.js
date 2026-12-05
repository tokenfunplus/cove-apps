import { allDays } from "./model.js";
import { t, dayName } from "./i18n.js";
import { html, icon } from "./ui.js";
import { saveMedicine, removeMedicine } from "./store.js";

export function openEditor({ med, lang, onSaved, trigger }) {
  const dialog = document.querySelector("#editor");
  const tr = (key) => t(key, lang);
  const id = med?.id ?? crypto.randomUUID();
  const revision = med?.rev ?? 0;
  const field = (key, name, type, value, attrs = "") =>
    `<label class="field"><span>${tr(key)}</span><input name="${name}" type="${type}" value="${html(value)}" ${attrs}></label>`;
  const timeRow = (value) =>
    `<div class="time-field"><input type="time" aria-label="${tr("times")}" value="${html(value)}" required><button class="circle" type="button" data-remove-time aria-label="${tr("removeTime")}">${icon("close")}</button></div>`;
  const scheduled = Boolean(med?.times.length);
  dialog.innerHTML = `<div class="dialog-head"><div><small>${tr("label")}</small><h2 id="editor-title">${tr(med ? "edit" : "add")}</h2></div><button type="button" class="circle" data-cancel aria-label="${tr("close")}">${icon("close")}</button></div>
    <div class="scroll-form"><div class="form-grid">
    ${field("name", "name", "text", med?.name, `maxlength="80" required autocomplete="off" placeholder="${tr("nameHelp")}"`)}
    ${field("place", "place", "text", med?.place, 'maxlength="80"')}
    ${field("stock", "stock", "number", med?.stock, 'min="0" max="999999" step="1"')}
    ${field("expiry", "expiry", "date", med?.expiry)}
    </div><label class="schedule-toggle"><input id="schedule-toggle" type="checkbox" ${scheduled ? "checked" : ""}>${tr("schedule")}</label>
    <section id="schedule-fields" ${scheduled ? "" : "hidden"}>
      <label class="field"><span>${tr("dose")}</span><textarea name="dose" rows="2" maxlength="240" required placeholder="${tr("doseHelp")}">${html(med?.dose)}</textarea></label>
      <fieldset><legend>${tr("times")}</legend><div id="times">${(scheduled ? med.times : [""]).map(timeRow).join("")}</div><button type="button" id="add-time" class="minor">${icon("plus")}${tr("addTime")}</button></fieldset>
      <fieldset><legend>${tr("days")}</legend><div class="week">${allDays.map((d) => `<label><input type="checkbox" value="${d}" ${(scheduled ? med.days : allDays).includes(d) ? "checked" : ""}><span>${dayName(d, lang)}</span></label>`).join("")}</div></fieldset>
      <div class="form-grid"><div>${field("start", "start", "date", med?.start)}</div><div>${field("end", "end", "date", med?.end)}</div></div>
    </section>${med ? `<button type="button" data-remove class="danger">${tr("remove")}</button>` : ""}
    </div><div class="dialog-foot"><div id="form-error" role="alert"></div><div><button type="button" data-cancel class="secondary">${tr("cancel")}</button><button type="button" data-save class="primary">${tr("save")}</button></div></div>`;
  const $ = (selector) => dialog.querySelector(selector);
  const fieldValue = (name) => $(`[name="${name}"]`).value.trim();
  let pending = false;
  dialog.oncancel = (e) => {
    if (pending) e.preventDefault();
  };
  dialog.onclose = () => {
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
  };
  function syncTimes() {
    const rows = [...dialog.querySelectorAll(".time-field")];
    rows.forEach(
      (row) => (row.querySelector("button").disabled = rows.length === 1),
    );
    $("#add-time").disabled = rows.length >= 6;
  }
  function fail(message, target) {
    $("#form-error").textContent = tr(message);
    if (target) {
      target.setAttribute("aria-invalid", "true");
      target.focus();
    }
  }
  dialog.oninput = (e) => {
    e.target.removeAttribute("aria-invalid");
    $("#form-error").textContent = "";
  };
  dialog.onchange = (e) => {
    if (e.target.id === "schedule-toggle") {
      $("#schedule-fields").hidden = !e.target.checked;
      if (e.target.checked) $('[name="dose"]').focus();
    }
  };
  async function commit(remove) {
    const enabled = $("#schedule-toggle").checked;
    const inputs = [...dialog.querySelectorAll("input, textarea")].filter(
      (el) => !el.closest("[hidden]"),
    );
    const bad = inputs.find(
      (el) => !el.checkValidity() || (el.required && !el.value.trim()),
    );
    const times = [...dialog.querySelectorAll(".time-field input")]
      .map((el) => el.value)
      .sort();
    const days = [...dialog.querySelectorAll(".week input:checked")].map(
      (el) => +el.value,
    );
    if (!remove) {
      if (bad) return fail("invalid", bad);
      if (enabled && (!days.length || new Set(times).size !== times.length))
        return fail(
          "invalidTimes",
          !days.length ? $(".week input") : $(".time-field input"),
        );
      if (
        enabled &&
        fieldValue("end") &&
        fieldValue("start") > fieldValue("end")
      )
        return fail("invalidRange", $('[name="end"]'));
    }
    pending = true;
    dialog.querySelector(".scroll-form").inert = true;
    dialog.querySelector(".dialog-head").inert = true;
    dialog.querySelector(".dialog-foot").inert = true;
    try {
      if (
        remove &&
        !(
          await cove.ui.confirm({
            title: tr("confirm"),
            message: tr("removePrompt"),
          })
        ).confirmed
      )
        return;
      const saved = remove
        ? await removeMedicine(id, revision)
        : await saveMedicine(id, revision, {
            name: fieldValue("name"),
            place: fieldValue("place"),
            stock: fieldValue("stock") ? Number(fieldValue("stock")) : null,
            expiry: fieldValue("expiry"),
            dose: enabled ? fieldValue("dose") : "",
            times: enabled ? times : [],
            days: enabled ? days : [],
            start: enabled ? fieldValue("start") : "",
            end: enabled ? fieldValue("end") : "",
          });
      if (!saved) return fail("conflict");
      dialog.close();
      await onSaved(remove ? "deleted" : "saved", id);
    } catch {
      fail("error");
    } finally {
      pending = false;
      for (const node of dialog.querySelectorAll("[inert]")) node.inert = false;
    }
  }
  dialog.onclick = (e) => {
    const button = e.target.closest("button");
    if (!button || pending) return;
    if (button.hasAttribute("data-cancel")) dialog.close();
    else if (button.id === "add-time") {
      $("#times").insertAdjacentHTML("beforeend", timeRow(""));
      syncTimes();
      $("#times").lastElementChild.querySelector("input").focus();
    } else if (button.hasAttribute("data-remove-time")) {
      const row = button.closest(".time-field"),
        next = row.nextElementSibling ?? row.previousElementSibling;
      row.remove();
      syncTimes();
      next?.querySelector("input").focus();
    } else if (button.hasAttribute("data-save")) void commit(false);
    else if (button.hasAttribute("data-remove")) void commit(true);
  };
  syncTimes();
  dialog.showModal();
  $('[name="name"]').focus();
}
