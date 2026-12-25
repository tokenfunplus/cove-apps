import { html, icon } from "./ui.js";
import { picture, chooser } from "./art.js";
import { t } from "./i18n.js";
import {
  saveProfile,
  removeProfile,
  selectProfile,
  saveLocation,
  deleteLocation,
  saveHousehold,
  addRestock,
  updateRestock,
} from "./store.js";

function command(action, id, label, style = "minor") {
  return `<button type="button" class="${style}" data-task="${action}" data-id="${html(id)}">${label}</button>`;
}
export function familyView(data, lang) {
  const tr = (k) => t(k, lang),
    owner = data.profile.id === "owner";
  return `<div class="family-grid"><section class="sheet collection"><div class="section-head"><div><small>${tr("localProfiles")}</small><h2>${html(data.household || tr("defaultFamily"))}</h2></div>${owner ? command("household", "", tr("renameHouse")) : ""}</div>
  <div class="people">${data.profiles
    .map((p) => {
      const current = p.id === data.profile.id;
      return `<article class="person ${current ? "active" : ""}">${picture(p.avatar, true)}<div class="person-name"><strong>${html(p.name || tr("self"))}</strong><small>${tr(p.id === "owner" ? "owner" : "member")}${current ? " · " + tr("current") : ""}</small></div><div class="row-actions">${current ? command("profile", p.id, tr("editProfile")) : command("switch", p.id, tr("useProfile"))}${owner && p.id !== "owner" ? command("removeProfile", p.id, tr("removeMember"), "subtle") : ""}</div></article>`;
    })
    .join("")}</div></section>
  <section class="sheet collection"><div class="section-head"><div><small>${tr("cabinet")}</small><h2>${tr("storeRoom")}</h2></div>${command("location", "", tr("addPlace"))}</div><div class="places">${data.locations
    .map((l) => {
      const count = data.medicines.filter((m) => m.location === l.id).length;
      return `<div class="item-row"><span class="tiny-icon">${icon("pin")}</span><div class="grow"><strong>${html(l.name || tr("defaultPlace"))}</strong><small>${count} ${tr(count === 1 ? "single" : "items")}</small></div>${command("location", l.id, tr("editPlace"))}</div>`;
    })
    .join("")}</div></section></div>`;
}
export function restockView(data, lang, expanded) {
  const tr = (k) => t(k, lang);
  const group = (done) =>
    data.restocks
      .filter((r) => r.done === done)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(
        (r) =>
          `<article class="shop-row">${picture(r.icon)}<div class="grow"><strong>${html(r.name)}</strong><small>${html([r.quantity, r.unit].filter((v) => v !== null && v !== "").join(" "))}</small>${r.note ? `<p>${html(r.note)}</p>` : ""}</div><div class="row-actions">${command("purchase", r.id, tr(done ? "reopen" : "markBought"))}${command("removeRestock", r.id, tr("removeItem"), "subtle")}</div></article>`,
      )
      .join("");
  const pending = group(0),
    completed = group(1);
  return `<section class="sheet collection"><div class="section-head"><div><small>${tr("restockTitle")}</small><h2>${tr("toBuy")}</h2></div><span class="total">${data.restocks.filter((r) => !r.done).length}</span></div>${pending || `<div class="empty-state">${icon("check")}<div><h3>${tr("emptyList")}</h3><p>${tr("emptyListText")}</p></div></div>`}
  <details class="completed-list" ${expanded ? "open" : ""}><summary>${tr("completeList")} <span>${data.restocks.filter((r) => r.done).length}</span></summary>${completed}</details><p class="fine">${tr("restockNote")}</p></section>`;
}
export function restockButton(data, med, lang) {
  const pending = data.restocks.some((r) => !r.done && r.medicine === med.id);
  return pending
    ? `<span class="on-list">${icon("check")}${t("inList", lang)}</span>`
    : command("restock", med.id, t("addRestock", lang));
}
function form({
  title,
  body,
  tr,
  save,
  error,
  trigger,
  onSaved,
  extra = "",
  focus,
}) {
  const dialog = document.querySelector("#editor");
  dialog.innerHTML = `<div class="dialog-head"><h2 id="editor-title">${tr(title)}</h2><button type="button" class="circle" data-cancel aria-label="${tr("close")}">${icon("close")}</button></div><form id="family-form" class="scroll-form">${body}${extra}</form><div class="dialog-foot"><div id="form-error" role="alert"></div><div><button type="button" class="secondary" data-cancel>${tr("cancel")}</button><button data-commit type="button" class="primary">${tr("saveShort")}</button></div></div>`;
  const form = dialog.querySelector("form"),
    msg = dialog.querySelector("#form-error");
  let pending = false;
  dialog.onclose = () => {
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
  };
  dialog.oncancel = (e) => {
    if (pending) e.preventDefault();
  };
  dialog.oninput = () => {
    msg.textContent = "";
  };
  dialog.onchange = null;
  async function commit(remove) {
    if (pending) return;
    if (!remove && !form.reportValidity()) return;
    pending = true;
    const values = Object.fromEntries(
      [...new FormData(form)].map(([k, v]) => [k, String(v).trim()]),
    );
    try {
      if (
        !remove &&
        [...form.querySelectorAll("[required]")].some((el) => !el.value.trim())
      ) {
        msg.textContent = tr("invalid");
        return;
      }
      const result = await save(values, remove);
      if (result === null) return;
      if (!result) {
        msg.textContent = tr(error || "conflict");
        return;
      }
      dialog.close();
      await onSaved(result, focus);
    } catch {
      msg.textContent = tr("error");
    } finally {
      pending = false;
    }
  }
  dialog.onclick = (e) => {
    if (pending) return;
    if (e.target.closest("[data-cancel]")) dialog.close();
    else if (e.target.closest("[data-commit]")) void commit(false);
    else if (e.target.closest("[data-delete]")) void commit(true);
  };
  dialog.onkeydown = (e) => {
    if (
      e.key === "Enter" &&
      !e.isComposing &&
      e.target.matches("input:not([type=radio])")
    ) {
      e.preventDefault();
      void commit(false);
    }
  };
  dialog.onsubmit = (e) => {
    e.preventDefault();
    void commit(false);
  };
  dialog.showModal();
  form.querySelector("input:not([type=radio])")?.focus();
}
const confirm = async (key) =>
  (await cove.ui.confirm({ title: key, message: key })).confirmed;
export async function householdTask({
  action,
  id,
  data,
  lang,
  trigger,
  onSaved,
}) {
  const tr = (k) => t(k, lang),
    uid = id || crypto.randomUUID();
  const field = (name, label, value = "", attrs = "") =>
    `<label class="field"><span>${tr(label)}</span><input name="${name}" value="${html(value)}" ${attrs}></label>`;
  const p = data.profiles.find((x) => x.id === id),
    l = data.locations.find((x) => x.id === id),
    m = data.medicines.find((x) => x.id === id),
    r = data.restocks.find((x) => x.id === id);
  const options = {
    tr,
    trigger,
    onSaved,
    focus: `[data-task="${action}"][data-id="${CSS.escape(id)}"]`,
  };
  if (action === "switch") {
    if (await selectProfile(id))
      await onSaved(
        "updated",
        `[data-task="profile"][data-id="${CSS.escape(id)}"]`,
      );
  } else if (action === "removeProfile") {
    if (await confirm(tr("removeMemberAsk")))
      await onSaved(
        (await removeProfile(id, p.rev)) ? "profileRemoved" : "conflict",
        '[data-task="profile"]',
      );
  } else if (action === "profile") {
    form({
      ...options,
      title: p ? "editProfile" : "addMember",
      body:
        field(
          "name",
          "profileName",
          p?.name || (p ? tr("self") : ""),
          'required maxlength="80"',
        ) + chooser(true, p?.avatar, lang),
      save: async (v) =>
        (await saveProfile(uid, p?.rev || 0, v.name, v.avatar)) &&
        "profileSaved",
      focus: p ? options.focus : `[data-task="switch"][data-id="${uid}"]`,
    });
  } else if (action === "household") {
    form({
      ...options,
      title: "renameHouse",
      body: field(
        "name",
        "houseName",
        data.household || tr("defaultFamily"),
        'required maxlength="120"',
      ),
      save: async (v) =>
        (await saveHousehold(v.name, data.household)) && "updated",
    });
  } else if (action === "location") {
    form({
      ...options,
      title: l ? "editPlace" : "addPlace",
      body: field(
        "name",
        "placeName",
        l ? l.name || tr("defaultPlace") : "",
        'required maxlength="100"',
      ),
      extra: l
        ? `<button type="button" data-delete class="danger">${tr("removePlace")}</button>`
        : "",
      error: "placeError",
      save: async (v, remove) => {
        if (remove) {
          if (!(await confirm(tr("removePlaceAsk")))) return null;
          return (await deleteLocation(id, l.name)) && "removed";
        }
        if (
          data.locations.some(
            (other) =>
              other.id !== uid &&
              (other.name || tr("defaultPlace")).toLocaleLowerCase() ===
                v.name.toLocaleLowerCase(),
          )
        )
          return false;
        return (
          (await saveLocation(uid, l ? l.name : null, v.name)) && "updated"
        );
      },
    });
  } else if (action === "restock") {
    const key = crypto.randomUUID();
    form({
      ...options,
      title: m ? "addRestock" : "manual",
      body:
        field(
          "name",
          "buyName",
          m?.name,
          'required maxlength="200" ' + (m ? "readonly" : ""),
        ) +
        `<div class="form-grid">${field("quantity", "qty", "", "type=number min=1 max=2147483647 step=1")}${field("unit", "unit", m?.unit, 'maxlength="32"')}</div><label class="field"><span>${tr("listNote")}</span><textarea name="note" maxlength="500" rows="3"></textarea></label>`,
      save: async (v) =>
        (await addRestock(key, m, {
          ...v,
          quantity: v.quantity ? Number(v.quantity) : null,
          icon: m?.icon || "box",
        })) && "savedEntry",
      error: "listConflict",
    });
  } else if (action === "purchase" || action === "removeRestock") {
    const remove = action === "removeRestock";
    if (remove && !(await confirm(tr("removeItemAsk")))) return;
    await onSaved(
      (await updateRestock(id, r.done, remove))
        ? remove
          ? "removed"
          : r.done
            ? "reopened"
            : "purchased"
        : "listConflict",
      r.done || remove
        ? '[data-task="restock"][data-id=""]'
        : ".completed-list summary",
    );
  }
}
