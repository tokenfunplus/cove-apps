const languages = {
  en: { name: "English", tag: "en", badge: "EN" },
  zh: { name: "简体中文", tag: "zh-CN", badge: "中文" },
  es: { name: "Español", tag: "es", badge: "ES" },
  fr: { name: "Français", tag: "fr", badge: "FR" },
  ja: { name: "日本語", tag: "ja", badge: "日本語" },
};
const Language = {
  value: "en",
  text(code, en, zh) {
    if (code === "zh") return zh;
    return rowmarkMessages[code]?.[en] ?? en;
  },
  set(code) {
    this.value = Object.hasOwn(languages, code) ? code : "en";
    document.documentElement.lang = languages[this.value].tag;
    document.title =
      L("Rowmark", "归列") + " · " + L("Signup roster", "报名核对表");
  },
};
function L(en, zh) {
  return Language.text(Language.value, en, zh);
}
function counts(en, zh, values) {
  return L(en, zh).replace(/\{(\w+)\}/g, (_, key) => String(values[key]));
}
function langButton() {
  const lang = languages[Language.value];
  const label = L("Language", "语言") + " · " + lang.name;
  return (
    '<button type="button" class="lang-btn" data-language-picker aria-haspopup="menu" aria-expanded="false" aria-label="' +
    label +
    '"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg><span>' +
    lang.badge +
    '</span><span class="lang-chevron" aria-hidden="true"></span></button>'
  );
}
function bindLanguageMenu(onSelect) {
  let menu;
  const trigger = () => document.querySelector("[data-language-picker]");
  function close(focus) {
    if (!menu) return;
    menu.remove();
    menu = null;
    trigger()?.setAttribute("aria-expanded", "false");
    trigger()?.removeAttribute("aria-controls");
    if (focus) trigger()?.focus({ preventScroll: true });
  }
  function position() {
    const button = trigger();
    if (!menu || !button) return close(false);
    const b = button.getBoundingClientRect(),
      gap = 5,
      pad = 6;
    const below = innerHeight - b.bottom - gap - pad,
      above = b.top - gap - pad;
    const up = below < menu.scrollHeight && above > below;
    menu.style.maxHeight = Math.max(32, up ? above : below) + "px";
    menu.style.left =
      Math.max(
        pad,
        Math.min(
          innerWidth - menu.offsetWidth - pad,
          b.right - menu.offsetWidth,
        ),
      ) + "px";
    menu.style.top =
      (up ? Math.max(pad, b.top - gap - menu.offsetHeight) : b.bottom + gap) +
      "px";
  }
  function open() {
    if (menu) return;
    menu = document.createElement("div");
    menu.id = "rowmark-language-menu";
    menu.className = "language-menu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", L("Language", "语言"));
    for (const [code, lang] of Object.entries(languages)) {
      const item = document.createElement("button");
      item.type = "button";
      item.tabIndex = -1;
      item.lang = lang.tag;
      item.dataset.locale = code;
      item.setAttribute("role", "menuitemradio");
      item.setAttribute("aria-checked", String(code === Language.value));
      item.textContent = lang.name;
      menu.append(item);
    }
    document.body.append(menu);
    trigger().setAttribute("aria-controls", menu.id);
    trigger().setAttribute("aria-expanded", "true");
    position();
    menu.querySelector('[aria-checked="true"]').focus();
  }
  document.addEventListener("click", async (e) => {
    const item = e.target.closest("[data-locale]");
    if (menu && item && menu.contains(item)) {
      const code = item.dataset.locale;
      close(true);
      if (code !== Language.value) await onSelect(code);
      trigger()?.focus({ preventScroll: true });
      return;
    }
    if (e.target.closest("[data-language-picker]")) {
      if (menu) close(true);
      else open();
      return;
    }
    if (menu && !menu.contains(e.target)) close(false);
  });
  document.addEventListener("keydown", (e) => {
    if (!menu) {
      if (
        (e.key === "ArrowDown" || e.key === "ArrowUp") &&
        e.target.closest("[data-language-picker]")
      ) {
        e.preventDefault();
        open();
      }
      return;
    }
    const items = Array.from(menu.children),
      index = items.indexOf(document.activeElement);
    if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") e.preventDefault();
      close(true);
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const next =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? items.length - 1
          : (index + (e.key === "ArrowDown" ? 1 : -1) + items.length) %
            items.length;
    items[next].focus();
  });
  window.addEventListener("resize", position);
  document.addEventListener(
    "scroll",
    (e) => {
      if (menu && !menu.contains(e.target)) position();
    },
    true,
  );
}
