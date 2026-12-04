const Language = {
  value: "en",
  set(value) {
    this.value = value === "zh" ? "zh" : "en";
    document.documentElement.lang = this.value === "zh" ? "zh-CN" : "en";
    document.title =
      this.value === "zh" ? "归列 · 报名核对表" : "Rowmark · Signup roster";
  },
};
function L(en, zh) {
  return Language.value === "zh" ? zh : en;
}
function langButton() {
  return (
    '<button type="button" class="lang-btn" data-action="language" lang="' +
    L("zh-CN", "en") +
    '" aria-label="' +
    L("Switch to Chinese", "Switch to English") +
    '" title="' +
    L("Switch to Chinese", "Switch to English") +
    '">' +
    L("中文", "EN") +
    "</button>"
  );
}
