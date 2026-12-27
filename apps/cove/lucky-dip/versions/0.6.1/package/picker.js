(() => {
  "use strict";
  // Keep the value and form label on the bound select. Dispatch changes only
  // after the user confirms a row on this machine's own LCD picker.
  const modal = document.createElement("dialog");
  modal.id = "selector";
  modal.setAttribute("aria-labelledby", "selectorHeading");
  const heading = document.createElement("h2");
  heading.id = "selectorHeading";
  const list = document.createElement("div");
  list.setAttribute("role", "listbox");
  list.id = "selectorChoices";
  list.setAttribute("aria-labelledby", heading.id);
  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.id = "selectorCancel";
  modal.append(heading, list, cancel);
  document.body.append(modal);
  let current;
  function finish(index) {
    const input = current;
    if (!input) return;
    current = null;
    input.setAttribute("aria-expanded", "false");
    modal.close();
    if (!input.isConnected) return;
    input.focus({ preventScroll: true });
    if (index == null || index === input.selectedIndex || input.disabled) return;
    input.selectedIndex = index;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }
  cancel.onclick = () => finish();
  modal.oncancel = (event) => {
    event.preventDefault();
    event.stopPropagation();
    finish();
  };
  modal.onclick = (event) => {
    if (event.target !== modal) return;
    const { left, right, top, bottom } = modal.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom)
      finish();
  };
  function mark(item) {
    if (!item) return;
    for (const child of list.children) child.tabIndex = child === item ? 0 : -1;
    item.focus({ preventScroll: true });
    item.scrollIntoView({ block: "nearest" });
  }
  modal.onkeydown = (event) => {
    event.stopPropagation();
    const active = document.activeElement;
    const items = [...list.querySelectorAll("button:enabled")];
    const index = items.indexOf(active);
    const key = event.key;
    if (key === "Tab") {
      event.preventDefault();
      (active === cancel ? list.querySelector('[tabindex="0"]') : cancel)?.focus();
      return;
    }
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[key];
    if (key === "Home" || key === "End" || step) {
      event.preventDefault();
      mark(
        items[
          key === "Home" ? 0 : key === "End" ? items.length - 1 : (index + step + items.length) % items.length
        ],
      );
    }
  };
  function open(input) {
    if (!input.isConnected || input.disabled || current || !input.options.length) return;
    current = input;
    input.focus({ preventScroll: true });
    input.setAttribute("aria-haspopup", "listbox");
    input.setAttribute("aria-controls", list.id);
    input.setAttribute("aria-expanded", "true");
    heading.textContent =
      input.getAttribute("aria-label") ||
      DipLang.t("Choose an option", "选择一项", "選択してください", "항목 선택");
    cancel.textContent = DipLang.t("Cancel", "取消", "キャンセル", "취소");
    list.replaceChildren();
    [...input.options].forEach((opt, index) => {
      if (opt.hidden) return;
      const key = document.createElement("button");
      key.type = "button";
      key.setAttribute("role", "option");
      key.setAttribute("aria-selected", String(opt.selected));
      key.tabIndex = -1;
      key.disabled = opt.disabled;
      key.textContent = opt.textContent;
      key.dir = "auto";
      key.onclick = () => finish(index);
      list.append(key);
    });
    modal.showModal();
    mark(list.querySelector('[aria-selected="true"]:enabled') || list.querySelector("button:enabled"));
  }
  const trigger = (event) => event.target.closest?.("#sheet select");
  document.addEventListener(
    "mousedown",
    (event) => {
      if (trigger(event)) event.preventDefault();
    },
    true,
  );
  document.addEventListener(
    "click",
    (event) => {
      const target = trigger(event);
      if (!target) return;
      event.preventDefault();
      event.stopPropagation();
      open(target);
    },
    true,
  );
  document.addEventListener(
    "keydown",
    (event) => {
      const target = trigger(event);
      if (!target || event.ctrlKey || event.metaKey) return;
      if (event.key === "Tab" || event.key === "Escape") return;
      if (
        [
          " ",
          "Enter",
          "Home",
          "End",
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "F4",
          "PageDown",
          "PageUp",
        ].includes(event.key) ||
        event.key.length === 1
      ) {
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) open(target);
      }
    },
    true,
  );
  // If a host handoff replaces the form, release the picker as well.
  new MutationObserver(() => {
    if (current && !current.isConnected) finish();
  }).observe(document.getElementById("sheet"), { childList: true, subtree: true });
})();
