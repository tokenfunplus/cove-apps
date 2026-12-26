"use strict";

// Keep keyboard focus on the picker while the active option changes.
function languagePicker(trigger, list, options, onSelect) {
  const label = document.getElementById("language-value");
  let selected = 0,
    active = 0,
    prefix = "",
    lastKey = 0;
  function highlight(index) {
    active = index;
    for (const [i, node] of Array.from(list.children).entries()) {
      node.classList.toggle("active", i === active);
      node.setAttribute("aria-selected", String(i === selected));
    }
    list.setAttribute("aria-activedescendant", list.children[active].id);
    if (!list.hidden)
      list.children[active].scrollIntoView({ block: "nearest" });
  }
  function close(focus = true) {
    if (list.hidden) return;
    list.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    if (focus) trigger.focus();
  }
  function open() {
    list.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    list.focus({ preventScroll: true });
    highlight(selected);
    prefix = "";
  }
  function choose(index) {
    if (trigger.disabled) return close(false);
    close();
    onSelect(options[index]);
  }
  for (const [i, name] of options.entries()) {
    const option = document.createElement("div");
    option.id = "language-option-" + i;
    option.setAttribute("role", "option");
    option.textContent = name;
    option.onclick = () => choose(i);
    list.append(option);
  }
  trigger.onclick = () => (list.hidden ? open() : close());
  trigger.onkeydown = (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      open();
    }
  };
  list.onkeydown = (event) => {
    const last = options.length - 1;
    switch (event.key) {
      case "Escape":
        event.preventDefault();
        close();
        break;
      case "Tab":
        close();
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(active);
        break;
      case "Home":
        event.preventDefault();
        highlight(0);
        break;
      case "End":
        event.preventDefault();
        highlight(last);
        break;
      case "ArrowDown":
        event.preventDefault();
        highlight(Math.min(last, active + 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        highlight(Math.max(0, active - 1));
        break;
      default: {
        if (
          event.key.length !== 1 ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey
        )
          return;
        const now = performance.now();
        prefix = (now - lastKey < 650 ? prefix : "") + event.key.toLowerCase();
        lastKey = now;
        const i = options.findIndex((name) =>
          name.toLowerCase().startsWith(prefix),
        );
        if (i >= 0) highlight(i);
      }
    }
  };
  document.addEventListener("pointerdown", (event) => {
    if (!trigger.parentElement.contains(event.target)) close(false);
  });
  list.addEventListener("focusout", (event) => {
    if (!list.contains(event.relatedTarget)) close(false);
  });
  return {
    set(name) {
      selected = options.indexOf(name);
      if (selected < 0) selected = options.length - 1;
      label.textContent = options[selected];
      highlight(selected);
    },
  };
}

function disclosure(title, id, onClose) {
  const root = document.createElement("div");
  const toggle = document.createElement("button");
  const body = document.createElement("div");
  root.className = "disclosure";
  toggle.className = "disclosure-trigger";
  toggle.type = "button";
  toggle.textContent = title;
  toggle.setAttribute("aria-controls", id);
  toggle.setAttribute("aria-expanded", "false");
  body.id = id;
  body.hidden = true;
  toggle.onclick = () => {
    body.hidden = !body.hidden;
    toggle.setAttribute("aria-expanded", String(!body.hidden));
    if (body.hidden) onClose?.();
  };
  root.append(toggle, body);
  return { root, body };
}
