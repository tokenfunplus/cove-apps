export const $ = (id) => document.getElementById(id);
export const el = (tag, text, cls) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (cls) n.className = cls;
  return n;
};
export const t = (en, zh) =>
  document.documentElement.lang === "zh-CN" ? zh : en;
export function applyLanguage(lang) {
  document.documentElement.lang = lang === "zh-CN" ? lang : "en";
  for (const n of document.querySelectorAll("[data-zh]")) {
    n.dataset.en ??= n.textContent;
    n.textContent = t(n.dataset.en, n.dataset.zh);
  }
  $("language").textContent = t("简中", "EN");
  $("language").setAttribute(
    "aria-label",
    t("Switch to Simplified Chinese", "切换为英文"),
  );
}
export function notify(message, error = false) {
  const n = $("status");
  const owner = sheets.at(-1)?.sheet || document.body;
  if (n.parentElement !== owner) owner.append(n);
  n.textContent = message;
  n.classList.toggle("error", error);
  clearTimeout(notify.timer);
  notify.timer = setTimeout(
    () => {
      n.textContent = "";
    },
    error ? 12000 : 5500,
  );
}
export function bind(button, action) {
  button.type = "button";
  button.addEventListener("click", async () => {
    if (button.dataset.pending) return;
    button.dataset.pending = "true";
    const editor = button.id === "save" ? button.closest(".sheet") : null;
    if (button.closest('[aria-busy="true"]')) {
      delete button.dataset.pending;
      return;
    }
    if (editor) editor.setAttribute("aria-busy", "true");
    try {
      await action();
    } catch (e) {
      notify(e.message || String(e), true);
    } finally {
      if (editor) editor.removeAttribute("aria-busy");
      delete button.dataset.pending;
    }
  });
  return button;
}
export function button(text, action, cls) {
  return bind(el("button", text, cls), action);
}
export function selectButtons(group, value) {
  for (const n of group.querySelectorAll("button[data-value]"))
    n.setAttribute("aria-pressed", String(n.dataset.value === value));
}
const sheets = [];
export function isOpen(id) {
  return !$(id).parentElement.hidden;
}
export function modal(id, focusId) {
  const sheet = $(id);
  if (!isOpen(id)) {
    const previous = sheets.at(-1)?.sheet || document.querySelector("main");
    const opener = document.activeElement;
    previous.inert = true;
    sheet.parentElement.hidden = false;
    sheets.push({ sheet, previous, opener });
  }
  sheet.scrollTop = 0;
  $(focusId)?.focus();
}
export function closeSheet() {
  const layer = sheets.pop();
  if (!layer) return;
  layer.sheet.parentElement.hidden = true;
  layer.previous.inert = false;
  const opener = layer.opener;
  const replacement = opener?.dataset.record && document.querySelector('[data-record="' + opener.dataset.record + '"]');
  (opener?.isConnected ? opener : replacement || $("new")).focus({ preventScroll: true });
}
export function closeSheets() {
  while (sheets.length) closeSheet();
}
export const prefStep = [
  {
    sql: "CREATE TABLE preferences(name TEXT PRIMARY KEY,value TEXT NOT NULL)",
  },
];
export async function initLanguage(draw) {
  const rows = await cove.sql.query(
    "SELECT value FROM preferences WHERE name='language'",
  );
  applyLanguage(rows[0]?.value);
  bind($("language"), async () => {
    const lang = t("zh-CN", "en");
    await cove.sql.execute(
      "INSERT OR REPLACE INTO preferences(name,value) VALUES('language',?)",
      [lang],
    );
    applyLanguage(lang);
    await draw();
  });
}
export function fitSelection(records) {
  const items = [];
  const bytes = new TextEncoder();
  for (const item of records) {
    if (
      bytes.encode(JSON.stringify({ items: [...items, item] })).length > 60000
    )
      break;
    items.push(item);
  }
  return { items };
}
export function wireDialogs() {
  const dismiss = () => {
    if (!sheets.at(-1)?.sheet.hasAttribute("aria-busy")) closeSheet();
  };
  for (const button of document.querySelectorAll("[data-close]")) bind(button, dismiss);
  for (const layer of document.querySelectorAll(".sheet-layer")) {
    layer.addEventListener("click", event => { if (event.target === layer) dismiss(); });
  }
  document.addEventListener("keydown", event => {
    const sheet = sheets.at(-1)?.sheet;
    if (!sheet) return;
    if (event.key === "Escape") {
      event.preventDefault();
      dismiss();
      return;
    }
    if (event.key !== "Tab") return;
    const controls = [...sheet.querySelectorAll("button:enabled, input:enabled, textarea:enabled, [tabindex='0']")]
      .filter(node => node.getClientRects().length);
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  });
}
