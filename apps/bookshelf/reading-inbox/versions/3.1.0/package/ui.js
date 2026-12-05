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
  const owner = Array.from(document.querySelectorAll("dialog[open]")).at(-1) || document.body;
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
    const editor = button.id === "save" ? button.closest("dialog") : null;
    if (editor) editor.inert = true;
    try {
      await action();
    } catch (e) {
      notify(e.message || String(e), true);
    } finally {
      if (editor) editor.inert = false;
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
export function modal(id, focusId) {
  const d = $(id);
  d.showModal();
  $(focusId)?.focus();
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
  for (const n of document.querySelectorAll("[data-close]"))
    bind(n, () => n.closest("dialog").close());
  for (const d of document.querySelectorAll("dialog"))
    d.addEventListener("click", (e) => {
      if (e.target !== d) return;
      const b = d.getBoundingClientRect();
      if (
        e.clientX < b.left ||
        e.clientX > b.right ||
        e.clientY < b.top ||
        e.clientY > b.bottom
      )
        d.close();
    });
}
