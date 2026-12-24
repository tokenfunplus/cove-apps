"use strict";
const bayLanguages = {
  en: "English",
  "zh-Hans": "简体中文",
  ko: "한국어",
  ja: "日本語",
};
const bayWords = new Map();
function registerBayWords(entries) {
  for (const [key, values] of Object.entries(entries))
    bayWords.set(key, values);
}
function systemLanguage(value) {
  const tag = String(value).toLowerCase().split(/[-_]/)[0];
  return tag === "zh" ? "zh-Hans" : tag === "ko" || tag === "ja" ? tag : "en";
}
let bayLanguage = systemLanguage(globalThis.navigator?.language);
function tr(key, ...args) {
  const lang = { "zh-Hans": 0, ko: 1, ja: 2 }[bayLanguage];
  const template = bayWords.get(key)?.[lang] ?? key;
  return args.length
    ? template.replace(/\{(\d+)\}/g, (_, i) => String(args[i]))
    : template;
}
function setBayLanguage(lang) {
  if (!Object.hasOwn(bayLanguages, lang)) return;
  bayLanguage = lang;
  document.documentElement.lang = lang;
  if (typeof refreshBayStatus === "function") refreshBayStatus();
  const dismiss = document.querySelector("#incoming button:last-child");
  if (dismiss) dismiss.setAttribute("aria-label", tr("Dismiss"));
  const preview = document.querySelector("#preview-note span");
  if (preview) {
    preview.textContent = tr("Offline preview · Reload to reset");
    document.querySelector("#appearance").textContent = tr(
      document.documentElement.dataset.coveTheme === "dark"
        ? "Light mode"
        : "Dark mode",
    );
  }
}
async function restoreLanguage() {
  const saved = await readDraft("language");
  setBayLanguage(Object.hasOwn(bayLanguages, saved) ? saved : bayLanguage);
}
function languageMenu() {
  return `<label class="bayLang" title="${tr("Language")}"><svg viewBox="0 0 24 24" aria-hidden="true" class="ic">
 <circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.35" ry="9.5"/><path d="M3 9h18M3 15h18"/></svg>
 <span>${bayLanguages[bayLanguage]}</span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
 <select aria-label="${tr("Language")}">${Object.entries(bayLanguages)
   .map(
     ([tag, text]) =>
       `<option lang="${tag}" value="${tag}" ${tag === bayLanguage ? "selected" : ""}>${text}</option>`,
   )
   .join("")}</select></label>`;
}
function bindLanguage(container, repaint, save = true) {
  const menu = container.querySelector(".bayLang select");
  menu.onchange = guard(async () => {
    const lang = menu.value;
    setBayLanguage(lang);
    repaint();
    container.querySelector(".bayLang select")?.focus({ preventScroll: true });
    if (save && writable()) await saveDraft("language", lang);
  });
}
