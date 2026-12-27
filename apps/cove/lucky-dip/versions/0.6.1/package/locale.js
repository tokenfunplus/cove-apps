// Shared by the full machine and the read-only ticket. Inline cards never write preferences.
(() => {
  "use strict";
  const ids = ["en", "zh-CN", "ja", "ko"];
  const names = ["English", "简体中文", "日本語", "한국어"];
  const normalize = (id) => ({ "en-US": "en", "ja-JP": "ja", "ko-KR": "ko", zh: "zh-CN" })[id] || id;
  let active = 0;
  const t = (...values) => values[active];
  const choose = (id) => {
    active = Math.max(0, ids.indexOf(normalize(id)));
    if (typeof document === "undefined") return;
    document.documentElement.lang = ids[active];
    const key = document.getElementById("language");
    key.lang = ids[active];
    key.textContent = names[active];
    key.title = t("Change language", "切换语言", "言語を変更", "언어 변경");
    key.setAttribute("aria-label", key.title + " · " + names[active]);
    key.setAttribute("aria-haspopup", "dialog");
  };
  function bind(commit, enabled = () => true) {
    const key = document.getElementById("language");
    const dialog = document.createElement("dialog");
    dialog.id = "languages";
    dialog.setAttribute("aria-labelledby", "language-title");
    const title = document.createElement("h2");
    title.id = "language-title";
    const options = document.createElement("div");
    options.className = "locale-grid";
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "locale-dismiss";
    cancel.onclick = () => dialog.close();
    const rows = ids.map((id, i) => {
      const row = document.createElement("button");
      row.type = "button";
      row.lang = id;
      row.dataset.language = id;
      row.textContent = names[i];
      row.onclick = async () => {
        dialog.close();
        if (i !== active) await commit(id);
        if (!document.querySelector("dialog[open]")) key.focus({ preventScroll: true });
      };
      return row;
    });
    options.append(...rows);
    dialog.append(title, options, cancel);
    document.body.append(dialog);
    key.setAttribute("aria-controls", dialog.id);
    key.setAttribute("aria-expanded", "false");
    key.onclick = () => {
      if (dialog.open || !enabled()) return;
      key.setAttribute("aria-expanded", "true");
      title.textContent = t("Language", "界面语言", "言語", "언어");
      cancel.textContent = t("Cancel", "取消", "キャンセル", "취소");
      rows.forEach((row, i) => row.setAttribute("aria-pressed", String(i === active)));
      dialog.showModal();
      rows[active].focus();
    };
    dialog.onclose = () => {
      key.setAttribute("aria-expanded", "false");
      if (!document.querySelector("dialog[open]")) key.focus({ preventScroll: true });
    };
    dialog.onclick = (event) => {
      if (event.target !== dialog) return;
      const b = dialog.getBoundingClientRect();
      if (
        event.clientX < b.left ||
        event.clientX > b.right ||
        event.clientY < b.top ||
        event.clientY > b.bottom
      )
        dialog.close();
    };
    dialog.onkeydown = (event) => {
      event.stopPropagation();
      const controls = [...rows, cancel];
      const at = controls.indexOf(document.activeElement);
      const k = event.key;
      if (k === "Tab") {
        event.preventDefault();
        controls[(at + (event.shiftKey ? -1 : 1) + controls.length) % controls.length].focus();
        return;
      }
      const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 2, ArrowUp: -2 }[k];
      if (step || k === "Home" || k === "End") {
        event.preventDefault();
        rows[k === "Home" ? 0 : k === "End" ? 3 : (at + step + 4) % 4].focus();
      }
    };
  }
  globalThis.DipLocale = {
    t,
    choose,
    bind,
    get locale() {
      return ids[active];
    },
  };
})();
