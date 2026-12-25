import { allDays } from "./model.js";
import { t, dayName } from "./i18n.js";
import { html, icon } from "./ui.js";
import { saveMedicine, archiveMedicine } from "./store.js";

import { chooser } from "./art.js";

export function openEditor({
  med,
  data,
  lang,
  onSaved,
  trigger,
  archiveReason,
}) {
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
    ${field("name", "name", "text", med?.name, `maxlength="200" required autocomplete="off" placeholder="${tr("nameHelp")}"`)}
    <label class="field"><span>${tr("place")}</span><select name="location">${data.locations.map((l) => `<option value="${html(l.id)}" ${l.id === (med?.location ?? data.locations[0].id) ? "selected" : ""}>${html(l.name || tr("defaultPlace"))}</option>`).join("")}</select></label>

    ${field("stock", "stock", "number", med?.stock, 'min="0" max="2147483647" step="1" ' + (!med || med.stock !== null ? "required" : ""))}
${field("unit", "unit", "text", med?.unit, 'maxlength="32" list="units" ' + (!med || med.unit ? "required" : "") + ' placeholder="' + tr("unitHint") + '"')}<datalist id="units">${["unitBox", "unitBottle", "unitTablet", "unitTube", "unitPack"].map((k) => '<option value="' + tr(k) + '"></option>').join("")}</datalist>
${field("threshold", "threshold", "number", med ? med.threshold : "", 'min="0" max="2147483647" step="1"')}
    ${field("expiry", "expiry", "date", med?.expiry)}
${field("purpose", "purpose", "text", med?.purpose, 'maxlength="200"')}
</div>${chooser(false, med?.icon, lang)}
<label class="field"><span>${tr("notes")}</span><textarea name="notes" rows="2" maxlength="2000">${html(med?.notes)}</textarea></label>
<label class="schedule-toggle">
<input id="schedule-toggle" type="checkbox" ${scheduled ? "checked" : ""}>${tr("schedule")} · ${html(data.profile.name || tr("self"))}</label>
    <section id="schedule-fields" ${scheduled ? "" : "hidden"}>
      <label class="field"><span>${tr("dose")}</span><textarea name="dose" rows="2" maxlength="240" required placeholder="${tr("doseHelp")}">${html(med?.dose)}</textarea></label>
      <fieldset><legend>${tr("times")}</legend><div id="times">${(scheduled ? med.times : [""]).map(timeRow).join("")}</div><button type="button" id="add-time" class="minor">${icon("plus")}${tr("addTime")}</button></fieldset>
      <fieldset><legend>${tr("days")}</legend><div class="week">${allDays.map((d) => `<label><input type="checkbox" value="${d}" ${(scheduled ? med.days : allDays).includes(d) ? "checked" : ""}><span>${dayName(d, lang)}</span></label>`).join("")}</div></fieldset>
      <div class="form-grid"><div>${field("start", "start", "date", med?.start)}</div><div>${field("end", "end", "date", med?.end)}</div></div>
    </section>${
      med
        ? `<div class="archive-row"><label class="field"><span>${tr("reason")}</span><select name="reason">${["used_up", "discarded", "other"].map((k) => `<option value="${k}" ${k === archiveReason ? "selected" : ""}>${tr(k)}</option>`).join("")}</select></label><button type="button" data-remove class="danger">${tr("archive")}</button></div>
`
        : ""
    }
    </div><div class="dialog-foot"><div id="form-error" role="alert"></div><div><button type="button" data-cancel class="secondary">${tr("cancel")}</button><button type="button" data-save class="primary">${tr("save")}</button></div></div>`;
  const $ = (selector) => dialog.querySelector(selector);
  const fieldValue = (name) => $(`[name="${name}"]`).value.trim();
  let pending = false;
  let token = crypto.randomUUID();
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
  dialog.onsubmit = null;
  dialog.onkeydown = null;
  dialog.oninput = (e) => {
    token = crypto.randomUUID();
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
            title: tr("archiveTitle"),
            message: tr("archiveText"),
          })
        ).confirmed
      )
        return;
      const saved = remove
        ? await archiveMedicine(id, revision, fieldValue("reason"))
        : await saveMedicine(
            id,
            revision,
            {
              name: fieldValue("name"),
              location: fieldValue("location"),
              unit: fieldValue("unit"),
              threshold:
                fieldValue("threshold") === ""
                  ? null
                  : Number(fieldValue("threshold")),
              purpose: fieldValue("purpose"),
              notes: fieldValue("notes"),
              icon: $('[name="icon"]:checked').value,
              stock: fieldValue("stock") ? Number(fieldValue("stock")) : null,
              expiry: fieldValue("expiry"),
            },
            data.profile.id,
            {
              dose: enabled ? fieldValue("dose") : "",
              times: enabled ? times : [],
              days: enabled ? days : [],
              start: enabled ? fieldValue("start") : "",
              end: enabled ? fieldValue("end") : "",
            },
            token,
          );
      if (!saved) return fail("conflict");
      dialog.close();
      await onSaved(remove ? "archived" : "saved", id);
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
